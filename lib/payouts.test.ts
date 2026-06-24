import { describe, it, expect } from "vitest";
import { payoutForClient, isPayablePlan, FLAT_PAYOUT } from "./payouts";

describe("payoutForClient", () => {
  it("no paga por plan nulo/indefinido", () => {
    expect(payoutForClient(null)).toBe(0);
    expect(payoutForClient(undefined)).toBe(0);
  });

  it("no paga por plan Free", () => {
    expect(payoutForClient("Free")).toBe(0);
  });

  it("paga importe fijo por Starter y Growth", () => {
    expect(payoutForClient("Starter")).toBe(30);
    expect(payoutForClient("Growth")).toBe(100);
    expect(payoutForClient("Starter")).toBe(FLAT_PAYOUT.Starter);
    expect(payoutForClient("Growth")).toBe(FLAT_PAYOUT.Growth);
  });

  it("Enterprise = 20% del valor anual, redondeado", () => {
    expect(payoutForClient("Enterprise", 10000)).toBe(2000);
    expect(payoutForClient("Enterprise", 12345)).toBe(2469); // round(2469)
  });

  it("Enterprise sin valor anual cae a 0", () => {
    expect(payoutForClient("Enterprise")).toBe(0);
    expect(payoutForClient("Enterprise", null)).toBe(0);
    expect(payoutForClient("Enterprise", 0)).toBe(0);
  });
});

describe("isPayablePlan", () => {
  it("solo planes de pago cuentan", () => {
    expect(isPayablePlan("Starter")).toBe(true);
    expect(isPayablePlan("Growth")).toBe(true);
    expect(isPayablePlan("Enterprise")).toBe(true);
    expect(isPayablePlan("Free")).toBe(false);
    expect(isPayablePlan(null)).toBe(false);
    expect(isPayablePlan(undefined)).toBe(false);
  });
});
