import { AI_GENERATION_ENABLED } from "../ai-config";
import { replacementRef } from "./replacement";
import { db, getMeta, getSettings, recordDeletes } from "../db";
import { listItemKey } from "../sync/keys";
import { getLibraryDish } from "../dishes/library";
import { pendingSwaps, SWAP_RULES } from "../dishes/swaps";
import { setSwapChoices } from "../dishes/edit";
import { slotDishes, weekIdFor } from "../plan";
import { linePrice } from "../prices/price";
import type { BuyBy, Day, Dish, ListItemState, Meal, Settings } from "../types";
import type { ISODate } from "../week";
import { describeChange, mergeDishes, reconcile } from "./merge";

const MEAL_ORDER: Meal[] = ["breakfast", "lunch", "dinner"];

/** One planned dish; `index` is its place within the meal (a meal can hold several dishes). */
export type PlannedMeal = { day: Day; meal: Meal; index: number; dish: Dish };

/**
 * The week's planned dishes, one entry per filled slot (so repeats count),
 * in day and meal order.
 */
export async function plannedDishes(weekId: string, settings: Settings) {
  const slots = await db.slots.where("weekId").equals(weekId).toArray();
  const ids = [...new Set(slots.flatMap((s) => slotDishes(s).map((d) => d.dishId)).filter((id): id is string => !!id))];
  // Saved dishes (own, or edited library dishes) override the library.
  const own = new Map((await db.dishes.bulkGet(ids)).filter((d) => !!d).map((d) => [d.id, d]));

  const meals: PlannedMeal[] = [];
  for (const slot of slots) {
    if (!settings.meals.includes(slot.meal)) continue;
    slotDishes(slot).forEach(({ dishId }, index) => {
      const dish = dishId ? (own.get(dishId) ?? getLibraryDish(dishId)) : undefined;
      if (dish) meals.push({ day: slot.day, meal: slot.meal, index, dish });
    });
  }
  meals.sort(
    (a, b) => a.day - b.day || MEAL_ORDER.indexOf(a.meal) - MEAL_ORDER.indexOf(b.meal) || a.index - b.index,
  );

  const dishes = meals.map((m) => m.dish);
  const empty = dishes.filter((d) => d.ingredients.length === 0);
  // Waiting for AI generation (offline, or in progress). With AI off, they're just manual.
  const waiting = (d: Dish) => AI_GENERATION_ENABLED && d.aiStatus === "pending";
  const withoutIngredients = [...new Set(empty.filter((d) => !waiting(d)).map((d) => d.name))];
  const awaitingAi = [...new Set(empty.filter(waiting).map((d) => d.name))];
  return { meals, dishes, withoutIngredients, awaitingAi };
}

/**
 * Builds (or refreshes) the week's list and makes it the active one. With
 * `recordChange`, a plan edit is remembered for the "Plan changed" banner;
 * the halal review's second pass doesn't count as one.
 */
export function generateList(weekStart: ISODate, { recordChange = false } = {}) {
  const weekId = weekIdFor(weekStart);
  return db.transaction(
    "rw",
    [db.settings, db.slots, db.dishes, db.listItems, db.meta, db.tombstones],
    async () => {
      const settings = await getSettings();
      const { dishes, meals } = await plannedDishes(weekId, settings);
      const merged = mergeDishes(dishes, settings.householdSize);
      const existing = await db.listItems.where("weekId").equals(weekId).toArray();
      const buyBy = (await getMeta("buyBy"))?.byKey ?? {};
      const { put, remove } = reconcile(existing, merged, weekId, Date.now(), buyBy);
      await db.listItems.bulkDelete(remove.map((key) => [weekId, key] as [string, string]));
      await recordDeletes("listItems", remove.map((key) => listItemKey({ weekId, key })));
      await db.listItems.bulkPut(put);
      await db.meta.put({ id: "activeList", weekId, updatedAt: Date.now() });
      // A first list has nothing to compare with; later ones say what changed.
      if (!existing.length) await db.meta.delete("listChange");
      const change = recordChange && describeChange(existing, put, remove, meals);
      if (change) await db.meta.put({ id: "listChange", weekId, at: Date.now(), ...change });
    },
  );
}

