"use client";

import { useState } from "react";
import AppTopbar from "@/components/AppTopbar";
import { myReferrals as seedReferrals, affiliates, myMonthly, badges, type Referral } from "@/lib/mock";
import { fmt, initials, avColor, Kpi, StageTag, NameCell, MiniBars } from "@/lib/ui";

type Page = "overview" | "referrals" | "earnings" | "leaderboard" | "contract";

const MENU: { pg: Page; icon: string; label: string }[] = [
  { pg: "overview", icon: "◇", label: "Overview" },
  { pg: "referrals", icon: "↗", label: "My referrals" },
  { pg: "earnings", icon: "€", label: "Earnings" },
  { pg: "leaderboard", icon: "★", label: "Leaderboard" },
  { pg: "contract", icon: "▤", label: "Agreement" },
];

export default function DashboardPage() {
  const [page, setPage] = useState<Page>("overview");
  const [referrals, setReferrals] = useState<Referral[]>(seedReferrals);
  const [modalOpen, setModalOpen] = useState(false);
  const [lrName, setLrName] = useState("");
  const [lrEmail, setLrEmail] = useState("");
  const [toast, setToast] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }

  const conv = referrals.filter((r) => r.stage === "Converted");
  const mrr = conv.reduce((a, r) => a + r.mrr, 0);
  const myCut = Math.round(mrr * 0.2);
  const leads = referrals.filter(
    (r) => r.stage === "Qualified lead" || r.stage === "Demo booked"
  ).length;
  const lb = [...affiliates].sort((a, b) => b.revenue - a.revenue);

  function copyLink() {
    navigator.clipboard?.writeText("https://novarecruiter.com/r/marco-b").catch(() => {});
    showToast("Referral link copied");
  }

  function addReferral() {
    setReferrals((prev) => [
      { name: lrName || "New Referral", contact: lrEmail || "contact@company.com", stage: "Lead", mrr: 0, since: "just now" },
      ...prev,
    ]);
    setModalOpen(false);
    setLrName("");
    setLrEmail("");
    setPage("referrals");
    showToast("Referral logged. We'll track it from here");
  }

  return (
    <>
      <AppTopbar role="affiliate" />
      <div className="app active">
        <aside className="side">
          <div className="who">
            <div className="avatar">M</div>
            <div>
              <div className="nm">Marco Bianchi</div>
              <div className="rl">Silver Partner</div>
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
                  <h1>Welcome back, Marco 👋</h1>
                  <p>Here&apos;s how your partnership is performing.</p>
                </div>
                <span className="tag gold">★ Silver Partner · 20% commission</span>
              </div>
              <div className="kpis">
                <Kpi label="Active accounts" value={conv.length} delta="+2 this month" dir="up" />
                <Kpi label="Monthly recurring" value={fmt(myCut)} delta="+€140" dir="up" />
                <Kpi label="Open leads" value={leads} delta="2 in pipeline" dir="flat" />
                <Kpi label="Lifetime earned" value="€11,480" delta="+€2,240" dir="up" />
              </div>
              <div className="grid-2">
                <div className="card">
                  <div className="chead">
                    <div>
                      <h3>Your referral link</h3>
                    </div>
                  </div>
                  <div className="linkbox">
                    <code>https://novarecruiter.com/r/marco-b</code>
                    <button className="btn sm" onClick={copyLink}>
                      Copy
                    </button>
                  </div>
                  <p className="csub" style={{ marginTop: 14, marginBottom: 0 }}>
                    Share this with recruiters and hiring teams. Every signup is attributed to you
                    for 12 months.
                  </p>
                </div>
                <div className="card">
                  <h3>Tier progress</h3>
                  <p className="csub">
                    3 more active accounts to reach{" "}
                    <b style={{ color: "var(--gold)" }}>Gold (25%)</b>
                  </p>
                  <div className="tierbar">
                    <i style={{ width: "80%" }} />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: 8,
                      fontSize: 12,
                      color: "var(--muted)",
                    }}
                  >
                    <span>Silver · 12 accounts</span>
                    <span>Gold · 15</span>
                  </div>
                </div>
              </div>
              <div className="card" style={{ marginTop: 20 }}>
                <div className="chead">
                  <h3>Recent activity</h3>
                  <button className="btn ghost sm" onClick={() => setPage("referrals")}>
                    View all
                  </button>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Referred account</th>
                      <th>Stage</th>
                      <th>Value</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.slice(0, 5).map((r, i) => (
                      <tr key={i}>
                        <td>
                          <NameCell name={r.name} sub={r.contact} />
                        </td>
                        <td>
                          <StageTag stage={r.stage} />
                        </td>
                        <td>{r.mrr ? fmt(r.mrr) + "/mo" : "–"}</td>
                        <td style={{ color: "var(--muted)" }}>{r.since}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "referrals" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>My referrals</h1>
                  <p>Every recruiter and team you&apos;ve sent our way.</p>
                </div>
                <button className="btn sm" onClick={() => setModalOpen(true)}>
                  + Log a referral
                </button>
              </div>
              <div className="kpis">
                <Kpi label="Total referrals" value={referrals.length} />
                <Kpi label="Converted" value={conv.length} />
                <Kpi label="In pipeline" value={leads} />
                <Kpi
                  label="Conversion rate"
                  value={Math.round((conv.length / referrals.length) * 100) + "%"}
                />
              </div>
              <div className="card">
                <table>
                  <thead>
                    <tr>
                      <th>Referred account</th>
                      <th>Contact</th>
                      <th>Stage</th>
                      <th>Monthly value</th>
                      <th>Your cut</th>
                      <th>Referred</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.map((r, i) => (
                      <tr key={i}>
                        <td>
                          <NameCell name={r.name} />
                        </td>
                        <td style={{ color: "var(--muted)" }}>{r.contact}</td>
                        <td>
                          <StageTag stage={r.stage} />
                        </td>
                        <td>{r.mrr ? fmt(r.mrr) : "–"}</td>
                        <td style={{ fontWeight: 700, color: "var(--teal-bright)" }}>
                          {r.mrr ? fmt(Math.round(r.mrr * 0.2)) + "/mo" : "–"}
                        </td>
                        <td style={{ color: "var(--muted)" }}>{r.since}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "earnings" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Earnings</h1>
                  <p>What you&apos;ve earned and what&apos;s on the way.</p>
                </div>
              </div>
              <div className="kpis">
                <Kpi label="This month" value={fmt(2240)} delta="+7%" dir="up" />
                <Kpi label="Recurring base" value={fmt(myCut) + "/mo"} delta="12 accounts" dir="flat" />
                <Kpi label="Lead bounties" value={fmt(600)} delta="6 × €100" dir="up" />
                <Kpi label="Lifetime" value={fmt(11480)} delta="since Mar" dir="up" />
              </div>
              <div className="grid-2">
                <div className="card">
                  <h3>Monthly earnings</h3>
                  <p className="csub">Recurring commission + lead bounties</p>
                  <MiniBars data={myMonthly} color="#0EB0A4" />
                </div>
                <div className="card">
                  <h3>Next payout</h3>
                  <p className="csub">Paid on the 1st of each month</p>
                  <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: "-.03em", margin: "10px 0" }}>
                    €2,240
                  </div>
                  <div className="tag green">On track · July 1</div>
                  <table style={{ marginTop: 18 }}>
                    <tbody>
                      <tr>
                        <td>Recurring commission (12 accounts)</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>€1,790</td>
                      </tr>
                      <tr>
                        <td>Lead bounties (6 × €100)</td>
                        <td style={{ textAlign: "right", fontWeight: 700 }}>€600</td>
                      </tr>
                      <tr>
                        <td style={{ color: "var(--muted)" }}>Adjustments</td>
                        <td style={{ textAlign: "right", color: "var(--muted)" }}>−€150</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {page === "leaderboard" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Leaderboard</h1>
                  <p>This quarter&apos;s top partners. Climb the ranks, unlock rewards.</p>
                </div>
                <span className="tag teal">Q2 2026</span>
              </div>
              <div className="grid-2">
                <div className="card">
                  <div className="chead">
                    <h3>Top partners by revenue generated</h3>
                  </div>
                  <div className="lb">
                    {lb.slice(0, 7).map((a, i) => (
                      <div key={a.name} className={`lb-row ${a.me ? "me" : ""}`}>
                        <div className={`lb-rank ${i < 3 ? "top" : ""}`}>{i + 1}</div>
                        <div className="av-sm" style={{ background: avColor(a.name) }}>
                          {initials(a.name)}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div className="lb-name">
                            {a.name}
                            {a.me && (
                              <span className="tag teal" style={{ padding: "1px 8px", marginLeft: 6 }}>
                                You
                              </span>
                            )}
                          </div>
                          <div className="lb-sub">
                            {a.tier} · {a.accounts} accounts
                          </div>
                        </div>
                        <div className="lb-val">{fmt(a.revenue)}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card">
                  <h3>Your badges</h3>
                  <p className="csub">Earn badges as you grow your partnership</p>
                  <div className="badges">
                    {badges.map((b) => (
                      <div key={b.n} className={`badge-chip ${b.earned ? "earned" : "locked"}`}>
                        <div className="badge-ic">{b.ic}</div>
                        <div className="bn">{b.n}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {page === "contract" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Partner agreement</h1>
                  <p>Your signed agreement, filed automatically to Nova&apos;s drive.</p>
                </div>
              </div>
              <div className="card center-card">
                <div className="note">
                  ✓ Signed on March 14, 2026 · Auto-filed to Drive as{" "}
                  <b style={{ margin: "0 4px" }}>Nova_Partner_Agreement_MarcoBianchi.docx</b>
                </div>
                <table style={{ marginTop: 18 }}>
                  <tbody>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Partner</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>Marco Bianchi</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Company</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>Bianchi Talent Partners</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Tier</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>Silver · 20% recurring</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Payout method</td>
                      <td style={{ textAlign: "right", fontWeight: 600 }}>SEPA · IT•••••4471</td>
                    </tr>
                    <tr>
                      <td style={{ color: "var(--muted)" }}>Status</td>
                      <td style={{ textAlign: "right" }}>
                        <span className="tag green">Active</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <button
                  className="btn ghost block"
                  style={{ marginTop: 18 }}
                  onClick={() => showToast("Opening agreement PDF…")}
                >
                  Download agreement
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {modalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: "rgba(0,0,0,.6)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <div className="auth-card" style={{ maxWidth: 440 }}>
            <h2>Log a referral</h2>
            <p className="sub">Add a recruiter or team you&apos;ve referred.</p>
            <div className="field">
              <label>Account / company name</label>
              <input
                placeholder="Northwind Recruiting"
                value={lrName}
                onChange={(e) => setLrName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Contact email</label>
              <input
                placeholder="ops@northwind.com"
                value={lrEmail}
                onChange={(e) => setLrEmail(e.target.value)}
              />
            </div>
            <button className="btn block" onClick={addReferral}>
              Add referral
            </button>
            <div className="demo-accts">
              <button onClick={() => setModalOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toast ? "show" : ""}`}>✓ {toast}</div>
    </>
  );
}
