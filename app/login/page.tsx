"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [kind, setKind] = useState<"affiliate" | "admin" | "newaff">("affiliate");

  function fillDemo(t: "affiliate" | "admin" | "newaff") {
    setKind(t);
    if (t === "affiliate") setEmail("marco@bianchitalent.com");
    else if (t === "newaff") setEmail("new@applicant.com");
    else setEmail("franco.fiorioli@novatalent.com");
  }

  function doLogin() {
    // TODO (next phase): replace with Supabase auth + role lookup.
    // Affiliates land on onboarding first; the onboarding page routes them
    // to /dashboard once all steps are complete.
    if (kind === "admin") router.push("/admin");
    else if (kind === "newaff") router.push("/apply");
    else router.push("/onboarding");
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
            <h2>Welcome back</h2>
            <p className="sub">Log in to your partner dashboard.</p>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                placeholder="you@agency.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" placeholder="••••••••" defaultValue="demo" />
            </div>
            <button className="btn block" onClick={doLogin}>
              Log in
            </button>
            <div className="demo-accts">
              <b>Demo accounts (click to fill):</b>
              <br />
              <button onClick={() => fillDemo("affiliate")}>
                Affiliate · Marco (active partner)
              </button>{" "}
              · <button onClick={() => fillDemo("newaff")}>Affiliate · fresh applicant</button> ·{" "}
              <button onClick={() => fillDemo("admin")}>Admin · program manager</button>
              <br />
              <br />
              New here? <Link href="/apply">Apply to the program</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
