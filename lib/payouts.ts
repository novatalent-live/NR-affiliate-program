// Modelo de comisión (ver components/Calculator.tsx): comisión one-time por
// cliente convertido, según el plan que contrata el cliente.
//   Free       -> 0 €
//   Starter    -> 30 €
//   Growth     -> 100 €
//   Enterprise -> 20% del valor anual del deal
import type { PlanTier } from "./types";

export const FLAT_PAYOUT: Record<PlanTier, number> = {
  Free: 0,
  Starter: 30,
  Growth: 100,
  Enterprise: 0, // se calcula aparte sobre el valor anual
};

export const ENTERPRISE_RATE = 0.2;

/**
 * Comisión en euros para un cliente convertido.
 * @param plan          tier del cliente (raw.stripe_recruiter_products.name)
 * @param annualValueEur valor anual del deal en euros (solo Enterprise)
 */
export function payoutForClient(
  plan: PlanTier | null | undefined,
  annualValueEur?: number | null,
): number {
  if (!plan) return 0;
  if (plan === "Enterprise") {
    return Math.round((annualValueEur ?? 0) * ENTERPRISE_RATE);
  }
  return FLAT_PAYOUT[plan] ?? 0;
}

// Un cliente cuenta como "convertido / activo" para pagar comisión cuando su
// cuenta está activa y en un plan de pago.
export function isPayablePlan(plan: PlanTier | null | undefined): boolean {
  return plan === "Starter" || plan === "Growth" || plan === "Enterprise";
}
