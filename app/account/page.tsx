"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { createClient } from "@/lib/supabase/client";

// Página para fijar / cambiar la contraseña. Sirve a dos casos:
//  1) Usuario ya logueado que quiere cambiar su contraseña.
//  2) Affiliate que llega por el enlace de invitación (recovery): el cliente de
//     navegador detecta la sesión temporal del enlace (detectSessionInUrl) y
//     aquí fija su contraseña por primera vez.
export default function AccountPage() {
  const supabase = createClient();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      // El enlace de invitación (recovery) llega como implicit grant: la sesión
      // viene en el hash (#access_token&refresh_token). El cliente de @supabase/ssr
      // va en modo PKCE y no procesa ese hash solo, así que lo hacemos a mano.
      if (typeof window !== "undefined" && window.location.hash) {
        const p = new URLSearchParams(window.location.hash.slice(1));
        const err = p.get("error_description") || p.get("error");
        const accessToken = p.get("access_token");
        const refreshToken = p.get("refresh_token");
        if (err) {
          if (!cancelled)
            setError(
              "This link has expired or was already used. Ask your program manager for a new one.",
            );
        } else if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
        // No dejar los tokens en la URL.
        window.history.replaceState(null, "", window.location.pathname);
      }
      const { data } = await supabase.auth.getSession();
      if (!cancelled) {
        setEmail(data.session?.user?.email ?? null);
        setReady(true);
      }
    }
    init();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled) {
        setEmail(session?.user?.email ?? null);
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pw.length < 8) {
      setError("The password must be at least 8 characters.");
      return;
    }
    if (pw !== pw2) {
      setError("The passwords don't match.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    setPw("");
    setPw2("");
    setDone(true);
  }

  return (
    <>
      <Topbar />
      <section className="screen active">
        <div className="auth-wrap">
          <div className="auth-card">
            <Link className="btn ghost sm" style={{ marginBottom: 18 }} href="/">
              ← Back to home
            </Link>
            <h2>Set your password</h2>

            {!ready ? (
              <p className="sub">Loading…</p>
            ) : !email ? (
              <>
                <p className="sub">
                  {error ||
                    "You need an active session. Log in first, or open the invitation link your program manager shared with you."}
                </p>
                <Link className="btn block" href="/login" style={{ marginTop: 14 }}>
                  Go to login
                </Link>
              </>
            ) : done ? (
              <>
                <p className="sub">
                  Password updated for <strong>{email}</strong>.
                </p>
                <Link className="btn block" href="/login" style={{ marginTop: 14 }}>
                  Continue
                </Link>
              </>
            ) : (
              <form onSubmit={onSubmit}>
                <p className="sub">
                  Signed in as <strong>{email}</strong>. Choose a new password.
                </p>
                <div className="field">
                  <label>New password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="field">
                  <label>Repeat password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={pw2}
                    onChange={(e) => setPw2(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                </div>
                {error && (
                  <p style={{ color: "var(--red, #e5484d)", fontSize: 13, marginTop: -6 }}>
                    {error}
                  </p>
                )}
                <button className="btn block" type="submit" disabled={saving}>
                  {saving ? "Saving…" : "Save password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
