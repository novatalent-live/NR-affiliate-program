"use client";

import { useState } from "react";
import AppTopbar from "@/components/AppTopbar";
import { fmt, NameCell } from "@/lib/ui";
import type { AttributedClient, CouponAssignment, PlanTier, Profile } from "@/lib/types";

type Page = "overview" | "referrals" | "earnings" | "contract";

const MENU: { pg: Page; icon: string; label: string }[] = [
  { pg: "overview", icon: "◇", label: "Overview" },
  { pg: "referrals", icon: "↗", label: "My clients" },
  { pg: "earnings", icon: "€", label: "Earnings" },
  { pg: "contract", icon: "▤", label: "Agreement" },
];

const PLAN_TAG: Record<PlanTier, string> = {
  Free: "grey",
  Starter: "teal",
  Growth: "green",
  Enterprise: "gold",
};

function statusTag(status: string | null) {
  const s = (status ?? "").toUpperCase();
  if (s === "ACTIVE") return "green";
  if (s === "CANCELED" || s === "CHURNED") return "red";
  return "grey";
}

function fmtDate(iso: string | null) {
  if (!iso) return "–";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function DashboardClient({
  profile,
  clients,
  assignment,
  isAdmin,
}: {
  profile: Profile;
  clients: AttributedClient[];
  assignment: CouponAssignment | null;
  isAdmin: boolean;
}) {
  const [page, setPage] = useState<Page>("overview");
  const [copied, setCopied] = useState(false);

  const payable = clients.filter((c) =>
    ["Starter", "Growth", "Enterprise"].includes(c.plan_tier ?? ""),
  );
  const active = clients.filter((c) => (c.client_status ?? "").toUpperCase() === "ACTIVE");
  const totalPayout = clients.reduce((a, c) => a + (c.payout_amount ?? 0), 0);
  const firstName = profile.full_name?.split(" ")[0] || "there";

  const byPlan = (["Starter", "Growth", "Enterprise"] as PlanTier[]).map((plan) => {
    const list = clients.filter((c) => c.plan_tier === plan);
    return {
      plan,
      count: list.length,
      payout: list.reduce((a, c) => a + (c.payout_amount ?? 0), 0),
    };
  });

  function copyCode() {
    if (!assignment?.promotion_code) return;
    navigator.clipboard?.writeText(assignment.promotion_code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <AppTopbar role="affiliate" isAdmin={isAdmin} />
      <div className="app active">
        <aside className="side">
          <div className="who">
            <div className="avatar">{firstName[0]?.toUpperCase()}</div>
            <div>
              <div className="nm">{profile.full_name || profile.email}</div>
              <div className="rl">{profile.tier} Partner</div>
            </div>
          </div>
          <nav className="menu">
            {MENU.map((m) => (
              <button key={m.pg} className={page === m.pg ? "on" : ""} onClick={() => setPage(m.pg)}>
                <span className="mi">{m.icon}</span> {m.label}
              </button>
            ))}
          </nav>
        </aside>
        <main className="main">
          {page === "overview" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Welcome back, {firstName} 👋</h1>
                  <p>Here&apos;s how your partnership is performing.</p>
                </div>
                <span className="tag gold">★ {profile.tier} Partner</span>
              </div>
              <div className="kpis">
                <Kpi label="Active clients" value={active.length} />
                <Kpi label="Commission to date" value={fmt(totalPayout)} />
                <Kpi label="Total clients referred" value={clients.length} />
                <Kpi label="Converted (paid plans)" value={payable.length} />
              </div>
              <div className="grid-2">
                <div className="card">
                  <div className="chead">
                    <div>
                      <h3>Your affiliate code</h3>
                    </div>
                  </div>
                  {assignment?.promotion_code ? (
                    <>
                      <div className="linkbox">
                        <code>{assignment.promotion_code}</code>
                        <button className="btn sm" onClick={copyCode}>
                          {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <p className="csub" style={{ marginTop: 14, marginBottom: 0 }}>
                        Share this code with recruiters and hiring teams. Every client who pays
                        with it is attributed to you.
                      </p>
                    </>
                  ) : (
                    <p className="csub" style={{ marginBottom: 0 }}>
                      Your program manager hasn&apos;t assigned you a coupon code yet. You&apos;ll
                      see it here once they do.
                    </p>
                  )}
                </div>
                <div className="card">
                  <h3>How you earn</h3>
                  <p className="csub" style={{ marginBottom: 14 }}>
                    One-time commission per converting client, by plan.
                  </p>
                  <table>
                    <tbody>
                      <tr>
                        <td>Starter client</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>€30</td>
                      </tr>
                      <tr>
                        <td>Growth client</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>€100</td>
                      </tr>
                      <tr>
                        <td>Enterprise deal</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>20% annual</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="card" style={{ marginTop: 20 }}>
                <div className="chead">
                  <h3>Recent clients</h3>
                  <button className="btn ghost sm" onClick={() => setPage("referrals")}>
                    View all
                  </button>
                </div>
                <ClientsTable clients={clients.slice(0, 5)} />
              </div>
            </section>
          )}

          {page === "referrals" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>My clients</h1>
                  <p>Every company that signed up with your code.</p>
                </div>
                <span className="tag grey">{clients.length} clients</span>
              </div>
              <div className="card">
                <ClientsTable clients={clients} />
              </div>
            </section>
          )}

          {page === "earnings" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Earnings</h1>
                  <p>Your one-time commissions per converting client.</p>
                </div>
              </div>
              <div className="kpis">
                <Kpi label="Commission to date" value={fmt(totalPayout)} />
                <Kpi label="Paid clients" value={payable.length} />
                <Kpi label="Active clients" value={active.length} />
              </div>
              <div className="card">
                <h3>By plan</h3>
                <table style={{ marginTop: 12 }}>
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Clients</th>
                      <th style={{ textAlign: "right" }}>Commission</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byPlan.map((r) => (
                      <tr key={r.plan}>
                        <td>{r.plan}</td>
                        <td>{r.count}</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>{fmt(r.payout)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "contract" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Partner agreement</h1>
                  <p>Your partnership details.</p>
                </div>
              </div>
              <div className="card center-card">
                <table style={{ marginTop: 4 }}>
                  <tbody>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Partner</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{profile.full_name}</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Company</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>
                        {profile.company ?? "–"}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Tier</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>{profile.tier}</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Affiliate code</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>
                        {assignment?.promotion_code ?? "Not assigned"}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Status</td>
                      <td style={{ textAlign: "right" }}>
                        <span className="tag green">{profile.status}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );

  // --- helpers locales ---
  function Kpi({ label, value }: { label: string; value: React.ReactNode }) {
    return (
      <div className="kpi">
        <div className="kl">{label}</div>
        <div className="kv">{value}</div>
      </div>
    );
  }

  function ClientsTable({ clients }: { clients: AttributedClient[] }) {
    if (clients.length === 0) {
      return (
        <p className="csub" style={{ margin: 0 }}>
          No clients attributed yet. Once a company pays with your code, it shows up here.
        </p>
      );
    }
    return (
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Contact</th>
            <th>Plan</th>
            <th>Status</th>
            <th>Your commission</th>
            <th>Since</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id}>
              <td>
                <NameCell name={c.company_name || "Unknown company"} />
              </td>
              <td>
                {c.contact_name ? (
                  <div>
                    <div>{c.contact_name}</div>
                    {c.contact_email ? (
                      <div style={{ color: "var(--muted)", fontSize: 12 }}>
                        {c.contact_email}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <span style={{ color: "var(--muted)" }}>–</span>
                )}
              </td>
              <td>
                {c.plan_tier ? (
                  <span className={`tag ${PLAN_TAG[c.plan_tier]}`}>{c.plan_tier}</span>
                ) : (
                  "–"
                )}
              </td>
              <td>
                <span className={`tag ${statusTag(c.client_status)}`}>
                  {c.client_status ?? "–"}
                </span>
              </td>
              <td style={{ fontWeight: 700, color: "var(--teal-bright)" }}>
                {c.payout_amount ? fmt(c.payout_amount) : "–"}
              </td>
              <td style={{ color: "var(--muted)" }}>{fmtDate(c.converted_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
}
