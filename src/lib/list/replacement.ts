import { ALTERNATIVES } from "../dishes/alternatives";
import { replacementLines } from "../dishes/swaps";
import type { Ingredient, Language, ListItem } from "../types";

// "Can't find" and "Cheaper this week" replacements. The list line keeps which
// alternative was chosen ("alt:<option id>"), not its text, so the name follows
// the UI language (the WhatsApp message is always Bahasa) and the price is an
// estimate worked out like any other line. Lines saved before this kept a plain
// name; those still show as saved.

const PREFIX = "alt:";

export function replacementRef(optionId: string) {
  return `${PREFIX}${optionId}`;
}

/** What to buy instead of a line, scaled from the line's amount; undefined if it isn't a known alternative. */
export function replacementIngredients(item: Pick<ListItem, "key" | "name" | "localName" | "section" | "halal" | "amounts" | "replacedBy">): Ingredient[] | undefined {
  if (!item.replacedBy?.startsWith(PREFIX)) return undefined;
  const option = ALTERNATIVES.get(item.key)?.find((o) => o.id === item.replacedBy!.slice(PREFIX.length));
  const first = item.amounts[0];
  if (!option || !first) return undefined;
  const base: Ingredient = { key: item.key, name: item.name, localName: item.localName, section: item.section, halal: item.halal, qty: first.qty, unit: first.unit };
  return replacementLines(base, option);
}

/**
 * The replacement's name in `language` ("Keju cheddar · 50 g"), using
 * `amount` to format quantities; a plain saved name as it is; else undefined.
 */
export function replacementLabel(
  item: Pick<ListItem, "key" | "name" | "localName" | "section" | "halal" | "amounts" | "replacedBy">,
  language: Language,
  amount: (qty: number, unit: string) => string,
): string | undefined {
  if (!item.replacedBy) return undefined;
  const lines = replacementIngredients(item);
  if (!lines) return item.replacedBy.startsWith(PREFIX) ? undefined : item.replacedBy;
  return lines.map((l) => `${language === "id" ? (l.localName ?? l.name) : l.name} · ${amount(l.qty, l.unit)}`).join(" + ");
}
