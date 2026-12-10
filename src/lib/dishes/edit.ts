import { db, recordDeletes } from "../db";
import type { Dish, HalalStatus, Ingredient, Section, SwapChoices } from "../types";
import { catalogIngredient, INGREDIENTS, type IngredientKey } from "./ingredients";
import { getLibraryDish } from "./library";
import { normalize } from "./search";
import { PASAR } from "../prices/pasar";

// Ingredient editing (US-03). Edits are saved per dish and apply to every
// meal that uses it. Editing a library dish saves a customised copy under
// the same id; resetting deletes the copy.

export const UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "pcs", "cloves", "stalks", "leaves", "slices", "pieces", "bunch"] as const;
export type EditorUnit = (typeof UNITS)[number];

/** Recipe unit spelling (as in `per`) → the editor's unit. */
const EDITOR_UNIT: Record<string, EditorUnit> = {
  pcs: "pcs", clove: "cloves", stalk: "stalks", leaf: "leaves", slice: "slices", piece: "pieces", bunch: "bunch", tsp: "tsp",
};

/**
 * The units that make sense for an ingredient, so eggs offer g, kg and pcs
 * but not "bunch". Ingredients without a price entry offer every unit. The
 * line's current unit always stays in the list.
 */
export function unitsFor(key: string, current?: string): string[] {
  const entry = PASAR[key as IngredientKey];
  if (!entry) return [...new Set<string>([...UNITS, ...(current ? [current] : [])])];
  const units = new Set<string>(entry.base === "ml" ? ["ml", "l"] : entry.base === "g" ? ["g", "kg"] : []);
  if (entry.base === "pcs" || entry.per?.pcs) units.add("pcs");
  for (const u of Object.keys(entry.per ?? {})) {
    const editor = EDITOR_UNIT[u];
    if (editor) units.add(editor);
    if (u === "tsp") units.add("tbsp");
  }
  if (entry.base === "pcs" && !units.size) units.add("pcs");
  if (current) units.add(current);
  const known: string[] = UNITS.filter((u) => units.has(u));
  return [...known, ...[...units].filter((u) => !known.includes(u))];
}

const DEFAULT_UNIT: Record<Section, string> = {
  produce: "pcs",
  meat_poultry: "g",
  seafood: "g",
  dairy_eggs: "g",
  dry_goods_spices: "g",
  others: "pcs",
};

export function ingredientFromCatalog(key: IngredientKey, qty?: number, unit?: string): Ingredient {
  const section = INGREDIENTS[key].section;
  // Counted things start as a count ("1" egg, "1" clove of garlic, not "100 g"); the rest by their section.
  const entry = PASAR[key];
  const pieceUnit = entry?.piece && Object.keys(entry.per ?? {}).find((u) => entry.per![u] === entry.piece!.grams);
  const counted = pieceUnit ? EDITOR_UNIT[pieceUnit] : entry && (entry.base === "pcs" || entry.per?.pcs) ? "pcs" : undefined;
  const options = unitsFor(key);
  const u = unit ?? counted ?? (options.includes(DEFAULT_UNIT[section]) ? DEFAULT_UNIT[section] : options[0]);
  return catalogIngredient(key, qty ?? (u === "g" || u === "ml" ? 100 : 1), u);
}

/** An ingredient the catalog doesn't know. Its key is derived from the name so it still merges. */
export function customIngredient(name: string, section: Section = "others", halal: HalalStatus = "halal"): Ingredient {
  const trimmed = name.trim().replace(/\s+/g, " ");
  return {
    key: `custom:${normalize(trimmed).replace(/ /g, "_")}`,
    name: trimmed,
    qty: 1,
    unit: DEFAULT_UNIT[section],
    section,
    halal,
  };
}

/** Catalog matches for the "Add an ingredient" field, by English or local name. */
export function searchIngredients(query: string, limit = 5): IngredientKey[] {
  const q = normalize(query);
  if (!q) return [];
  const scored: [IngredientKey, number][] = [];
  for (const key of Object.keys(INGREDIENTS) as IngredientKey[]) {
    const { name, localName } = INGREDIENTS[key];
    const names = [name, localName].filter((n): n is string => !!n).map(normalize);
    const score = Math.max(
      ...names.map((n) => (n.startsWith(q) ? 3 : n.split(" ").some((w) => w.startsWith(q)) ? 2 : n.includes(q) ? 1 : 0)),
    );
    if (score) scored.push([key, score]);
  }
  return scored
    .sort((a, b) => b[1] - a[1] || INGREDIENTS[a[0]].name.localeCompare(INGREDIENTS[b[0]].name))
    .slice(0, limit)
    .map(([key]) => key);
}

/**
 * Writes a change on top of the latest saved copy, so ingredient edits and
 * swap choices made from different sheets don't overwrite each other.
 */
export async function saveDish(dish: Dish, change: (current: Dish) => Partial<Dish>) {
  await db.transaction("rw", db.dishes, async () => {
    const current = (await db.dishes.get(dish.id)) ?? dish;
    const customized = current.source === "library" || current.customized;
    await db.dishes.put({
      ...current,
      ...change(current),
      ...(customized ? { customized: true } : {}),
      updatedAt: Date.now(),
    });
  });
}

export function saveDishIngredients(dish: Dish, ingredients: Ingredient[]) {
  return saveDish(dish, () => ({ ingredients }));
}

/** Back to the library version (only for customised library dishes). */
export function resetDish(id: string) {
  if (!getLibraryDish(id)) return Promise.resolve();
  return db.transaction("rw", db.dishes, db.tombstones, async () => {
    await db.dishes.delete(id);
    await recordDeletes("dishes", [id]);
  });
}

/** Records halal swap choices (option id, or "keep") for ingredients of the dish. */
export function setSwapChoices(dish: Dish, choices: SwapChoices) {
  return saveDish(dish, (current) => ({ swaps: { ...current.swaps, ...choices } }));
}

/** Undoes a swap: back to the original ingredient; the review asks again next time. */
export function clearSwapChoice(dish: Dish, key: string) {
  return saveDish(dish, (current) => {
    const swaps = { ...current.swaps };
    delete swaps[key];
    return { swaps };
  });
}
