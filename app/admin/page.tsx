"use client";

import { useState } from "react";
import AppTopbar from "@/components/AppTopbar";
import {
  affiliates as seedAffiliates,
  applications as seedApplications,
  churnAlerts,
  monthly,
  type Affiliate,
  type Application,
} from "@/lib/mock";
import { fmt, initials, avColor, Kpi, HealthTag, NameCell, MiniBars } from "@/lib/ui";

type Page = "overview" | "applications" | "affiliates" | "churn" | "leaderboard";

const MENU: { pg: Page; icon: string; label: string }[] = [
  { pg: "overview", icon: "◇", label: "Overview" },
  { pg: "applications", icon: "⊕", label: "Applications" },
  { pg: "affiliates", icon: "⊞", label: "Affiliate CRM" },
  { pg: "churn", icon: "⚠", label: "Churn radar" },
  { pg: "leaderboard", icon: "★", label: "Leaderboard" },
];

function AppDetail({ a }: { a: Application }) {
  return (
    <td style={{ maxWidth: 300 }}>
      <div style={{ color: "var(--txt)", fontSize: 13, marginBottom: 5 }}>{a.bg || "–"}</div>
      <div style={{ color: "var(--muted-2)", fontSize: 12, marginBottom: 5 }}>Plan: {a.pitch}</div>
      {a.linkedin && (
        <a
          href={`https://${a.linkedin.replace(/^https?:\/\//, "")}`}
          target="_blank"
          rel="noreferrer"
          className="tag teal"
          style={{ padding: "2px 8px", fontSize: 11 }}
        >
          in · LinkedIn ↗
        </a>
      )}
    </td>
  );
}

