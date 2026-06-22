"use server";

import { createClient } from "@/lib/supabase/server";

export type ApplyInput = {
  name: string;
  email: string;
  company: string;
  role: string;
  reach: string;
  linkedin: string;
  pitch: string;
  bg: string;
};

export type ApplyResult = { ok: true } | { ok: false; error: string };

export async function submitApplication(input: ApplyInput): Promise<ApplyResult> {
  if (!input.email.trim() || !input.linkedin.trim() || !input.bg.trim()) {
    return { ok: false, error: "missing_required" };
  }

  // Inserción pública: la RLS (applications_insert_public) la permite con el
  // rol anónimo; no hace falta service role.
  const supabase = await createClient();
  const { error } = await supabase.from("applications").insert({
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim() || null,
    role: input.role || null,
    reach: input.reach || null,
    linkedin: input.linkedin.trim(),
    pitch: input.pitch.trim() || null,
    bg: input.bg.trim(),
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
