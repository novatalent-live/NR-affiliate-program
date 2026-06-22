import "server-only";
import { createClient } from "@supabase/supabase-js";

// Cliente con service role: ignora RLS. SOLO servidor (sync y operaciones de
// admin: crear usuarios de auth, upserts del sync, escrituras de cupones).
// Nunca importar desde código de cliente.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
