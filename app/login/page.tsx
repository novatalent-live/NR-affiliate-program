"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function doLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError("Email o contraseña incorrectos.");
      setLoading(false);
      return;
    }

    // Destino: el redirect solicitado, o el home según rol.
    const role = (data.user?.app_metadata as { role?: string } | undefined)
      ?.role;
    const requested =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("redirect")
        : null;
    const target =
      requested && requested.startsWith("/")
        ? requested
        : role === "admin"
          ? "/admin"
          : "/dashboard";

    router.replace(target);
    router.refresh();
  }

  return (
    <>
      <Topbar />
      <section className="screen active">
        <div className="auth-wrap">
          <form className="auth-card" onSubmit={doLogin}>
            <Link className="btn ghost sm" style={{ marginBottom: 18 }} href="/">
              ← Back to home
            </Link>
            <h2>Welcome back</h2>
            <p className="sub">Log in to your partner dashboard.</p>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@agency.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error && (
              <p style={{ color: "var(--red, #e5484d)", fontSize: 13, marginTop: -6 }}>
                {error}
              </p>
            )}
            <button className="btn block" type="submit" disabled={loading}>
              {loading ? "Logging in…" : "Log in"}
            </button>
            <div className="demo-accts">
              New here? <Link href="/apply">Apply to the program</Link>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