export default function AdminPage() {
  const [page, setPage] = useState<Page>("overview");
  const [apps, setApps] = useState<Application[]>(seedApplications);
  const [affs, setAffs] = useState<Affiliate[]>(seedAffiliates);
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  const totalRev = affs.reduce((a, x) => a + x.revenue, 0);
  const active = affs.filter((a) => a.accounts > 0).length;
  const atRisk = affs.filter((a) => a.health === "At risk").length;
  const pending = apps.filter((a) => a.status === "pending");
  const highRisk = churnAlerts.filter((a) => a.risk === "high").length;
  const lb = [...affs].sort((a, b) => b.revenue - a.revenue);

  function decide(email: string, verdict: "approve" | "reject") {
    const a = apps.find((x) => x.email === email);
    if (!a) return;
    if (verdict === "approve") {
      setApps((prev) => prev.map((x) => (x.email === email ? { ...x, status: "approved" } : x)));
      setAffs((prev) => [
        ...prev,
        { name: a.name, company: a.company, tier: "Bronze", accounts: 0, revenue: 0, lastActive: 0, health: "Healthy" },
      ]);
      showToast("✓ " + a.name.split(" ")[0] + " approved. Agreement generated & filed to Drive");
    } else {
      setApps((prev) => prev.map((x) => (x.email === email ? { ...x, status: "rejected" } : x)));
      showToast(a.name.split(" ")[0] + " declined");
    }
  }

  return (
    <>
      <AppTopbar role="admin" />
      <div className="app active">
        <aside className="side">
          <div className="who">
            <div className="avatar" style={{ background: "linear-gradient(135deg,#E8C56B,#b8923a)" }}>
              F
            </div>
            <div>
              <div className="nm">Franco F.</div>
              <div className="rl">Program Manager</div>
            </div>
          </div>
          <nav className="menu">
            {MENU.map((m) => (
              <button key={m.pg} className={page === m.pg ? "on" : ""} onClick={() => setPage(m.pg)}>
                <span className="mi">{m.icon}</span> {m.label}
                {m.pg === "applications" && pending.length > 0 && (
                  <span className="tag amber" style={{ marginLeft: "auto", padding: "1px 8px" }}>
                    {pending.length}
                  </span>
                )}
                {m.pg === "churn" && highRisk > 0 && (
                  <span className="tag red" style={{ marginLeft: "auto", padding: "1px 8px" }}>
                    {highRisk}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>
        <main className="main">
          {page === "overview" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Program overview</h1>
                  <p>The health of Nova Recruiter Partners at a glance.</p>
                </div>
                <span className="tag teal">Live · June 2026</span>
              </div>
              <div className="kpis">
                <Kpi label="Active partners" value={active} delta="+3 this month" dir="up" />
                <Kpi label="Revenue generated" value={fmt(totalRev)} delta="+22% MoM" dir="up" />
                <Kpi label="Partner payouts" value={fmt(Math.round(totalRev * 0.2))} delta="this quarter" dir="flat" />
                <Kpi label="At-risk partners" value={atRisk} delta="needs attention" dir="down" />
              </div>
              <div className="grid-2">
                <div className="card">
                  <div className="chead">
                    <h3>Revenue generated by partners</h3>
                  </div>
                  <MiniBars data={monthly} color="#0EB0A4" />
                </div>
                <div className="card">
                  <div className="chead">
                    <h3>Needs attention</h3>
                    <button className="btn ghost sm" onClick={() => setPage("churn")}>
                      Churn radar
                    </button>
                  </div>
                  {churnAlerts.slice(0, 3).map((a) => (
                    <div key={a.name} className={`alert ${a.risk}`}>
                      <div className="ab">{a.risk === "high" ? "🔴" : "🟠"}</div>
                      <div className="at">
                        <div className="an">
                          {a.name}{" "}
                          <span className={`tag ${a.risk === "high" ? "red" : "amber"}`} style={{ padding: "1px 8px" }}>
                            {a.risk === "high" ? "High risk" : "Cooling"}
                          </span>
                        </div>
                        <div className="ar">{a.reason}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card" style={{ marginTop: 20 }}>
                <div className="chead">
                  <h3>Pending applications</h3>
                  <button className="btn ghost sm" onClick={() => setPage("applications")}>
                    Review all
                  </button>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Company</th>
                      <th>Reach</th>
                      <th>Applied</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pending.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ color: "var(--muted)" }}>
                          No pending applications 🎉
                        </td>
                      </tr>
                    ) : (
                      pending.slice(0, 3).map((a) => (
                        <tr key={a.email}>
                          <td>
                            <NameCell name={a.name} sub={a.email} />
                          </td>
                          <td style={{ color: "var(--muted)" }}>{a.company}</td>
                          <td>{a.reach}</td>
                          <td style={{ color: "var(--muted)" }}>{a.applied}</td>
                          <td style={{ textAlign: "right" }}>
                            <button className="btn sm" onClick={() => decide(a.email, "approve")}>
                              Approve
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "applications" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Applications</h1>
                  <p>Review and decide. Approving an applicant triggers their agreement.</p>
                </div>
              </div>
              <div className="card">
                <table>
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Role</th>
                      <th>Network reach</th>
                      <th>Background &amp; plan</th>
                      <th>Applied</th>
                      <th>Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apps.map((a) => {
                      if (a.status === "approved")
                        return (
                          <tr key={a.email} style={{ opacity: 0.55 }}>
                            <td>
                              <NameCell name={a.name} sub={a.email} />
                            </td>
                            <td>{a.role}</td>
                            <td>{a.reach}</td>
                            <AppDetail a={a} />
                            <td style={{ color: "var(--muted)" }}>{a.applied}</td>
                            <td>
                              <span className="tag green">Approved ✓</span>
                            </td>
                          </tr>
                        );
                      if (a.status === "rejected")
                        return (
                          <tr key={a.email} style={{ opacity: 0.4 }}>
                            <td>
                              <NameCell name={a.name} sub={a.email} />
                            </td>
                            <td>{a.role}</td>
                            <td>{a.reach}</td>
                            <AppDetail a={a} />
                            <td style={{ color: "var(--muted)" }}>{a.applied}</td>
                            <td>
                              <span className="tag grey">Declined</span>
                            </td>
                          </tr>
                        );
                      return (
                        <tr key={a.email}>
                          <td>
                            <NameCell name={a.name} sub={a.email} />
                          </td>
                          <td>{a.role}</td>
                          <td>{a.reach}</td>
                          <AppDetail a={a} />
                          <td style={{ color: "var(--muted)" }}>{a.applied}</td>
                          <td>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button className="btn sm" onClick={() => decide(a.email, "approve")}>
                                Approve
                              </button>
                              <button className="btn danger sm" onClick={() => decide(a.email, "reject")}>
                                Decline
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "affiliates" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Affiliate CRM</h1>
                  <p>Every partner, their performance, and their engagement health.</p>
                </div>
                <span className="tag grey">{affs.length} partners</span>
              </div>
              <div className="kpis">
                <Kpi label="Total partners" value={affs.length} />
                <Kpi label="Avg revenue / partner" value={fmt(Math.round(totalRev / affs.length))} />
                <Kpi label="Healthy" value={affs.filter((a) => a.health === "Healthy").length} />
                <Kpi label="Cooling / at risk" value={affs.filter((a) => a.health !== "Healthy").length} />
              </div>
              <div className="card">
                <table>
                  <thead>
                    <tr>
                      <th>Partner</th>
                      <th>Tier</th>
                      <th>Active accounts</th>
                      <th>Revenue generated</th>
                      <th>Last active</th>
                      <th>Health</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...affs]
                      .sort((a, b) => b.revenue - a.revenue)
                      .map((a) => (
                        <tr key={a.name}>
                          <td>
                            <NameCell name={a.name} sub={a.company} />
                          </td>
                          <td>
                            <span
                              className={`tag ${a.tier === "Gold" ? "gold" : a.tier === "Silver" ? "teal" : "grey"}`}
                            >
                              {a.tier}
                            </span>
                          </td>
                          <td>{a.accounts}</td>
                          <td style={{ fontWeight: 700 }}>{fmt(a.revenue)}</td>
                          <td style={{ color: "var(--muted)" }}>{a.lastActive}d ago</td>
                          <td>
                            <HealthTag health={a.health} />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "churn" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Churn radar</h1>
                  <p>Partners losing momentum, flagged early with a recommended action.</p>
                </div>
              </div>
              <div className="kpis">
                <Kpi label="High risk" value={highRisk} delta="act now" dir="down" />
                <Kpi label="Cooling" value={churnAlerts.filter((a) => a.risk === "med").length} delta="monitor" dir="flat" />
                <Kpi label="Revenue at risk" value={fmt(18200)} delta="across 5 partners" dir="down" />
                <Kpi label="Saved this quarter" value="4 partners" delta="via outreach" dir="up" />
              </div>
              <div className="card">
                <h3>Disengagement alerts</h3>
                <p className="csub">Ranked by risk. Act before they go quiet for good.</p>
                {churnAlerts.map((a) => (
                  <div key={a.name} className={`alert ${a.risk}`}>
                    <div className="ab">{a.risk === "high" ? "🔴" : "🟠"}</div>
                    <div className="at">
                      <div className="an">
                        <NameCell name={a.name} />{" "}
                        <span className={`tag ${a.risk === "high" ? "red" : "amber"}`} style={{ padding: "1px 8px" }}>
                          {a.risk === "high" ? "High risk" : "Cooling"}
                        </span>
                      </div>
                      <div className="ar">{a.reason}</div>
                      <div className="aa">→ Recommended: {a.action}</div>
                    </div>
                    <button
                      className="btn ghost sm"
                      onClick={() => showToast("Re-engagement queued for " + a.name.split(" ")[0])}
                    >
                      Act
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {page === "leaderboard" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Partner leaderboard</h1>
                  <p>The same ranking your partners compete on.</p>
                </div>
                <span className="tag teal">Q2 2026</span>
              </div>
              <div className="card">
                <div className="lb">
                  {lb.map((a, i) => (
                    <div key={a.name} className="lb-row">
                      <div className={`lb-rank ${i < 3 ? "top" : ""}`}>{i + 1}</div>
                      <div className="av-sm" style={{ background: avColor(a.name) }}>
                        {initials(a.name)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="lb-name">{a.name}</div>
                        <div className="lb-sub">
                          {a.company} · {a.tier}
                        </div>
                      </div>
                      <div className="lb-val">{fmt(a.revenue)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      <div className={`toast ${toast ? "show" : ""}`}>✓ {toast}</div>
    </>
  );
}
