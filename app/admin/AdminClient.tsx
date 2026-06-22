"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import AppTopbar from "@/components/AppTopbar";
import { fmt, NameCell, avColor, initials } from "@/lib/ui";
import type {
  Application,
  AttributedClient,
  CouponAssignment,
  CouponCatalogEntry,
  Profile,
} from "@/lib/types";
import { approveApplication, rejectApplication, assignCoupon } from "./actions";

type Page = "overview" | "applications" | "affiliates" | "leaderboard";

const MENU: { pg: Page; icon: string; label: string }[] = [
  { pg: "overview", icon: "◇", label: "Overview" },
  { pg: "applications", icon: "⊕", label: "Applications" },
  { pg: "affiliates", icon: "⊞", label: "Affiliate CRM" },
  { pg: "leaderboard", icon: "★", label: "Leaderboard" },
];

export default function AdminClient({
  admin,
  affiliates,
  applications,
  clients,
  catalog,
  assignments,
}: {
  admin: Profile;
  affiliates: Profile[];
  applications: Application[];
  clients: AttributedClient[];
  catalog: CouponCatalogEntry[];
  assignments: CouponAssignment[];
}) {
  const router = useRouter();
  const [page, setPage] = useState<Page>("overview");
  const [toast, setToast] = useState("");
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [pending, startTransition] = useTransition();

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  // --- agregaciones ---
  const assignmentByAffiliate = useMemo(() => {
    const m = new Map<string, CouponAssignment>();
    for (const a of assignments) m.set(a.affiliate_id, a);
    return m;
  }, [assignments]);

  const assignedCodesLower = useMemo(
    () => new Set(assignments.map((a) => a.promotion_code.toLowerCase())),
    [assignments],
  );

  const clientsByAffiliate = useMemo(() => {
    const m = new Map<string, AttributedClient[]>();
    for (const c of clients) {
      if (!c.affiliate_id) continue;
      const list = m.get(c.affiliate_id) ?? [];
      list.push(c);
      m.set(c.affiliate_id, list);
    }
    return m;
  }, [clients]);

  const rows = useMemo(
    () =>
      affiliates.map((aff) => {
        const list = clientsByAffiliate.get(aff.id) ?? [];
        const active = list.filter((c) => (c.client_status ?? "").toUpperCase() === "ACTIVE");
        const payout = list.reduce((a, c) => a + (c.payout_amount ?? 0), 0);
        return {
          aff,
          assignment: assignmentByAffiliate.get(aff.id) ?? null,
          clients: list.length,
          active: active.length,
          payout,
        };
      }),
    [affiliates, clientsByAffiliate, assignmentByAffiliate],
  );

  const pendingApps = applications.filter((a) => a.status === "pending");
  const totalPayout = clients.reduce(
    (a, c) => a + (c.affiliate_id ? c.payout_amount ?? 0 : 0),
    0,
  );
  const matchedClients = clients.filter((c) => c.affiliate_id).length;
  const leaderboard = [...rows].sort((a, b) => b.payout - a.payout);

  // --- acciones ---
  function onApprove(id: string) {
    startTransition(async () => {
      const res = await approveApplication(id);
      if (res.ok) {
        setInviteLink(res.data.inviteLink);
        showToast("Approved. Share the set-password link with the partner.");
        router.refresh();
      } else {
        showToast("Could not approve: " + res.error);
      }
    });
  }

  function onReject(id: string) {
    startTransition(async () => {
      const res = await rejectApplication(id);
      showToast(res.ok ? "Application declined" : "Error: " + res.error);
      if (res.ok) router.refresh();
    });
  }

  function onAssign(affiliateId: string, promotionCodeId: string) {
    if (!promotionCodeId) return;
    startTransition(async () => {
      const res = await assignCoupon(affiliateId, promotionCodeId);
      if (res.ok) {
        showToast("Coupon assigned");
        router.refresh();
      } else {
        showToast(
          res.error === "code_already_assigned"
            ? "That code is already assigned to another partner"
            : "Could not assign: " + res.error,
        );
      }
    });
  }

  async function runSync() {
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const json = await res.json();
      if (json.ok) {
        showToast(
          `Synced · ${json.matched_to_affiliate}/${json.attribution_rows} clients matched to partners`,
        );
        router.refresh();
      } else {
        showToast("Sync failed: " + json.error);
      }
    } catch {
      showToast("Sync failed");
    }
    setSyncing(false);
  }

  return (
    <>
      <AppTopbar role="admin" isAdmin />
      <div className="app active">
        <aside className="side">
          <div className="who">
            <div className="avatar" style={{ background: "linear-gradient(135deg,#E8C56B,#b8923a)" }}>
              {(admin.full_name || "A")[0]?.toUpperCase()}
            </div>
            <div>
              <div className="nm">{admin.full_name || admin.email}</div>
              <div className="rl">Program Manager</div>
            </div>
          </div>
          <nav className="menu">
            {MENU.map((m) => (
              <button key={m.pg} className={page === m.pg ? "on" : ""} onClick={() => setPage(m.pg)}>
                <span className="mi">{m.icon}</span> {m.label}
                {m.pg === "applications" && pendingApps.length > 0 && (
                  <span className="tag amber" style={{ marginLeft: "auto", padding: "1px 8px" }}>
                    {pendingApps.length}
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
                <button className="btn sm" onClick={runSync} disabled={syncing}>
                  {syncing ? "Syncing…" : "↻ Sync attribution"}
                </button>
              </div>
              <div className="kpis">
                <Kpi label="Active partners" value={affiliates.length} />
                <Kpi label="Commissions to pay" value={fmt(totalPayout)} />
                <Kpi label="Attributed clients" value={matchedClients} />
                <Kpi label="Pending applications" value={pendingApps.length} />
              </div>
              <div className="card" style={{ marginTop: 20 }}>
                <div className="chead">
                  <h3>Pending applications</h3>
                  <button className="btn ghost sm" onClick={() => setPage("applications")}>
                    Review all
                  </button>
                </div>
                {pendingApps.length === 0 ? (
                  <p className="csub" style={{ margin: 0 }}>
                    No pending applications 🎉
                  </p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Company</th>
                        <th>Reach</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingApps.slice(0, 4).map((a) => (
                        <tr key={a.id}>
                          <td>
                            <NameCell name={a.name} sub={a.email} />
                          </td>
                          <td style={{ color: "var(--muted)" }}>{a.company ?? "–"}</td>
                          <td>{a.reach ?? "–"}</td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              className="btn sm"
                              disabled={pending}
                              onClick={() => onApprove(a.id)}
                            >
                              Approve
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

          {page === "applications" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Applications</h1>
                  <p>Approving an applicant provisions their partner account.</p>
                </div>
              </div>
              <div className="card">
                {applications.length === 0 ? (
                  <p className="csub" style={{ margin: 0 }}>
                    No applications yet.
                  </p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Role</th>
                        <th>Reach</th>
                        <th>Background &amp; plan</th>
                        <th>Decision</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((a) => (
                        <tr
                          key={a.id}
                          style={{ opacity: a.status === "pending" ? 1 : 0.5 }}
                        >
                          <td>
                            <NameCell name={a.name} sub={a.email} />
                          </td>
                          <td>{a.role ?? "–"}</td>
                          <td>{a.reach ?? "–"}</td>
                          <td style={{ maxWidth: 300 }}>
                            <div style={{ fontSize: 13, marginBottom: 4 }}>{a.bg ?? "–"}</div>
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
                          <td>
                            {a.status === "pending" ? (
                              <div style={{ display: "flex", gap: 8 }}>
                                <button
                                  className="btn sm"
                                  disabled={pending}
                                  onClick={() => onApprove(a.id)}
                                >
                                  Approve
                                </button>
                                <button
                                  className="btn danger sm"
                                  disabled={pending}
                                  onClick={() => onReject(a.id)}
                                >
                                  Decline
                                </button>
                              </div>
                            ) : a.status === "approved" ? (
                              <span className="tag green">Approved ✓</span>
                            ) : (
                              <span className="tag grey">Declined</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          )}

          {page === "affiliates" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Affiliate CRM</h1>
                  <p>Assign each partner their coupon code and track what they bring in.</p>
                </div>
                <span className="tag grey">{affiliates.length} partners</span>
              </div>
              <div className="kpis">
                <Kpi label="Total partners" value={affiliates.length} />
                <Kpi label="With a coupon" value={assignments.length} />
                <Kpi label="Commissions to pay" value={fmt(totalPayout)} />
                <Kpi label="Attributed clients" value={matchedClients} />
              </div>
              <div className="card">
                <table>
                  <thead>
                    <tr>
                      <th>Partner</th>
                      <th>Coupon code</th>
                      <th>Clients</th>
                      <th>Active</th>
                      <th>Commission</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.aff.id}>
                        <td>
                          <NameCell name={r.aff.full_name || r.aff.email} sub={r.aff.company ?? undefined} />
                        </td>
                        <td>
                          <CouponPicker
                            affiliateId={r.aff.id}
                            current={r.assignment}
                            catalog={catalog}
                            assignedCodesLower={assignedCodesLower}
                            disabled={pending}
                            onAssign={onAssign}
                          />
                        </td>
                        <td>{r.clients}</td>
                        <td>{r.active}</td>
                        <td style={{ fontWeight: 700 }}>{fmt(r.payout)}</td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ color: "var(--muted)" }}>
                          No partners yet. Approve an application to create one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {page === "leaderboard" && (
            <section className="page active">
              <div className="ph">
                <div>
                  <h1>Partner leaderboard</h1>
                  <p>Ranked by commissions generated.</p>
                </div>
              </div>
              <div className="card">
                <div className="lb">
                  {leaderboard.map((r, i) => (
                    <div key={r.aff.id} className="lb-row">
                      <div className={`lb-rank ${i < 3 ? "top" : ""}`}>{i + 1}</div>
                      <div
                        className="av-sm"
                        style={{ background: avColor(r.aff.full_name || r.aff.email) }}
                      >
                        {initials(r.aff.full_name || r.aff.email)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="lb-name">{r.aff.full_name || r.aff.email}</div>
                        <div className="lb-sub">
                          {r.aff.company ?? "—"} · {r.clients} clients
                        </div>
                      </div>
                      <div className="lb-val">{fmt(r.payout)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {inviteLink && (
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
          <div className="auth-card" style={{ maxWidth: 520 }}>
            <h2>Partner account created</h2>
            <p className="sub">
              Share this one-time link so they can set their password and log in.
            </p>
            <div className="linkbox">
              <code style={{ wordBreak: "break-all" }}>{inviteLink}</code>
            </div>
            <button
              className="btn block"
              style={{ marginTop: 14 }}
              onClick={() => {
                navigator.clipboard?.writeText(inviteLink).catch(() => {});
                showToast("Link copied");
              }}
            >
              Copy link
            </button>
            <div className="demo-accts">
              <button onClick={() => setInviteLink(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toast ? "show" : ""}`}>✓ {toast}</div>
    </>
  );
}

function Kpi({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="kpi">
      <div className="kl">{label}</div>
      <div className="kv">{value}</div>
    </div>
  );
}

function CouponPicker({
  affiliateId,
  current,
  catalog,
  assignedCodesLower,
  disabled,
  onAssign,
}: {
  affiliateId: string;
  current: CouponAssignment | null;
  catalog: CouponCatalogEntry[];
  assignedCodesLower: Set<string>;
  disabled: boolean;
  onAssign: (affiliateId: string, promotionCodeId: string) => void;
}) {
  // Opciones: códigos del catálogo libres, más el actual de este affiliate.
  const currentId =
    catalog.find(
      (c) => current && c.code.toLowerCase() === current.promotion_code.toLowerCase(),
    )?.promotion_code_id ?? "";
  const [value, setValue] = useState(currentId);

  const options = catalog.filter((c) => {
    const taken = assignedCodesLower.has(c.code.toLowerCase());
    const isCurrent = current && c.code.toLowerCase() === current.promotion_code.toLowerCase();
    return !taken || isCurrent;
  });

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        style={{ maxWidth: 200 }}
      >
        <option value="">— None —</option>
        {options.map((c) => (
          <option key={c.promotion_code_id} value={c.promotion_code_id}>
            {c.code}
            {c.coupon_name ? ` · ${c.coupon_name}` : ""}
          </option>
        ))}
      </select>
      <button
        className="btn ghost sm"
        disabled={disabled || !value || value === currentId}
        onClick={() => onAssign(affiliateId, value)}
      >
        {currentId ? "Reassign" : "Assign"}
      </button>
    </div>
  );
}
