import { describe, expect, it } from "vitest";
import { linePrice } from "../prices/price";
import type { City, ListItem } from "../types";
import { replacementLabel, replacementRef } from "./replacement";
import { titipText } from "./share";

const CITY: City = { id: "33", name: "Jawa Tengah", province: "Jawa Tengah" };

function line(key: string, name: string, localName: string, qty: number, unit: string, extra: Partial<ListItem> = {}): ListItem {
  return {
    weekId: "2026-12-07", key, name, localName, section: "dairy_eggs", halal: "halal",
    amounts: [{ qty, unit }], uses: [], state: "to_buy", updatedAt: 0, ...extra,
  };
}

const fmt = (qty: number, unit: string) => `${qty} ${unit}`;

describe("can't-find replacements", () => {
  const parmesan = line("parmesan", "Parmesan", "Keju parmesan", 50, "g", { replacedBy: replacementRef("cheddar") });

  it("names the replacement in the UI language, whichever language it was picked in", () => {
    expect(replacementLabel(parmesan, "en", fmt)).toBe("Cheddar · 50 g");
    expect(replacementLabel(parmesan, "id", fmt)).toMatch(/^Keju cheddar · 50 g$/);
  });

  it("prices the replacement as an estimate, never at the original's price", () => {
    const price = linePrice(parmesan, CITY);
    expect(price?.estimated).toBe(true);
    expect(price?.cost).toBe(linePrice({ ...line("cheddar", "Cheddar", "Keju cheddar", 50, "g") }, CITY)?.cost);
    expect(price?.cost).not.toBe(linePrice({ ...parmesan, replacedBy: undefined }, CITY)?.cost);
  });

  it("writes the replacement in Bahasa in the WhatsApp message", () => {
    const spaghetti = line("spaghetti", "Spaghetti", "Spaghetti", 200, "g", { section: "dry_goods_spices", replacedBy: replacementRef("egg_noodles") });
    const text = titipText([spaghetti], { budget: null, city: CITY, date: new Date(2026, 11, 10), rupiahForLoose: true, credit: false });
    expect(text).toContain("Mie telur · 200 g (pengganti Spaghetti)");
  });

  it("keeps a name saved before replacements were stored by id", () => {
    expect(replacementLabel({ ...parmesan, replacedBy: "Cheddar · 50 g" }, "id", fmt)).toBe("Cheddar · 50 g");
  });
});
