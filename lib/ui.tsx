import React from "react";

export const fmt = (n: number) => "€" + n.toLocaleString("en-US");

const avColors = ["#0EB0A4", "#E8C56B", "#7C9CF0", "#F0A338", "#C58BF0", "#3FD08A", "#F2645A"];
export const initials = (n: string) =>
  n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
export const avColor = (n: string) => avColors[(n.charCodeAt(0) + n.length) % avColors.length];

export function Kpi({
  label,
  value,
  delta,
  dir,
}: {
  label: string;
  value: React.ReactNode;
  delta?: string;
  dir?: "up" | "down" | "flat";
}) {
  return (
    <div className="kpi">
      <div className="kl">{label}</div>
      <div className="kv">{value}</div>
      {delta && <div className={`kd ${dir ?? ""}`}>{delta}</div>}
    </div>
  );
}

export function StageTag({ stage }: { stage: string }) {
  const map: Record<string, string> = {
    Converted: "green",
    "Qualified lead": "teal",
    "Demo booked": "amber",
    Lead: "grey",
    Churned: "red",
  };
  return <span className={`tag ${map[stage] ?? "grey"}`}>{stage}</span>;
}

export function HealthTag({ health }: { health: string }) {
  const map: Record<string, string> = { Healthy: "green", Cooling: "amber", "At risk": "red" };
  return <span className={`tag ${map[health] ?? "grey"}`}>{health}</span>;
}

export function NameCell({ name, sub }: { name: string; sub?: string }) {
  return (
    <div className="cellname">
      <div className="av-sm" style={{ background: avColor(name) }}>
        {initials(name)}
      </div>
      <div>
        <div style={{ fontWeight: 600 }}>{name}</div>
        {sub && <div style={{ color: "var(--muted-2)", fontSize: 12 }}>{sub}</div>}
      </div>
    </div>
  );
}

export function MiniBars({ data, color }: { data: { m: string; v: number }[]; color: string }) {
  const max = Math.max(...data.map((d) => d.v));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 150, paddingTop: 10 }}>
      {data.map((d) => (
        <div
          key={d.m}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            height: "100%",
            justifyContent: "flex-end",
          }}
        >
          <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>
            {(d.v / 1000).toFixed(d.v >= 10000 ? 0 : 1)}k
          </div>
          <div
            style={{
              width: "100%",
              maxWidth: 38,
              height: `${(d.v / max) * 100}%`,
              background: `linear-gradient(180deg,${color},${color}55)`,
              borderRadius: "7px 7px 0 0",
              minHeight: 4,
            }}
          />
          <div style={{ fontSize: 11, color: "var(--muted-2)" }}>{d.m}</div>
        </div>
      ))}
    </div>
  );
}