/** Ticking a line bought keeps its price from then on; unticking lets it follow the estimate again. */
export async function setItemState(weekId: string, key: string, state: ListItemState) {
  const { city } = await getSettings();
  return db.transaction("rw", db.listItems, async () => {
    const item = await db.listItems.get([weekId, key]);
    if (!item) return;
    const boughtPrice = state === "bought" ? linePrice({ ...item, state: "to_buy" }, city)?.cost : undefined;
    await db.listItems.put({ ...item, state, boughtPrice, updatedAt: Date.now() });
  });
}

/**
 * "What did you pay?": the user's price replaces the estimate for this week
 * only; undefined resets to the estimate. On a bought line it's also the
 * price it was bought at.
 */
export async function setUserPrice(weekId: string, key: string, userPrice: number | undefined) {
  const { city } = await getSettings();
  return db.transaction("rw", db.listItems, async () => {
    const item = await db.listItems.get([weekId, key]);
    if (!item) return;
    const next = { ...item, userPrice, updatedAt: Date.now() };
    if (item.state === "bought") next.boughtPrice = linePrice({ ...next, state: "to_buy" }, city)?.cost;
    await db.listItems.put(next);
  });
}

/** "By weight" / "By piece" for a line; remembered for that ingredient in later weeks. */
export function setBuyBy(weekId: string, key: string, buyBy: BuyBy) {
  return db.transaction("rw", db.listItems, db.meta, async () => {
    await db.listItems.update([weekId, key], { buyBy, updatedAt: Date.now() });
    const byKey = (await getMeta("buyBy"))?.byKey ?? {};
    await db.meta.put({ id: "buyBy", byKey: { ...byKey, [key]: buyBy } });
  });
}

/** A note for whoever shops; empty clears it. */
export function setItemNote(weekId: string, key: string, note: string) {
  return db.listItems.update([weekId, key], { note: note.trim() || undefined, updatedAt: Date.now() });
}

/**
 * Brings the saved list in line with an edited plan, keeping ticks (L6).
 * "review" when a new dish needs a halal decision first; the list waits.
 */
export async function refreshList(weekId: string): Promise<"updated" | "review"> {
  await autoApplySwaps(weekId);
  if (await needsHalalReview(weekId)) return "review";
  await generateList(weekId, { recordChange: true });
  return "updated";
}

/** The "Plan changed" banner was read. */
export function dismissListChange() {
  return db.meta.delete("listChange");
}

/** Generate goes through the halal review only if a dish has an undecided non-halal ingredient. */
export async function needsHalalReview(weekId: string) {
  const settings = await getSettings();
  if (!settings.halalMode) return false;
  const { dishes } = await plannedDishes(weekId, settings);
  return dishes.some((d) => pendingSwaps(d).length > 0);
}

/** "Can't find": buy something else instead (label shown on the list), or undefined to undo. */
export function replaceItem(weekId: string, key: string, optionId: string | undefined) {
  // The replacement is priced as an estimate from what it is; either way an old own price no longer applies.
  return db.listItems.update([weekId, key], {
    replacedBy: optionId ? replacementRef(optionId) : undefined,
    userPrice: undefined,
    state: "to_buy",
    updatedAt: Date.now(),
  });
}

/**
 * "Always apply halal swaps": give every undecided non-halal ingredient in the
 * week's dishes its top-ranked swap. Choices already made (incl. "keep") stay.
 */
export async function autoApplySwaps(weekId: string) {
  const settings = await getSettings();
  if (!settings.halalMode || !settings.autoSwap) return;
  const { dishes } = await plannedDishes(weekId, settings);
  const unique = new Map(dishes.map((d) => [d.id, d]));
  for (const dish of unique.values()) {
    const pending = pendingSwaps(dish);
    if (!pending.length) continue;
    await setSwapChoices(
      dish,
      Object.fromEntries(pending.map((i) => [i.key, SWAP_RULES.get(i.key)!.options[0].id])),
    );
  }
}

/**
 * Week rollover: carry last week's unbought items into this week's list as
 * their own lines, then build this week's list and make it the active one.
 */
export async function carryOver(fromWeekId: string, toStart: ISODate) {
  const toId = weekIdFor(toStart);
  const unbought = (await db.listItems.where("weekId").equals(fromWeekId).toArray()).filter(
    (i) => i.state === "to_buy" && !i.noLongerNeeded && !i.carriedOver,
  );
  await db.listItems.bulkPut(
    unbought.map((i) => ({
      ...i,
      weekId: toId,
      key: `carried:${i.key}`,
      carriedOver: true,
      replacedBy: undefined,
      updatedAt: Date.now(),
    })),
  );
  await generateList(toStart);
}
