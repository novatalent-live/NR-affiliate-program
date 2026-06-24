"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { completeOnboarding } from "./actions";

const HELP = "https://novarecruiterhelpcenter.netlify.app/#";
const NR_LOGIN = "https://recruiter.novatalent.com/login";

// ─── Platform guide sections (Step 3) ────────────────────────────────────────
interface GuideSection {
  id: string;
  icon: string;
  title: string;
  body: string;
  bullets?: string[];
  steps?: { label: string; desc: string }[];
  note?: string;
  learnMore: string;
}

const GUIDE: GuideSection[] = [
  {
    id: "what",
    icon: "🚀",
    title: "What is Nova Recruiter?",
    body: "Nova Recruiter is an AI-powered talent sourcing platform with access to 100M+ LinkedIn profiles across Europe — Spain, Italy, UK, Sweden, and France. Instead of browsing LinkedIn manually, you describe the profile you need and Nova surfaces the best matches ranked by relevance in seconds.",
    bullets: [
      "AI-powered search across 100M+ European LinkedIn profiles",
      "Shortlists to organise and share top candidates with your clients",
      "Automated outreach campaigns via LinkedIn message or email",
      "Unified inbox for all candidate replies across every channel",
    ],
    learnMore: HELP,
  },
  {
    id: "setup",
    icon: "⚙️",
    title: "Connect your tools",
    body: "Before your first search, connect the tools Nova needs to work at full capacity:",
    steps: [
      {
        label: "Chrome Extension",
        desc: "Install the Nova Recruiter extension from the Chrome Web Store. It enriches and verifies profiles directly from LinkedIn pages.",
      },
      {
        label: "LinkedIn account",
        desc: "Go to Settings → Connections and link your LinkedIn profile. Nova uses it to send messages on your behalf via campaigns.",
      },
      {
        label: "Gmail or Outlook (optional)",
        desc: "Connect your email in Settings → Integrations to add email outreach alongside LinkedIn messages.",
      },
    ],
    note: "These connections are one-time. Once set up, everything runs automatically.",
    learnMore: HELP,
  },
  {
    id: "search",
    icon: "🔍",
    title: "Search for candidates",
    body: "Click + New Search in the sidebar. Two search modes available:",
    steps: [
      {
        label: "AI Search",
        desc: 'Describe the role in plain language — e.g. "Senior React engineer in Madrid with fintech experience". Nova picks the best filters automatically.',
      },
      {
        label: "Manual filters",
        desc: "Set job titles, skills, location, years of experience, industries, and keywords yourself for precise control.",
      },
    ],
    note: "Each profile shows a match score. Review, click to open the full LinkedIn view, and add the best ones to a shortlist.",
    learnMore: HELP,
  },
  {
    id: "shortlist",
    icon: "📋",
    title: "Build shortlists",
    body: "Shortlists are your candidate pipeline. From any search result, click Add to shortlist to save a profile.",
    bullets: [
      "Create one shortlist per role or client project to stay organised",
      "Share with clients via a link — they see names, titles, and a summary",
      "Launch an outreach campaign directly from any shortlist",
    ],
    note: "Aim for 20–40 profiles per role before starting outreach for the best results.",
    learnMore: HELP,
  },
  {
    id: "campaigns",
    icon: "📨",
    title: "Launch outreach campaigns",
    body: "Contact a full shortlist with personalised messages at scale. Here's how to set one up:",
    steps: [
      { label: "Create campaign", desc: "From your shortlist, click Create campaign." },
      {
        label: "Write your message",
        desc: "Use variables like {{first_name}} and {{role}} for automatic personalisation in every message.",
      },
      { label: "Choose channel", desc: "LinkedIn message, LinkedIn InMail, or email — or combine them in a sequence." },
      { label: "Set schedule", desc: "E.g. 10 messages/day to stay within LinkedIn platform limits." },
      {
        label: "Launch",
        desc: "Nova sends progressively and tracks opens, replies, and opt-outs in real time.",
      },
    ],
    learnMore: HELP,
  },
  {
    id: "inbox",
    icon: "💬",
    title: "Manage your inbox",
    body: "The Inbox (sidebar → Messages) consolidates all replies from your campaigns — LinkedIn and email — in one unified thread view.",
    bullets: [
      "Reply directly from Nova — no need to switch to LinkedIn or Gmail",
      "Tag conversations: Interested, Not now, or Not a fit",
      "Replied candidates are automatically flagged in your campaign dashboard",
    ],
    note: "Check your inbox daily during active campaigns. Response windows are typically 48–72 hours.",
    learnMore: HELP,
  },
];

