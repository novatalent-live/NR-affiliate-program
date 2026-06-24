import { describe, it, expect } from "vitest";
import { tierForPayableClients } from "./tier";

describe("tierForPayableClients", () => {
  it("Bronze para 0-2 clientes", () => {
    expect(tierForPayableClients(0)).toBe("Bronze");
    expect(tierForPayableClients(1)).toBe("Bronze");
    expect(tierForPayableClients(2)).toBe("Bronze");
  });

  it("Silver para 3-9 clientes", () => {
    expect(tierForPayableClients(3)).toBe("Silver");
    expect(tierForPayableClients(9)).toBe("Silver");
  });

  it("Gold para 10+ clientes", () => {
    expect(tierForPayableClients(10)).toBe("Gold");
    expect(tierForPayableClients(50)).toBe("Gold");
  });

  it("es robusto ante valores inválidos", () => {
    expect(tierForPayableClients(-5)).toBe("Bronze");
    expect(tierForPayableClients(NaN)).toBe("Bronze");
  });
});
