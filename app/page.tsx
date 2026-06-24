"use client";

/* eslint-disable @next/next/no-img-element */
// Réplica fiel de la landing de producción (recruiting.novatalent.com/affiliate-program).
// Único añadido frente a producción: el botón "Partner login" en el nav -> /login,
// conservando toda la lógica de autenticación detrás de esa ruta.

import { useState } from "react";
import Link from "next/link";
import styles from "./marketing.module.css";
import { marketingLogos, novaLogoSvg } from "@/lib/marketingLogos";

const fmt = (n: number) => "€" + Math.round(n).toLocaleString("en-US");

export default function LandingPage() {
  const [starter, setStarter] = useState(5);
  const [growth, setGrowth] = useState(3);
  const [ent, setEnt] = useState(1);
  const [size, setSize] = useState(12000);

  const sE = starter * 30;
  const gE = growth * 100;
  const eE = ent * size * 0.2;
  const total = sE + gE + eE;

  return (
    <div className={styles.page}>
      <nav>
        <Link
          className={styles.logo}
          href="/"
          aria-label="Nova Recruiter"
          dangerouslySetInnerHTML={{ __html: novaLogoSvg }}
        />
        <Link className={styles.btn} href="/login">
          Partner login
        </Link>
      </nav>

      <header className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <div className={styles.kicker}>Nova Recruiter Affiliate Program</div>
            <h1>
              <span>Refer Nova Recruiter.</span>
              <span>Get paid. Use it free.</span>
            </h1>
            <p>
              You already know recruiters and companies who hire. Refer them to Nova Recruiter, earn
              for every one that becomes a paying client, and use the platform free for your own
              work. We work with a select group of recruiters, the people we trust to represent Nova.
            </p>
            <div className={styles.heroCta}>
              <a className={styles.btn} href="#rewards">
                See how it works ↓
              </a>
            </div>
          </div>

          <div className={styles.calc} id="calculator">
            <div className={styles.calcH}>Your monthly earnings</div>
            <div className={styles.rval}>{fmt(total)}</div>
            <div className={styles.rsub}>
              {fmt(sE)} Starter · {fmt(gE)} Growth · {fmt(eE)} Enterprise
            </div>

            <label>
              Starter clients / month: <span className={styles.v}>{starter}</span>
            </label>
            <input
              type="range"
              min={0}
              max={20}
              value={starter}
              onChange={(e) => setStarter(+e.target.value)}
            />

            <label>
              Growth clients / month: <span className={styles.v}>{growth}</span>
            </label>
            <input
              type="range"
              min={0}
              max={20}
              value={growth}
              onChange={(e) => setGrowth(+e.target.value)}
            />

            <label>
              Enterprise deals / month: <span className={styles.v}>{ent}</span>
            </label>
            <input
              type="range"
              min={0}
              max={5}
              value={ent}
              onChange={(e) => setEnt(+e.target.value)}
            />

            <label>
              Avg Enterprise deal (annual): <span className={styles.v}>{fmt(size)}</span>
            </label>
            <input
              type="range"
              min={5000}
              max={50000}
              step={1000}
              value={size}
              onChange={(e) => setSize(+e.target.value)}
            />
          </div>
        </div>
      </header>

      <section className={styles.wrap} id="rewards">
        <div className={styles.kicker}>The affiliate program</div>
        <h2>What you earn</h2>
        <p className={styles.lead}>
          The Nova Recruiter Affiliate Program is simple: refer companies that hire to the platform,
          and earn a <strong>one-off payment for every one that becomes a paying client</strong>. No
          cost, no fixed hours, and you use Nova Recruiter <strong>free</strong> for your own
          sourcing. Your referrals get <strong>30% off their first 3 months</strong>, and you&apos;re
          paid the second week of each month for whatever converted the month before.
        </p>
        <div className={styles.rewards}>
          <div className={styles.rewardrow}>
            <div>
              <div className={styles.t}>Starter client</div>
              <div className={styles.s}>They become a paying Starter client using your code</div>
            </div>
            <div className={styles.v}>€30</div>
          </div>
          <div className={styles.rewardrow}>
            <div>
              <div className={styles.t}>Growth client</div>
              <div className={styles.s}>They become a paying Growth client using your code</div>
            </div>
            <div className={styles.v}>€100</div>
          </div>
          <div className={styles.rewardrow}>
            <div>
              <div className={styles.t}>Enterprise deal</div>
              <div className={styles.s}>You bring them in and support the close, with Nova&apos;s team</div>
            </div>
            <div className={styles.v}>20% of annual</div>
          </div>
          <div className={styles.rewardrow}>
            <div>
              <div className={styles.t}>Free Starter plan for you</div>
              <div className={styles.s}>Yours while you bring ≥1 paying client a month</div>
            </div>
            <div className={styles.v}>Free</div>
          </div>
        </div>
      </section>

      <section className={styles.wrap} id="how">
        <div className={styles.kicker}>Step by step</div>
        <h2>From &quot;yes&quot; to your first payout</h2>
        <div className={styles.timeline}>
          <div className={styles.tstep}>
            <div className={styles.num}>1</div>
            <div className={styles.body}>
              <h3>Apply &amp; chat</h3>
              <p>Apply, and we&apos;ll walk you through the program on a quick call.</p>
            </div>
          </div>
          <div className={styles.tstep}>
            <div className={styles.num}>2</div>
            <div className={styles.body}>
              <h3>Sign &amp; set up</h3>
              <p>Sign your affiliate agreement and we create your free Nova Recruiter account.</p>
            </div>
          </div>
          <div className={styles.tstep}>
            <div className={styles.num}>3</div>
            <div className={styles.body}>
              <h3>Get trained</h3>
              <p>A short walkthrough so you know the product inside out before you pitch it.</p>
            </div>
          </div>
          <div className={styles.tstep}>
            <div className={styles.num}>4</div>
            <div className={styles.body}>
              <h3>Get your code</h3>
              <p>
                Your personal promo code gives referrals 30% off 3 months and tracks every paying
                client to you.
              </p>
            </div>
          </div>
          <div className={styles.tstep}>
            <div className={styles.num}>5</div>
            <div className={styles.body}>
              <h3>Refer</h3>
              <p>Share it with recruiters, founders and hiring teams in your network.</p>
            </div>
          </div>
          <div className={styles.tstep}>
            <div className={styles.num}>6</div>
            <div className={styles.body}>
              <h3>Get paid</h3>
              <p>The second week of every month, for every client that converted the month before.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.wrap} id="what">
        <div className={styles.kicker}>The product you&apos;ll recommend</div>
        <h2>What is Nova Recruiter?</h2>
        <p className={styles.lead}>
          An AI sourcing platform that cuts recruiting from 20 hours per role to 20 minutes. It
          searches 800M+ profiles, ranks candidates by merit instead of keywords, and runs
          multichannel outreach with up to 2.5x the reply rate. Trusted by 300+ companies including
          L&apos;Oréal, Fever and Indra.
        </p>
        <div className={styles.grid3}>
          <div className={styles.card}>
            <div className={styles.ic}>🔍</div>
            <h3>Search</h3>
            <p>Find candidates in plain language across 800M+ profiles, ranked by merit, not keywords.</p>
          </div>
          <div className={styles.card}>
            <div className={styles.ic}>✉️</div>
            <h3>Outreach</h3>
            <p>2.5x more replies with multichannel campaigns across LinkedIn, email and Nova, on autopilot.</p>
          </div>
          <div className={styles.card}>
            <div className={styles.ic}>🤖</div>
            <h3>AI Agents</h3>
            <p>Screening, outreach and replies run themselves, turning days of work into minutes.</p>
          </div>
        </div>
      </section>

      <section className={styles.wrap} id="proof">
        <div className={styles.kicker}>Why they&apos;ll say yes</div>
        <h2>A product that sells itself</h2>
        <div className={styles.proofStats}>
          <div>
            <div className={styles.n}>800M+</div>
            <div className={styles.l}>profiles searched</div>
          </div>
          <div>
            <div className={styles.n}>300+</div>
            <div className={styles.l}>companies hiring with Nova</div>
          </div>
          <div>
            <div className={styles.n}>2.5x</div>
            <div className={styles.l}>more replies</div>
          </div>
          <div>
            <div className={styles.n}>+20h</div>
            <div className={styles.l}>saved per role</div>
          </div>
        </div>
        <div className={styles.quotes}>
          <div className={styles.quote}>
            <p>&quot;It&apos;s 10x or 100x better than LinkedIn Recruiter in both speed and quality.&quot;</p>
            <div className={styles.who}>Jaime Medina · TSCFO</div>
          </div>
          <div className={styles.quote}>
            <p>&quot;We saved over 20 hours of work compared to LinkedIn Recruiter Lite.&quot;</p>
            <div className={styles.who}>Ignacio Zaera · Simpling</div>
          </div>
          <div className={styles.quote}>
            <p>&quot;Every step is clear, nothing slips, and we&apos;ve cut our time-to-hire in half.&quot;</p>
            <div className={styles.who}>Alessandra Cestaro · Holifya</div>
          </div>
        </div>
        <div className={styles.logos}>
          {marketingLogos.map((l) => (
            <img
              key={l.alt}
              className={l.icon ? styles.logoIcon : undefined}
              src={l.src}
              alt={l.alt}
            />
          ))}
        </div>
      </section>

      <section className={styles.wrap} id="faq">
        <div className={styles.kicker}>FAQ</div>
        <h2>Frequently asked questions</h2>
        <div className={styles.faq}>
          <details className={styles.q}>
            <summary>Do I get paid per sign-up?</summary>
            <p>
              No, only when your referral makes a real payment. Then it&apos;s €30 (Starter) or €100
              (Growth), or 20% of the annual contract for an Enterprise deal.
            </p>
          </details>
          <details className={styles.q}>
            <summary>When and how do I get paid?</summary>
            <p>The second week of each month, for everything that converted the month before.</p>
          </details>
          <details className={styles.q}>
            <summary>Is there any cost?</summary>
            <p>
              None. You even get a free Starter account, yours as long as you bring at least one
              paying client a month.
            </p>
          </details>
          <details className={styles.q}>
            <summary>What&apos;s an Enterprise deal?</summary>
            <p>
              A larger custom contract. You bring the company in and stay involved through the close,
              with Nova&apos;s team backing you on demos and expertise, and you earn 20% of the annual
              contract when it&apos;s signed.
            </p>
          </details>
          <details className={styles.q}>
            <summary>Do I have to use Nova Recruiter myself?</summary>
            <p>You get it free, and you&apos;ll pitch it far better once you&apos;ve used it on your own roles.</p>
          </details>
          <details className={styles.q}>
            <summary>How is a referral tracked?</summary>
            <p>Your personal promo code. Anyone who signs up with it is credited to you.</p>
          </details>
          <details className={styles.q}>
            <summary>Can anyone become an affiliate?</summary>
            <p>
              It&apos;s selective. We partner with recruiters who have an active network and would
              represent Nova well. Applying is the first step, and the call is where we both see if
              it&apos;s a fit.
            </p>
          </details>
          <details className={styles.q}>
            <summary>Do I have to work only with Nova?</summary>
            <p>Not at all. Do it alongside your job or agency, and refer companies anywhere, it&apos;s global.</p>
          </details>
        </div>
      </section>

      <section className={styles.wrap} id="apply">
        <div className={styles.final}>
          <div className={styles.kicker}>What&apos;s next</div>
          <h2>Turn your network into income</h2>
          <p>
            Thanks for applying. Your Nova contact will walk you through the program on a short call,
            and together we&apos;ll see if it&apos;s a fit for both sides. If it is, we set up your
            free account and hand you your code.
          </p>
          <p className={styles.contact}>
            Questions before then? Email <strong>angie.sanchez@novatalent.com</strong>
          </p>
        </div>
      </section>

      <footer>
        <div className={styles.wrap}>© 2026 Nova · Nova Recruiter Affiliate Program</div>
      </footer>
    </div>
  );
}