// ─── Step 4 referral steps ────────────────────────────────────────────────────
const REFERRAL_STEPS = [
  { n: 1, text: 'Log in to Nova Recruiter and look for "Refer others" at the bottom of the left sidebar.' },
  { n: 2, text: "Click it — a pop-up appears with your unique referral link." },
  { n: 3, text: 'Click "Copy link" and share it with recruiters, agencies, or hiring teams in your network.' },
  { n: 4, text: "Every sign-up through your link is tracked and earns you free credits automatically." },
];

// ─── Main 4-step checklist ────────────────────────────────────────────────────
const STEPS = [
  {
    id: 1,
    icon: "📄",
    label: "Review & sign contract",
    sublabel: "Handled separately by your Nova contact",
    locked: true,
  },
  {
    id: 2,
    icon: "🔑",
    label: "Sign up on Nova Recruiter",
    sublabel: "Create your account to access the platform",
  },
  {
    id: 3,
    icon: "🎓",
    label: "Complete platform onboarding",
    sublabel: "Learn search, shortlists, campaigns, and inbox (~10 min)",
  },
  {
    id: 4,
    icon: "🔗",
    label: "Share your referral link",
    sublabel: "Earn free credits for every person you invite",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  const [active, setActive] = useState<number | null>(null);
  const [openGuide, setOpenGuide] = useState<string>("what");
  const [done, setDone] = useState<Set<number>>(new Set<number>());

  function toggle(id: number) {
    setActive((prev) => (prev === id ? null : id));
  }

  function markDone(id: number) {
    setDone((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  const allDone = done.has(2) && done.has(3) && done.has(4);
  const progress = Math.round(
    ([1, 2, 3, 4].filter((id) => done.has(id) || id === 1).length / 4) * 100
  );

  // Al completar los 4 pasos, persiste onboarded_at en el profile (una sola vez).
  // Usamos un ref como guard (no necesita re-render) para no llamar setState
  // dentro del effect.
  const persisted = useRef(false);
  useEffect(() => {
    if (allDone && !persisted.current) {
      persisted.current = true;
      completeOnboarding().then((res) => {
        if (!res.ok) persisted.current = false; // reintenta si falló
      });
    }
  }, [allDone]);

  return (
    <>
      <Topbar />
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "50px 26px 80px" }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: 42 }}>
          <div className="kicker" style={{ textAlign: "left", marginBottom: 10 }}>
            Getting started
          </div>
          <h1
            style={{
              fontSize: "clamp(28px,4vw,42px)",
              fontWeight: 900,
              letterSpacing: "-.03em",
              lineHeight: 1.1,
            }}
          >
            Welcome to Nova Recruiter Partners
          </h1>
          <p style={{ color: "var(--muted)", marginTop: 12, fontSize: 16, maxWidth: 520 }}>
            Complete these 4 steps to activate your partnership and start earning.
          </p>
          <div style={{ marginTop: 24 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: 9,
                fontSize: 13,
              }}
            >
              <span style={{ color: "var(--muted)" }}>
                {done.size} of 4 steps completed
              </span>
              <span style={{ color: "var(--teal-bright)", fontWeight: 700 }}>
                {progress}%
              </span>
            </div>
            <div className="tierbar" style={{ height: 8 }}>
              <i style={{ width: `${progress}%`, transition: "width .5s ease" }} />
            </div>
          </div>
        </div>

        {/* ── Checklist ── */}
        <div style={{ display: "grid", gap: 12 }}>
          {STEPS.map((step) => {
            const isActive = active === step.id;
            const isDone = done.has(step.id) || step.id === 1;

            return (
              <div
                key={step.id}
                className="card"
                style={{
                  opacity: step.locked ? 0.5 : 1,
                  border: isActive
                    ? "1px solid rgba(14,176,164,.6)"
                    : isDone && !step.locked
                    ? "1px solid rgba(63,208,138,.3)"
                    : undefined,
                  background: isActive ? "rgba(14,176,164,.05)" : undefined,
                  cursor: step.locked ? "default" : "pointer",
                  transition: "border .2s, background .2s",
                }}
              >
                {/* Step row */}
                <div
                  style={{ display: "flex", alignItems: "center", gap: 16 }}
                  onClick={() => !step.locked && toggle(step.id)}
                >
                  {/* Icon */}
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 13,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      fontSize: isDone && !step.locked ? 18 : 22,
                      background:
                        isDone && !step.locked
                          ? "rgba(63,208,138,.12)"
                          : "rgba(14,176,164,.10)",
                      border: `1px solid ${
                        isDone && !step.locked
                          ? "rgba(63,208,138,.4)"
                          : "rgba(14,176,164,.3)"
                      }`,
                      color:
                        isDone && !step.locked ? "var(--green)" : undefined,
                      fontWeight: isDone && !step.locked ? 800 : undefined,
                    }}
                  >
                    {isDone && !step.locked ? "✓" : step.icon}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        flexWrap: "wrap",
                      }}
                    >
                      {step.label}
                      {step.locked && (
                        <span className="tag grey" style={{ fontSize: 11 }}>
                          Handled separately
                        </span>
                      )}
                      {isDone && !step.locked && (
                        <span className="tag green" style={{ fontSize: 11 }}>
                          Done ✓
                        </span>
                      )}
                    </div>
                    <div
                      style={{ color: "var(--muted)", fontSize: 13, marginTop: 3 }}
                    >
                      {step.sublabel}
                    </div>
                  </div>

                  {!step.locked && (
                    <div
                      style={{
                        color: "var(--muted)",
                        fontSize: 18,
                        flexShrink: 0,
                        transform: isActive ? "rotate(180deg)" : "none",
                        transition: "transform .2s",
                      }}
                    >
                      ↓
                    </div>
                  )}
                </div>

                {/* ──── STEP 2: Sign up ──── */}
                {isActive && step.id === 2 && (
                  <div
                    style={{
                      marginTop: 20,
                      paddingTop: 20,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <p
                      style={{
                        color: "var(--muted)",
                        fontSize: 14,
                        marginBottom: 18,
                        lineHeight: 1.65,
                      }}
                    >
                      Create your Nova Recruiter account using the link below.
                      You&apos;ll need it to run searches, build shortlists, and
                      launch outreach campaigns.
                    </p>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <a
                        className="btn"
                        href={NR_LOGIN}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Nova Recruiter →
                      </a>
                      <button
                        className="btn ghost"
                        onClick={() => markDone(2)}
                      >
                        ✓ I&apos;ve signed up
                      </button>
                    </div>
                  </div>
                )}

                {/* ──── STEP 3: Onboarding guide ──── */}
                {isActive && step.id === 3 && (
                  <div
                    style={{
                      marginTop: 20,
                      paddingTop: 20,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <div className="note" style={{ marginBottom: 22 }}>
                      <span>💡</span>
                      <span>
                        Expand each section and follow the steps. Takes about 10
                        minutes. Every section has a{" "}
                        <strong style={{ color: "var(--txt)" }}>
                          Help Center
                        </strong>{" "}
                        link for deeper reading.
                      </span>
                    </div>

                    {/* Accordion */}
                    <div style={{ display: "grid", gap: 8 }}>
                      {GUIDE.map((sec) => {
                        const isOpen = openGuide === sec.id;
                        return (
                          <div
                            key={sec.id}
                            style={{
                              background: "var(--ink-2)",
                              border: `1px solid ${isOpen ? "rgba(14,176,164,.4)" : "var(--line)"}`,
                              borderRadius: 12,
                              overflow: "hidden",
                              transition: "border .2s",
                            }}
                          >
                            {/* Accordion header */}
                            <button
                              onClick={() =>
                                setOpenGuide(isOpen ? "" : sec.id)
                              }
                              style={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                gap: 12,
                                padding: "14px 18px",
                                fontWeight: 600,
                                fontSize: 14,
                                color: isOpen
                                  ? "var(--teal-bright)"
                                  : "var(--txt)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                textAlign: "left",
                              }}
                            >
                              <span style={{ fontSize: 18 }}>{sec.icon}</span>
                              <span style={{ flex: 1 }}>{sec.title}</span>
                              <span
                                style={{
                                  color: "var(--teal)",
                                  fontWeight: 800,
                                  fontSize: 18,
                                  width: 20,
                                  textAlign: "center",
                                }}
                              >
                                {isOpen ? "–" : "+"}
                              </span>
                            </button>

                            {/* Accordion body */}
                            {isOpen && (
                              <div style={{ padding: "0 18px 20px" }}>
                                <p
                                  style={{
                                    color: "var(--muted)",
                                    fontSize: 14,
                                    marginBottom: 14,
                                    lineHeight: 1.65,
                                  }}
                                >
                                  {sec.body}
                                </p>

                                {sec.bullets && (
                                  <ul
                                    style={{
                                      listStyle: "none",
                                      display: "grid",
                                      gap: 9,
                                      marginBottom: 14,
                                    }}
                                  >
                                    {sec.bullets.map((b, i) => (
                                      <li
                                        key={i}
                                        style={{
                                          display: "flex",
                                          gap: 10,
                                          color: "var(--muted)",
                                          fontSize: 14,
                                          lineHeight: 1.5,
                                        }}
                                      >
                                        <span
                                          style={{
                                            color: "var(--teal)",
                                            fontWeight: 800,
                                            flexShrink: 0,
                                            marginTop: 2,
                                          }}
                                        >
                                          ✓
                                        </span>
                                        <span>{b}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}

                                {sec.steps && (
                                  <div
                                    style={{
                                      display: "grid",
                                      gap: 11,
                                      marginBottom: 14,
                                    }}
                                  >
                                    {sec.steps.map((s, i) => (
                                      <div
                                        key={i}
                                        style={{
                                          display: "flex",
                                          gap: 12,
                                          alignItems: "flex-start",
                                          fontSize: 14,
                                        }}
                                      >
                                        <div
                                          style={{
                                            width: 26,
                                            height: 26,
                                            borderRadius: 8,
                                            flexShrink: 0,
                                            background:
                                              "rgba(14,176,164,.12)",
                                            border:
                                              "1px solid rgba(14,176,164,.3)",
                                            display: "grid",
                                            placeItems: "center",
                                            color: "var(--teal-bright)",
                                            fontWeight: 800,
                                            fontSize: 12,
                                          }}
                                        >
                                          {i + 1}
                                        </div>
                                        <p
                                          style={{
                                            color: "var(--muted)",
                                            lineHeight: 1.6,
                                            paddingTop: 2,
                                          }}
                                        >
                                          <strong
                                            style={{ color: "var(--txt)" }}
                                          >
                                            {s.label}
                                          </strong>{" "}
                                          — {s.desc}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {sec.note && (
                                  <div
                                    className="note"
                                    style={{ marginBottom: 14, fontSize: 13 }}
                                  >
                                    <span>💡</span>
                                    <span>{sec.note}</span>
                                  </div>
                                )}

                                <a
                                  href={sec.learnMore}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn ghost sm"
                                >
                                  More info in Help Center ↗
                                </a>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div
                      style={{
                        marginTop: 22,
                        display: "flex",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <button className="btn" onClick={() => markDone(3)}>
                        ✓ Guide completed
                      </button>
                      <a
                        href={HELP}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn ghost"
                      >
                        Full Help Center ↗
                      </a>
                    </div>
                  </div>
                )}

                {/* ──── STEP 4: Referral ──── */}
                {isActive && step.id === 4 && (
                  <div
                    style={{
                      marginTop: 20,
                      paddingTop: 20,
                      borderTop: "1px solid var(--line)",
                    }}
                  >
                    <p
                      style={{
                        color: "var(--muted)",
                        fontSize: 14,
                        marginBottom: 20,
                        lineHeight: 1.65,
                      }}
                    >
                      Once you&apos;re logged in to Nova Recruiter, you can find
                      and share your personal referral link in seconds:
                    </p>

                    <div style={{ display: "grid", gap: 14, marginBottom: 22 }}>
                      {REFERRAL_STEPS.map((s) => (
                        <div
                          key={s.n}
                          style={{
                            display: "flex",
                            gap: 14,
                            alignItems: "flex-start",
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 10,
                              flexShrink: 0,
                              background: "rgba(14,176,164,.12)",
                              border: "1px solid rgba(14,176,164,.3)",
                              display: "grid",
                              placeItems: "center",
                              color: "var(--teal-bright)",
                              fontWeight: 800,
                              fontSize: 14,
                            }}
                          >
                            {s.n}
                          </div>
                          <p
                            style={{
                              color: "var(--muted)",
                              fontSize: 14,
                              lineHeight: 1.65,
                              paddingTop: 5,
                            }}
                          >
                            {s.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="note" style={{ marginBottom: 22 }}>
                      <span>💡</span>
                      <span>
                        The{" "}
                        <strong style={{ color: "var(--txt)" }}>
                          Refer others
                        </strong>{" "}
                        button sits at the bottom of the left sidebar inside Nova
                        Recruiter. The pop-up shows your personal link and a
                        one-click copy button.
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                      <a
                        className="btn"
                        href={NR_LOGIN}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Nova Recruiter →
                      </a>
                      <button
                        className="btn ghost"
                        onClick={() => markDone(4)}
                      >
                        ✓ Link shared
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── All done ── */}
        {allDone && (
          <div className="cta-band" style={{ marginTop: 40 }}>
            <h2>You&apos;re all set! 🎉</h2>
            <p>
              Account active, platform mastered, referral link live. Head to
              your dashboard to track your earnings and referrals.
            </p>
            <Link className="btn" href="/dashboard">
              Go to your dashboard →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
