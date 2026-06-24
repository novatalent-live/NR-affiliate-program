import { describe, it, expect } from "vitest";
import { rowsToObjects } from "./map";

describe("rowsToObjects", () => {
  it("mapea filas (arrays) a objetos por nombre de columna", () => {
    const cols = ["id", "company_name", "plan_tier"];
    const rows = [
      [1, "Acme", "Growth"],
      [2, "Globex", "Enterprise"],
    ];
    expect(rowsToObjects(cols, rows)).toEqual([
      { id: 1, company_name: "Acme", plan_tier: "Growth" },
      { id: 2, company_name: "Globex", plan_tier: "Enterprise" },
    ]);
  });

  it("conserva nulls y devuelve [] sin filas", () => {
    expect(rowsToObjects(["a", "b"], [[null, 5]])).toEqual([{ a: null, b: 5 }]);
    expect(rowsToObjects(["a"], [])).toEqual([]);
  });
});
