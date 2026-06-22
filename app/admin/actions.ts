"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getProfile } from "@/lib/auth";

type Result<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

async function assertAdmin(): Promise<string | null> {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") return null;
  return profile.id;
}

function slugify(name: string, fallback: string) {
  const base = (name || fallback)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || fallback;
}

// Aprueba una solicitud: crea el usuario de auth (rol en app_metadata para el
// proxy/RLS), su profile, marca la solicitud y devuelve un enlace para que el
// affiliate fije su contraseña (no depende de SMTP).
export async function approveApplication(
  applicationId: string,
): Promise<Result<{ inviteLink: string | null }>> {
  const adminId = await assertAdmin();
  if (!adminId) return { ok: false, error: "forbidden" };

  const admin = createAdminClient();

  const { data: app, error: appErr } = await admin
    .from("applications")
    .select("*")
    .eq("id", applicationId)
    .single();
  if (appErr || !app) return { ok: false, error: "application_not_found" };

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: app.email,
    email_confirm: true,
    app_metadata: { role: "affiliate" },
    user_metadata: { full_name: app.name },
  });
  if (createErr || !created.user) {
    return { ok: false, error: createErr?.message ?? "could_not_create_user" };
  }

  const { error: profErr } = await admin.from("profiles").insert({
    id: created.user.id,
    email: app.email,
    full_name: app.name ?? "",
    company: app.company,
    role: "affiliate",
    status: "active",
    referral_slug: slugify(app.name ?? "", created.user.id.slice(0, 8)),
  });
  if (profErr) return { ok: false, error: profErr.message };

  await admin
    .from("applications")
    .update({ status: "approved" })
    .eq("id", applicationId);

  // Enlace para fijar contraseña (recovery). El admin se lo comparte al affiliate.
  const { data: linkData } = await admin.auth.admin.generateLink({
    type: "recovery",
    email: app.email,
  });
  const inviteLink = linkData?.properties?.action_link ?? null;

  revalidatePath("/admin");
  return { ok: true, data: { inviteLink } };
}

export async function rejectApplication(
  applicationId: string,
): Promise<Result> {
  const adminId = await assertAdmin();
  if (!adminId) return { ok: false, error: "forbidden" };

  const admin = createAdminClient();
  const { error } = await admin
    .from("applications")
    .update({ status: "rejected" })
    .eq("id", applicationId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true };
}

// Asigna (o reasigna) un promotion code del catálogo a un affiliate.
export async function assignCoupon(
  affiliateId: string,
  promotionCodeId: string,
): Promise<Result> {
  const adminId = await assertAdmin();
  if (!adminId) return { ok: false, error: "forbidden" };

  const admin = createAdminClient();

  const { data: entry, error: catErr } = await admin
    .from("coupon_catalog")
    .select("code, coupon_id, coupon_name")
    .eq("promotion_code_id", promotionCodeId)
    .single();
  if (catErr || !entry) return { ok: false, error: "coupon_not_found" };

  // Evita que el mismo código quede asignado a dos affiliates distintos.
  const { data: existing } = await admin
    .from("coupon_assignments")
    .select("affiliate_id")
    .ilike("promotion_code", entry.code)
    .maybeSingle();
  if (existing && existing.affiliate_id !== affiliateId) {
    return { ok: false, error: "code_already_assigned" };
  }

  const { error } = await admin.from("coupon_assignments").upsert(
    {
      affiliate_id: affiliateId,
      promotion_code: entry.code,
      coupon_name: entry.coupon_name,
      stripe_coupon_id: entry.coupon_id,
      assigned_by: adminId,
      assigned_at: new Date().toISOString(),
    },
    { onConflict: "affiliate_id" },
  );
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true };
}
