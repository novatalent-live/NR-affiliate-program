import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { AttributedClient, CouponAssignment } from "@/lib/types";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  // RLS limita ambas consultas a las filas de este affiliate.
  const [clientsRes, assignmentRes] = await Promise.all([
    supabase
      .from("attributed_clients")
      .select("*")
      .eq("affiliate_id", profile.id)
      .order("converted_at", { ascending: false }),
    supabase
      .from("coupon_assignments")
      .select("*")
      .eq("affiliate_id", profile.id)
      .maybeSingle(),
  ]);

  return (
    <DashboardClient
      profile={profile}
      clients={(clientsRes.data as AttributedClient[]) ?? []}
      assignment={(assignmentRes.data as CouponAssignment | null) ?? null}
      isAdmin={profile.role === "admin"}
    />
  );
}
