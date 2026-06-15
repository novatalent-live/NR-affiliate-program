import Link from "next/link";
import Topbar from "@/components/Topbar";
import Calculator from "@/components/Calculator";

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
            into <span className="grad">real revenue.</span>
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
              <div className="n">€30–75</div>
              <div className="l">Per Starter or Growth client</div>
            </div>
            <div>
              <div className="n">20%</div>
              <div className="l">On Enterprise (first 6 months)</div>
            </div>
            <div>
              <div className="n">30% off</div>
              <div className="l">Perk for your referrals</div>
            </div>
            <div>
              <div className="n">800M+</div>
              <div className="l">Profiles Nova unlocks</div>
            </div>
          </div>
        </div>

        <div className="section wrap" id="about">
          <div className="kicker">The product you&apos;ll recommend</div>
          <h2>What is Nova Recruiter?</h2>
          <p className="desc">
            Nova Recruiter is an AI sourcing platform that finds, ranks, and contacts top talent
            across 800M+ public profiles, so hiring teams book the right candidates in a fraction of
            the time. Easy to recommend, because it sells itself.
          </p>
          <div className="feat3">
            <div className="step">
              <div className="num">🔍</div>
              <h3>Search</h3>
              <p>Find candidates in plain language across 800M+ profiles, ranked by merit, not keywords.</p>
            </div>
            <div className="step">
              <div className="num">✉️</div>
              <h3>Outreach</h3>
              <p>2.5x more replies with multichannel campaigns across LinkedIn, email and Nova, on autopilot.</p>
            </div>
            <div className="step">
              <div className="num">🤖</div>
              <h3>AI Agents</h3>
              <p>Screening, outreach and replies run themselves, turning days of work into minutes.</p>
            </div>
          </div>
          <div className="video-wrap">
            <iframe
              src="https://www.youtube.com/embed/MlaUjkKVVPg"
              title="Nova Recruiter"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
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
                Get a one-time commission for every client that converts: €30 on Starter, €75 on
                Growth, 20% of the first 6 months on Enterprise. Track it all in real time.
              </p>
            </div>
          </div>
        </div>

        <div className="section wrap" id="earn">
          <div className="kicker">The incentives</div>
          <h2>Your referrals win. You win.</h2>
          <p className="desc">No vanity points. Real money for every client you bring, paid monthly.</p>
          <div className="incentive-grid">
            <div className="icard">
              <div className="ic">🎁</div>
              <h3>30% off for your referrals</h3>
              <p>
                Every client you refer gets 30% off their first 3 months on Starter or Growth. A real
                reason for them to say yes.
              </p>
            </div>
            <div className="icard">
              <div className="ic">💸</div>
              <h3>€30 Starter · €75 Growth</h3>
              <p>
                Earn a flat one-off for every client that converts: €30 on Starter, €75 on Growth.
                The faster you refer, the faster you earn.
              </p>
            </div>
            <div className="icard">
              <div className="ic">🏢</div>
              <h3>20% of Enterprise deals</h3>
              <p>
                Refer a company that closes an annual Enterprise contract and earn 20% of their
                first 6 months. Big networks, big payouts.
              </p>
            </div>
          </div>
        </div>

        <div className="section wrap" id="calc">
          <div className="kicker">Earnings calculator</div>
          <h2>See what you could earn</h2>
          <p className="desc">
            Pick a plan, set how many clients you&apos;d refer, and watch your payout add up.
          </p>
          <Calculator />
        </div>

        <div className="section wrap" id="proof">
          <div className="kicker">Why it sells itself</div>
          <h2>Recruiters already love Nova</h2>
          <div className="proof-stats">
            <div>
              <div className="n">800M+</div>
              <div className="l">Profiles</div>
            </div>
            <div>
              <div className="n">200+</div>
              <div className="l">Companies hiring with Nova</div>
            </div>
            <div>
              <div className="n">2.5x</div>
              <div className="l">More replies</div>
            </div>
            <div>
              <div className="n">+20h</div>
              <div className="l">Saved per vacancy</div>
            </div>
          </div>
          <div className="logos">
            <span>BCG</span>
            <span>Fever</span>
            <span>LG</span>
            <span>L&apos;Oréal</span>
            <span>Leroy Merlin</span>
            <span>Indra</span>
            <span>El Corte Inglés</span>
            <span>Scalapay</span>
          </div>
          <div className="quotes">
            <div className="quote">
              <p>&quot;It&apos;s 10x or 100x better than LinkedIn Recruiter in both speed and quality.&quot;</p>
              <div className="qby">Jaime Medina · Co-founder, TSCFO</div>
            </div>
            <div className="quote">
              <p>
                &quot;We saved over 20 hours of work compared to LinkedIn Recruiter Lite and got better
                candidates.&quot;
              </p>
              <div className="qby">Ignacio Zaera · Co-founder, Simpling</div>
            </div>
            <div className="quote">
              <p>&quot;Every step is clear, nothing slips, and we&apos;ve cut our time-to-hire in half.&quot;</p>
              <div className="qby">Alessandra Cestaro · Founder &amp; CEO, Holifya</div>
            </div>
          </div>
        </div>

        <div className="section wrap" id="faq">
          <div className="kicker">Questions</div>
          <h2>Good to know</h2>
          <div className="faq">
            <details className="q">
              <summary>Is it free to join?</summary>
              <p>
                Yes. Joining Nova Recruiter Partners is completely free, with no cost and no
                commitment. You only ever earn.
              </p>
            </details>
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
                Payouts run monthly. You earn a one-time commission for each referred client that
                converts: a flat €30 on Starter, €75 on Growth, and 20% of the first 6 months on
                Enterprise.
              </p>
            </details>
            <details className="q">
              <summary>What&apos;s the deal for the clients I refer?</summary>
              <p>
                Every client you refer gets 30% off their first 3 months on Starter or Growth. It&apos;s
                a real incentive that makes your referral easy to say yes to.
              </p>
            </details>
            <details className="q">
              <summary>How is a referral tracked?</summary>
              <p>
                You get a unique link. Anyone who signs up through it is attributed to you, and you
                can also log referrals manually from your dashboard.
              </p>
            </details>
          </div>
        </div>

        <div className="cta-band">
          <h2>You know who&apos;s hiring. Let&apos;s reward you for it.</h2>
          <p>Free to join, no cost, no commitment. We review fast and get back to you quickly.</p>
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
