import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  Application,
  AttributedClient,
  CouponAssignment,
  CouponCatalogEntry,
  Profile,
} from "@/lib/types";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const [profilesRes, appsRes, clientsRes, catalogRes, assignmentsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("role", "affiliate")
        .order("created_at", { ascending: false }),
      supabase.from("applications").select("*").order("created_at", { ascending: false }),
      supabase.from("attributed_clients").select("*"),
      supabase.from("coupon_catalog").select("*").order("code"),
      supabase.from("coupon_assignments").select("*"),
    ]);

  return (
    <AdminClient
      admin={admin}
      affiliates={(profilesRes.data as Profile[]) ?? []}
      applications={(appsRes.data as Application[]) ?? []}
      clients={(clientsRes.data as AttributedClient[]) ?? []}
      catalog={(catalogRes.data as CouponCatalogEntry[]) ?? []}
      assignments={(assignmentsRes.data as CouponAssignment[]) ?? []}
    />
  );
}
