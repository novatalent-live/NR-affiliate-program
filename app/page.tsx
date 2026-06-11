import Link from "next/link";
import Topbar from "@/components/Topbar";

export default function LandingPage() {
  return (
    <>
      <Topbar landing />
      <section className="screen active">
        <div className="hero">
          <div className="pill">
            <span className="dot" /> Recruiter affiliate program · Now in early access
          </div>
          <h1 className="title">
            Turn the recruiters you know
            <br />
            into <span className="grad">recurring revenue.</span>
          </h1>
          <p className="lead">
            Nova Recruiter Partners pays you for every recruiter or hiring team you bring to the
            world&apos;s most advanced agentic sourcing platform. You already know the right people.
            Now get paid when they join.
          </p>
          <div className="hero-cta">
            <Link className="btn" href="/apply">
              Apply to the program →
            </Link>
            <a className="btn ghost" href="#how">
              See how it works
            </a>
          </div>
          <div className="hero-stats">
            <div>
              <div className="n">20%</div>
              <div className="l">Recurring commission</div>
            </div>
            <div>
              <div className="n">€75</div>
              <div className="l">Per qualified lead</div>
            </div>
            <div>
              <div className="n">12 mo</div>
              <div className="l">Cookie + attribution</div>
            </div>
            <div>
              <div className="n">800M+</div>
              <div className="l">Profiles they unlock</div>
            </div>
          </div>
        </div>

        <div className="section wrap" id="how">
          <div className="kicker">How it works</div>
          <h2>Four steps to your first payout</h2>
          <div className="steps">
            <div className="step">
              <div className="num">1</div>
              <h3>Apply</h3>
              <p>
                Tell us who you are and the network you reach. We review every application to keep
                the program merit-based.
              </p>
            </div>
            <div className="step">
              <div className="num">2</div>
              <h3>Sign &amp; activate</h3>
              <p>
                Get approved, fill in your details, and your partner agreement is generated and
                filed automatically.
              </p>
            </div>
            <div className="step">
              <div className="num">3</div>
              <h3>Refer</h3>
              <p>
                Share your unique link with recruiters, agencies, and hiring teams. We track every
                signup back to you.
              </p>
            </div>
            <div className="step">
              <div className="num">4</div>
              <h3>Earn</h3>
              <p>
                Get paid for qualified leads and a recurring share of every account that converts.
                Track it all in real time.
              </p>
            </div>
          </div>
        </div>

        <div className="section wrap" id="earn">
          <div className="kicker">The incentives</div>
          <h2>Get paid at every stage</h2>
          <p className="desc">No vanity points. Real money on real outcomes, paid monthly.</p>
          <div className="incentive-grid">
            <div className="icard">
              <div className="ic">🎯</div>
              <h3>€75 per qualified lead</h3>
              <p>
                Every referred recruiter who books a Nova Recruiter demo and fits our profile earns
                you a flat bounty, whether or not they buy.
              </p>
            </div>
            <div className="icard">
              <div className="ic">💸</div>
              <h3>20% recurring revenue</h3>
              <p>
                When your lead becomes a paying customer, you earn 20% of their subscription, every
                month they stay. Real recurring income.
              </p>
            </div>
            <div className="icard">
              <div className="ic">🚀</div>
              <h3>Tier bonuses</h3>
              <p>
                Hit referral milestones to unlock higher commission rates, quarterly bonuses, and
                Nova 111 partner recognition.
              </p>
            </div>
          </div>
        </div>

        <div className="section wrap" id="tiers">
          <div className="kicker">Partner tiers</div>
          <h2>The more you refer, the more you earn</h2>
          <div className="tiers">
            <div className="tier">
              <div className="tname">Bronze</div>
              <div className="price">
                15%<small> /mo</small>
              </div>
              <ul>
                <li>1 to 4 active accounts</li>
                <li>€75 per qualified lead</li>
                <li>Real-time dashboard</li>
                <li>Monthly payouts</li>
              </ul>
            </div>
            <div className="tier feature">
              <div className="badge">Most partners</div>
              <div className="tname">Silver</div>
              <div className="price">
                20%<small> /mo</small>
              </div>
              <ul>
                <li>5 to 14 active accounts</li>
                <li>€100 per qualified lead</li>
                <li>Quarterly performance bonus</li>
                <li>Priority partner support</li>
              </ul>
            </div>
            <div className="tier">
              <div className="tname">Gold</div>
              <div className="price">
                25%<small> /mo</small>
              </div>
              <ul>
                <li>15+ active accounts</li>
                <li>€150 per qualified lead</li>
                <li>Co-marketing &amp; events</li>
                <li>Nova 111 partner spotlight</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="section wrap" id="faq">
          <div className="kicker">Questions</div>
          <h2>Good to know</h2>
          <div className="faq">
            <details className="q">
              <summary>Who can join the program?</summary>
              <p>
                Recruiters, agency owners, talent consultants, and well-connected operators in the
                hiring space. We review applications to keep quality high, the same merit-based bar
                Nova is built on.
              </p>
            </details>
            <details className="q">
              <summary>How and when do I get paid?</summary>
              <p>
                Payouts run monthly. Lead bounties are paid once a referral is qualified. Recurring
                commission is paid for every month your referred account stays subscribed.
              </p>
            </details>
            <details className="q">
              <summary>How is a referral tracked?</summary>
              <p>
                You get a unique link. Anyone who signs up through it is attributed to you for 12
                months, and you can also log leads manually from your dashboard.
              </p>
            </details>
            <details className="q">
              <summary>What counts as a qualified lead?</summary>
              <p>
                A referred recruiter or hiring team that books and attends a Nova Recruiter demo and
                matches our customer profile.
              </p>
            </details>
          </div>
        </div>

        <div className="cta-band">
          <h2>You know who&apos;s hiring. Let&apos;s reward you for it.</h2>
          <p>Applications are reviewed within 2 to 6 days. Top talent moves fast, so should you.</p>
          <Link className="btn" href="/apply">
            Apply to be a partner →
          </Link>
        </div>

        <div className="foot">
          Nova Recruiter Partners · A merit-based affiliate program by Nova · Demo build for internal
          hackathon · © 2026 NGlobal Holding AB
        </div>
      </section>
    </>
  );
}
