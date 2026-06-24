// Cálculo del tier de un affiliate (Bronze/Silver/Gold).
//
// El tier se deriva del número de clientes ATRIBUIDOS, ACTIVOS y DE PAGO que
// tiene el affiliate. Lo recalcula el sync (app/api/sync/route.ts) tras
// materializar attributed_clients. Aquí va solo la lógica pura (sin red), para
// poder testearla y reusarla.
//
// Umbrales (confirmar con Franco): Bronze 0-2 · Silver 3-9 · Gold 10+.
import type { AffiliateTier } from "./types";

// Punto de corte de cada tier por nº de clientes de pago. Ordenados de mayor a
// menor para resolver con el primer umbral que se alcanza.
export const TIER_THRESHOLDS: { tier: AffiliateTier; min: number }[] = [
  { tier: "Gold", min: 10 },
  { tier: "Silver", min: 3 },
  { tier: "Bronze", min: 0 },
];

/**
 * Tier que corresponde a un nº de clientes de pago.
 * @param payableClients nº de clientes activos y de pago atribuidos al affiliate
 */
export function tierForPayableClients(payableClients: number): AffiliateTier {
  const n = Number.isFinite(payableClients) ? Math.max(0, payableClients) : 0;
  for (const { tier, min } of TIER_THRESHOLDS) {
    if (n >= min) return tier;
  }
  return "Bronze";
}
