import { describe, expect, it } from "vitest";
import { ALTERNATIVES } from "./alternatives";
import { INGREDIENTS } from "./ingredients";
import { DISH_LIBRARY } from "./library";
import { SWAP_RULES } from "./swaps";
import { dishText, TEXT_ID } from "./text-id";

describe("Bahasa for dish data", () => {
  it("has every halal swap role and note", () => {
    const missing = [...SWAP_RULES.values()]
      .flatMap((r) => [r.role, ...r.options.map((o) => o.note)])
      .filter((s) => !TEXT_ID[s]);
    expect(missing).toEqual([]);
  });

  it("has every Can't find note", () => {
    const missing = [...ALTERNATIVES.values()].flatMap((opts) => opts.map((o) => o.note)).filter((s) => !TEXT_ID[s]);
    expect(missing).toEqual([]);
  });

  it("has every cuisine", () => {
    const missing = DISH_LIBRARY.map((d) => d.cuisine).filter((c): c is string => !!c && !TEXT_ID[c]);
    expect(missing).toEqual([]);
  });

  it("gives non-halal ingredients a Bahasa name unless it's a proper name", () => {
    // Names used as-is in Indonesia too.
    const sameInBoth = new Set(["guanciale", "pancetta", "chorizo", "mirin", "sake", "brandy", "kimchi", "spaghetti", "garam_masala"]);
    const missing = Object.entries(INGREDIENTS)
      .filter(([key, i]) => !i.localName && !sameInBoth.has(key))
      .map(([key]) => key);
    expect(missing).toEqual([]);
  });

  it("leaves English as it is", () => {
    expect(dishText("Leave it out", "en")).toBe("Leave it out");
    expect(dishText("Leave it out", "id")).toBe("Tidak usah dipakai");
  });
});
