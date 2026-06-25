"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import NovaMark from "./NovaMark";

export default function AppTopbar({
  role,
  isAdmin = false,
}: {
  role: "affiliate" | "admin";
  isAdmin?: boolean;
}) {
  const router = useRouter();

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <NovaMark className="logo" />Nova Recruiter <span className="sub">Partners</span>
      </Link>
      <div className="spacer" />
      {isAdmin && (
        <div className="role-switch">
          <button
            className={role === "affiliate" ? "on" : ""}
            onClick={() => router.push("/dashboard")}
          >
            Affiliate view
          </button>
          <button
            className={role === "admin" ? "on" : ""}
            onClick={() => router.push("/admin")}
          >
            Admin view
          </button>
        </div>
      )}
      <Link className="btn ghost sm" href="/account" style={{ marginRight: 8 }}>
        Password
      </Link>
      <button className="btn ghost sm" onClick={logout}>
        Log out
      </button>
    </header>
  );
}
