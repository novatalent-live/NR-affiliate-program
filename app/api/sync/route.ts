import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  fetchAttribution,
  fetchCouponCatalog,
  closeWarehouse,
} from "@/lib/warehouse";
import { payoutForClient, isPayablePlan } from "@/lib/payouts";
import { tierForPayableClients } from "@/lib/tier";
import { cronSecret } from "@/lib/env";
import type { PlanTier } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const ALLOWED_TIERS = new Set(["Free", "Starter", "Growth", "Enterprise"]);

// Autoriza: o bien viene de Vercel Cron (Bearer CRON_SECRET), o bien es una
// sesión admin (botón "Refrescar" en el panel).
async function isAuthorized(request: NextRequest): Promise<boolean> {
  const secret = cronSecret();
  const auth = request.headers.get("authorization");
  if (secret) {
    if (auth === `Bearer ${secret}`) return true;
  } else {
    // En producción el cron de Vercel necesita CRON_SECRET para autenticarse.
    // Si falta, dejamos traza pero NO abrimos el endpoint: el fallback de abajo
    // sigue exigiendo una sesión admin, así que un request anónimo no pasa.
    console.warn(
      "[sync] CRON_SECRET no configurado: el cron de Vercel no podrá autenticarse; solo se permite el sync con sesión admin.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    (user?.app_metadata as { role?: string } | undefined)?.role === "admin"
  );
}

// Un cliente cuenta para el tier si está en plan de pago y activo. Los valores
// concretos de estado del warehouse son asunción a verificar (Fase 6).
function isActivePayable(
  plan: PlanTier | null,
  subscriptionStatus: string | null,
  clientStatus: string | null,
): boolean {
  if (!isPayablePlan(plan)) return false;
  const sub = (subscriptionStatus ?? "").toLowerCase();
  if (sub) return sub === "active" || sub === "trialing";
  return (clientStatus ?? "").toUpperCase() === "ACTIVE";
}

async function runSync() {
  const admin = createAdminClient();
  const now = new Date().toISOString();
  console.log("[sync] iniciando", now);

  // 1) Catálogo de promotion codes de Stripe (para que el admin elija al asignar).
  const catalog = await fetchCouponCatalog();
  if (catalog.length) {
    const { error } = await admin.from("coupon_catalog").upsert(
      catalog.map((c) => ({
        promotion_code_id: c.promotion_code_id,
        code: c.code,
        coupon_id: c.coupon_id,
        coupon_name: c.coupon_name,
        percent_off: c.percent_off,
        amount_off: c.amount_off,
        active: c.active,
        times_redeemed: c.times_redeemed,
        synced_at: now,
      })),
      { onConflict: "promotion_code_id" },
    );
    if (error) throw error;
  }

  // 2) Asignaciones para resolver el affiliate de cada cliente.
  const { data: assignments, error: aErr } = await admin
    .from("coupon_assignments")
    .select("affiliate_id, promotion_code, coupon_name, stripe_coupon_id");
  if (aErr) throw aErr;

  const byCode = new Map<string, string>();
  const byCouponName = new Map<string, string>();
  const byCouponId = new Map<string, string>();
  for (const a of assignments ?? []) {
    if (a.promotion_code)
      byCode.set(a.promotion_code.toLowerCase(), a.affiliate_id);
    if (a.coupon_name)
      byCouponName.set(a.coupon_name.toLowerCase(), a.affiliate_id);
    if (a.stripe_coupon_id) byCouponId.set(a.stripe_coupon_id, a.affiliate_id);
  }

  // 3) Atribución: una fila por empresa cliente.
  const rows = await fetchAttribution();
  let enterpriseMissingValue = 0;
  const records = rows.map((r) => {
    const affiliate_id =
      (r.promotion_code && byCode.get(r.promotion_code.toLowerCase())) ||
      (r.coupon_name && byCouponName.get(r.coupon_name.toLowerCase())) ||
      (r.coupon_id && byCouponId.get(r.coupon_id)) ||
      null;
    const plan: PlanTier | null =
      r.plan_tier && ALLOWED_TIERS.has(r.plan_tier)
        ? (r.plan_tier as PlanTier)
        : null;
    // El valor anual llega del warehouse como numeric -> string; normalizamos.
    const annualValue =
      r.annual_value_eur != null ? Number(r.annual_value_eur) : null;
    if (plan === "Enterprise" && !annualValue) enterpriseMissingValue++;
    return {
      recruiter_client_id: r.recruiter_client_id,
      company_name: r.company_name,
      client_status: r.client_status,
      stripe_customer_id: r.stripe_customer_id,
      coupon_code: r.promotion_code ?? r.coupon_name,
      coupon_name: r.coupon_name,
      plan_tier: plan,
      subscription_status: r.subscription_status,
      affiliate_id,
      payout_amount: payoutForClient(plan, annualValue),
      converted_at: r.converted_at,
      last_synced_at: now,
      contact_name:
        [r.contact_first_name, r.contact_last_name].filter(Boolean).join(" ") ||
        null,
      contact_email: r.contact_email ?? null,
      contact_role: r.contact_role ?? null,
    };
  });
  if (enterpriseMissingValue > 0) {
    console.warn(
      `[sync] ${enterpriseMissingValue} cliente(s) Enterprise sin valor anual en el warehouse: su comisión queda en 0 hasta resolver el dato.`,
    );
  }

  let upserted = 0;
  const chunkSize = 500;
  for (let i = 0; i < records.length; i += chunkSize) {
    const chunk = records.slice(i, i + chunkSize);
    const { error } = await admin
      .from("attributed_clients")
      .upsert(chunk, { onConflict: "recruiter_client_id" });
    if (error) throw error;
    upserted += chunk.length;
  }

  // 4) Tier de cada affiliate = f(nº de clientes activos de pago atribuidos).
  // Cuenta sobre los records recién materializados y actualiza solo los que
  // cambian. La escritura de `tier` la permite el trigger por operar con el
  // service-role (ver migración 0002).
  const payableByAffiliate = new Map<string, number>();
  for (const rec of records) {
    if (
      rec.affiliate_id &&
      isActivePayable(rec.plan_tier, rec.subscription_status, rec.client_status)
    ) {
      payableByAffiliate.set(
        rec.affiliate_id,
        (payableByAffiliate.get(rec.affiliate_id) ?? 0) + 1,
      );
    }
  }

  const { data: affiliates, error: affErr } = await admin
    .from("profiles")
    .select("id, tier")
    .eq("role", "affiliate");
  if (affErr) throw affErr;

  let tierUpdates = 0;
  for (const aff of affiliates ?? []) {
    const newTier = tierForPayableClients(payableByAffiliate.get(aff.id) ?? 0);
    if (newTier !== aff.tier) {
      const { error } = await admin
        .from("profiles")
        .update({ tier: newTier })
        .eq("id", aff.id);
      if (error) throw error;
      tierUpdates++;
    }
  }

  const summary = {
    coupon_catalog: catalog.length,
    attribution_rows: rows.length,
    attributed_clients_upserted: upserted,
    matched_to_affiliate: records.filter((r) => r.affiliate_id).length,
    unmatched: records.filter((r) => !r.affiliate_id).length,
    enterprise_missing_value: enterpriseMissingValue,
    tier_updates: tierUpdates,
  };
  console.log("[sync] completado:", summary);
  return summary;
}

async function handle(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const summary = await runSync();
    return NextResponse.json({ ok: true, ...summary });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  } finally {
    await closeWarehouse().catch(() => {});
  }
}

export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
