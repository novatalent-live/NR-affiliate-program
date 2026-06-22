"use client";

import { useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { submitApplication } from "./actions";

export default function ApplyPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Agency owner / founder");
  const [reach, setReach] = useState("Less than 10");
  const [linkedin, setLinkedin] = useState("");
  const [pitch, setPitch] = useState("");
  const [background, setBackground] = useState("");
  const [showError, setShowError] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim() || !linkedin.trim() || !background.trim()) {
      setShowError(true);
      return;
    }
    setShowError(false);
    setServerError("");
    setLoading(true);

    const res = await submitApplication({
      name,
      email,
      company,
      role,
      reach,
      linkedin,
      pitch,
      bg: background,
    });

    setLoading(false);
    if (!res.ok) {
      setServerError(
        res.error === "missing_required"
          ? "Please complete the required fields marked with *"
          : "Something went wrong. Please try again.",
      );
      return;
    }
    setSubmitted(true);
  }

  return (
    <>
      <Topbar />
      <section className="screen active">
        <div className="auth-wrap">
          {submitted ? (
            <div className="auth-card" style={{ maxWidth: 560 }}>
              <h2>Application received ✓</h2>
              <p className="sub">
                Thanks{name ? `, ${name.split(" ")[0]}` : ""}. Our team reviews every application
                within 2 to 6 days. We&apos;ll email you at <b>{email || "your email"}</b>.
              </p>
              <Link className="btn block" href="/login">
                Go to partner login
              </Link>
              <div className="demo-accts">
                <Link href="/">← Back to home</Link>
              </div>
            </div>
          ) : (
            <div className="auth-card" style={{ maxWidth: 560 }}>
              <Link className="btn ghost sm" style={{ marginBottom: 18 }} href="/">
                ← Back to home
              </Link>
              <h2>Apply to Nova Recruiter Partners</h2>
              <p className="sub">
                A few details so our team can review you. Takes 3 minutes. Fields marked{" "}
                <span className="req">*</span> are required.
              </p>
              <div className="split-2">
                <div className="field">
                  <label>Full name</label>
                  <input
                    placeholder="Jane Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>
                    Email <span className="req">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="jane@agency.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ borderColor: showError && !email.trim() ? "var(--red)" : undefined }}
                  />
                </div>
              </div>
              <div className="split-2">
                <div className="field">
                  <label>Company / agency</label>
                  <input
                    placeholder="Acme Talent"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Role</label>
                  <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option>Agency owner / founder</option>
                    <option>In-house recruiter</option>
                    <option>Freelance headhunter</option>
                    <option>Talent consultant</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="split-2">
                <div className="field">
                  <label>
                    LinkedIn URL <span className="req">*</span>
                  </label>
                  <input
                    placeholder="linkedin.com/in/…"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    style={{ borderColor: showError && !linkedin.trim() ? "var(--red)" : undefined }}
                  />
                </div>
                <div className="field">
                  <label>Recruiters in your network</label>
                  <select value={reach} onChange={(e) => setReach(e.target.value)}>
                    <option>Less than 10</option>
                    <option>Between 10 and 50</option>
                    <option>Between 50 and 100</option>
                    <option>More than 250</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>How will you promote Nova Recruiter?</label>
                <textarea
                  placeholder="Newsletter, LinkedIn audience, agency client base, community…"
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                />
              </div>
              <div className="field">
                <label>
                  Your background and why you&apos;re the right partner{" "}
                  <span className="req">*</span>
                </label>
                <textarea
                  placeholder="A short summary of your experience in recruiting and why you'd be a strong Nova Recruiter partner…"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  style={{ borderColor: showError && !background.trim() ? "var(--red)" : undefined }}
                />
              </div>
              {(showError || serverError) && (
                <div className="tag red" style={{ marginBottom: 14 }}>
                  {serverError || "Please complete the required fields marked with *"}
                </div>
              )}
              <button className="btn block" onClick={submit} disabled={loading}>
                {loading ? "Submitting…" : "Submit application →"}
              </button>
              <div className="demo-accts">
                Already applied? <Link href="/login">Log in</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
