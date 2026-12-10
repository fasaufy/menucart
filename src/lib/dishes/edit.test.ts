import { describe, expect, it } from "vitest";
import { mergeDishes } from "../list/merge";
import type { Dish } from "../types";
import { customIngredient, ingredientFromCatalog, searchIngredients, unitsFor } from "./edit";

describe("ingredient editing helpers", () => {
  it("finds catalog ingredients by English or local name", () => {
    expect(searchIngredients("bawang mer")[0]).toBe("shallot");
    expect(searchIngredients("garl")[0]).toBe("garlic");
    expect(searchIngredients("santan")).toContain("coconut_milk");
    expect(searchIngredients("")).toEqual([]);
  });

  it("builds catalog lines with the catalog's section and halal tag", () => {
    expect(ingredientFromCatalog("guanciale")).toMatchObject({ section: "meat_poultry", halal: "non_halal", unit: "g" });
    expect(ingredientFromCatalog("egg", 3, "pcs")).toMatchObject({ qty: 3, unit: "pcs" });
  });

  it("starts counted ingredients as a count, not 100 g", () => {
    expect(ingredientFromCatalog("egg")).toMatchObject({ qty: 1, unit: "pcs" });
    expect(ingredientFromCatalog("tomato")).toMatchObject({ qty: 1, unit: "pcs" });
    expect(ingredientFromCatalog("garlic")).toMatchObject({ qty: 1, unit: "cloves" });
    expect(ingredientFromCatalog("beef")).toMatchObject({ qty: 100, unit: "g" });
    expect(ingredientFromCatalog("kecap_manis")).toMatchObject({ qty: 100, unit: "ml" });
    // Sold by the bunch, so a count would have no price: grams instead.
    expect(ingredientFromCatalog("spinach")).toMatchObject({ unit: "g" });
  });

  it("offers only the units that make sense for an ingredient", () => {
    expect(unitsFor("egg")).toEqual(["g", "kg", "pcs"]);
    expect(unitsFor("garlic")).toEqual(["g", "kg", "pcs", "cloves"]);
    expect(unitsFor("spinach")).toEqual(["g", "kg", "bunch"]);
    expect(unitsFor("kecap_manis")).toEqual(["ml", "l", "tsp", "tbsp"]);
    // A unit already saved stays available, so the line still shows it.
    expect(unitsFor("egg", "pieces")).toEqual(["g", "kg", "pcs", "pieces"]);
    // Unknown ingredients get every unit.
    expect(unitsFor("custom:kemiri_sangrai")).toContain("bunch");
  });

  it("gives custom ingredients a stable key so they merge across dishes", () => {
    const a = customIngredient("Kemiri  sangrai");
    const b = customIngredient("kemiri sangrai");
    expect(a.key).toBe(b.key);
    const dish = (id: string): Dish => ({ id, name: id, aliases: [], source: "user", servings: 2, ingredients: [{ ...a, qty: 2 }] });
    expect(mergeDishes([dish("x"), dish("y")], 2)[0].amounts).toEqual([{ qty: 4, unit: "pcs" }]);
  });
});
