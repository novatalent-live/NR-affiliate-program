import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  fetchAttribution,
  fetchCouponCatalog,
  closeWarehouse,
} from "@/lib/warehouse";
import { payoutForClient } from "@/lib/payouts";
import type { PlanTier } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const ALLOWED_TIERS = new Set(["Free", "Starter", "Growth", "Enterprise"]);

// Autoriza: o bien viene de Vercel Cron (Bearer CRON_SECRET), o bien es una
// sesión admin (botón "Refrescar" en el panel).
async function isAuthorized(request: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth === `Bearer ${secret}`) return true;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    (user?.app_metadata as { role?: string } | undefined)?.role === "admin"
  );
}

async function runSync() {
  const admin = createAdminClient();
  const now = new Date().toISOString();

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
      payout_amount: payoutForClient(plan), // Enterprise requiere valor anual (pendiente v2)
      converted_at: r.converted_at,
      last_synced_at: now,
    };
  });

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

  return {
    coupon_catalog: catalog.length,
    attribution_rows: rows.length,
    attributed_clients_upserted: upserted,
    matched_to_affiliate: records.filter((r) => r.affiliate_id).length,
  };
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
