"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Marca el onboarding como completado para el usuario de sesión. Usa el cliente
// de sesión (anon + RLS): la policy profiles_update_own permite que cada usuario
// edite su propia fila, y el trigger lock_privileged_profile_fields no bloquea
// onboarded_at (solo role/tier/status).
export async function completeOnboarding(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "unauthenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({ onboarded_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/onboarding");
  revalidatePath("/dashboard");
  return { ok: true };
}
