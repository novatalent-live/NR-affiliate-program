"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AppTopbar({ role }: { role: "affiliate" | "admin" }) {
  const router = useRouter();
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <div className="logo">N</div>Nova Recruiter <span className="sub">Partners</span>
      </Link>
      <div className="spacer" />
      <div className="role-switch">
        <button
          className={role === "affiliate" ? "on" : ""}
          onClick={() => router.push("/dashboard")}
        >
          Affiliate view
        </button>
        <button className={role === "admin" ? "on" : ""} onClick={() => router.push("/admin")}>
          Admin view
        </button>
      </div>
      <button className="btn ghost sm" onClick={() => router.push("/")}>
        Log out
      </button>
    </header>
  );
}
