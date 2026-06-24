import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv, supabaseServiceRoleKey } from "@/lib/env";

// Cliente con service role: ignora RLS. SOLO servidor (sync y operaciones de
// admin: crear usuarios de auth, upserts del sync, escrituras de cupones).
// Nunca importar desde código de cliente.
export function createAdminClient() {
  return createClient(publicEnv().supabaseUrl, supabaseServiceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
