"use client";

import { useState } from "react";

const PLANS = {
  starter: { price: 49, rate: 0.7, label: "Starter" },
  growth: { price: 199, rate: 0.7, label: "Growth" },
} as const;

const fmt = (n: number) => "€" + n.toLocaleString("en-US");

export default function Calculator() {
  const [plan, setPlan] = useState<"starter" | "growth" | "enterprise">("starter");
  const [count, setCount] = useState(5);
  const [deals, setDeals] = useState(2);
  const [size, setSize] = useState(12000);

  const isEnt = plan === "enterprise";
  let total = 0;
  let sub = "";
  if (plan === "enterprise") {
    const per = Math.round(size * 0.2);
    total = per * deals;
    sub = `${deals} Enterprise deal${deals > 1 ? "s" : ""} × 20% of ${fmt(size)} (${fmt(per)} each)`;
  } else {
    const p = PLANS[plan];
    const per = p.price * p.rate;
    total = per * count;
    sub = `${count} ${p.label} client${count > 1 ? "s" : ""} × €${per.toFixed(2)}`;
  }

  return (
    <div className="calc">
      <div className="calc-controls">
        <div className="calc-plans">
          {(["starter", "growth", "enterprise"] as const).map((k) => (
            <button
              key={k}
              className={"calc-plan" + (plan === k ? " on" : "")}
              onClick={() => setPlan(k)}
            >
              {k === "starter" ? "Starter" : k === "growth" ? "Growth" : "Enterprise"}
            </button>
          ))}
        </div>
        {!isEnt && (
          <div>
            <label className="calc-label">
              Clients you refer: <b>{count}</b>
            </label>
            <input
              type="range"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </div>
        )}
        {isEnt && (
          <div>
            <label className="calc-label">
              Enterprise deals: <b>{deals}</b>
            </label>
            <input
              type="range"
              min={1}
              max={20}
              value={deals}
              onChange={(e) => setDeals(Number(e.target.value))}
            />
            <label className="calc-label" style={{ marginTop: 18 }}>
              Potential deal size (annual): <b>{fmt(size)}</b>
            </label>
            <input
              type="range"
              min={3000}
              max={50000}
              step={1000}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
        )}
      </div>
      <div className="calc-result">
        <div className="calc-rlabel">You&apos;d earn</div>
        <div className="calc-rval">{fmt(Math.round(total))}</div>
        <div className="calc-rsub">{sub}</div>
        <div className="note" style={{ marginTop: 18, justifyContent: "center" }}>
          One-time commission per converting client. The more you refer, the more it stacks.
        </div>
      </div>
    </div>
  );
}
