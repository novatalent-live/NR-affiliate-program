// Seed/mock data ported from the prototype. In the next phase these arrays are
// replaced by Supabase queries — keep the shapes stable so components don't change.

export type Referral = {
  name: string;
  contact: string;
  stage: "Converted" | "Qualified lead" | "Demo booked" | "Lead" | "Churned";
  mrr: number;
  since: string;
};

export type Affiliate = {
  name: string;
  company: string;
  tier: "Gold" | "Silver" | "Bronze";
  accounts: number;
  revenue: number;
  lastActive: number;
  health: "Healthy" | "Cooling" | "At risk";
  me?: boolean;
};

export type Application = {
  name: string;
  email: string;
  company: string;
  role: string;
  reach: string;
  linkedin: string;
  pitch: string;
  bg: string;
  applied: string;
  status: "pending" | "approved" | "rejected";
};

export type ChurnAlert = {
  name: string;
  risk: "high" | "med";
  reason: string;
  action: string;
};

export const myReferrals: Referral[] = [
  { name: "Northwind Recruiting", contact: "ops@northwind.com", stage: "Converted", mrr: 299, since: "Apr 2" },
  { name: "TalentoHR", contact: "maria@talentohr.es", stage: "Converted", mrr: 499, since: "Apr 9" },
  { name: "Apex Search Group", contact: "hello@apexsearch.io", stage: "Converted", mrr: 299, since: "Apr 18" },
  { name: "Berlin Tech Talent", contact: "jonas@btt.de", stage: "Converted", mrr: 199, since: "May 3" },
  { name: "Cumbre Talent", contact: "ana@cumbre.co", stage: "Qualified lead", mrr: 0, since: "May 21" },
  { name: "HireLoop", contact: "sam@hireloop.com", stage: "Demo booked", mrr: 0, since: "Jun 4" },
  { name: "Vela Partners", contact: "lucia@vela.vc", stage: "Converted", mrr: 499, since: "May 12" },
  { name: "GrowthRecruit", contact: "tom@growthrecruit.io", stage: "Churned", mrr: 0, since: "Feb 28" },
];

export const affiliates: Affiliate[] = [
  { name: "Sofia Alvarez", company: "Alvarez Talent", tier: "Gold", accounts: 19, revenue: 64200, lastActive: 1, health: "Healthy" },
  { name: "Marco Bianchi", company: "Bianchi Talent Partners", tier: "Silver", accounts: 12, revenue: 38900, lastActive: 1, health: "Healthy", me: true },
  { name: "James Okoro", company: "Okoro Search", tier: "Silver", accounts: 9, revenue: 27300, lastActive: 2, health: "Healthy" },
  { name: "Lena Fischer", company: "Fischer Recruiting", tier: "Silver", accounts: 7, revenue: 21100, lastActive: 11, health: "Cooling" },
  { name: "Diego Marchetti", company: "DM Headhunting", tier: "Bronze", accounts: 4, revenue: 11800, lastActive: 3, health: "Healthy" },
  { name: "Priya Nair", company: "Nair Talent Co", tier: "Bronze", accounts: 3, revenue: 9400, lastActive: 24, health: "At risk" },
  { name: "Tomas Novak", company: "Novak & Co", tier: "Bronze", accounts: 2, revenue: 6200, lastActive: 38, health: "At risk" },
  { name: "Hannah Berg", company: "Berg Recruiting", tier: "Bronze", accounts: 1, revenue: 2900, lastActive: 6, health: "Cooling" },
  { name: "Rui Costa", company: "Costa Talent", tier: "Bronze", accounts: 0, revenue: 0, lastActive: 45, health: "At risk" },
];

export const applications: Application[] = [
  { name: "Elena Rossi", email: "elena@rossitalent.it", company: "Rossi Talent", role: "Agency owner / founder", reach: "More than 250", linkedin: "linkedin.com/in/elenarossi", pitch: "LinkedIn audience of 18k recruiters + monthly newsletter.", bg: "12 years running a boutique tech-recruiting agency in Milan. Built an 18k-strong recruiter following on LinkedIn. I already recommend sourcing tools to my network and want a partner I trust.", applied: "2 days ago", status: "pending" },
  { name: "David Kim", email: "david@kimsearch.com", company: "Kim Search", role: "Freelance headhunter", reach: "Between 50 and 100", linkedin: "linkedin.com/in/davidkim", pitch: "Direct outreach to my agency client base in fintech.", bg: "Freelance headhunter focused on fintech and payments. Close relationships with 60+ in-house recruiters who would benefit from faster sourcing.", applied: "3 days ago", status: "pending" },
  { name: "Amara Diallo", email: "amara@diallotalent.com", company: "Diallo Talent", role: "Talent consultant", reach: "More than 250", linkedin: "linkedin.com/in/amaradiallo", pitch: "Run a 4k-member recruiter community + speak at TA events.", bg: "Talent consultant and community builder. I host a 4k-member recruiter community and speak at TA events across Europe, ideal channels to introduce Nova Recruiter.", applied: "5 days ago", status: "pending" },
];

export const churnAlerts: ChurnAlert[] = [
  { name: "Tomas Novak", risk: "high", reason: "No referral in 38 days and 1 of 2 accounts churned. Revenue velocity down 70%.", action: "Send re-engagement email + offer a €200 reactivation bonus" },
  { name: "Rui Costa", risk: "high", reason: "Signed 45 days ago, never generated a first referral. Activation stalled.", action: "Book onboarding call to walk through the referral link" },
  { name: "Priya Nair", risk: "high", reason: "24 days quiet after a strong start. 1 account showing payment risk.", action: "Personal check-in from program manager" },
  { name: "Lena Fischer", risk: "med", reason: "Referral pace slowing: 11 days since last activity, down from weekly.", action: "Share new co-marketing assets to spark activity" },
  { name: "Hannah Berg", risk: "med", reason: "Only 1 active account 6 weeks post-signup. At risk of never reaching Silver.", action: "Send tier-progress nudge with Bronze to Silver incentive" },
];

export const monthly = [
  { m: "Jan", v: 8200 }, { m: "Feb", v: 11400 }, { m: "Mar", v: 15900 },
  { m: "Apr", v: 22100 }, { m: "May", v: 31800 }, { m: "Jun", v: 38900 },
];

export const myMonthly = [
  { m: "Jan", v: 640 }, { m: "Feb", v: 980 }, { m: "Mar", v: 1420 },
  { m: "Apr", v: 1780 }, { m: "May", v: 2090 }, { m: "Jun", v: 2240 },
];

export const badges = [
  { ic: "🚀", n: "First Referral", earned: true },
  { ic: "⭐", n: "Silver Tier", earned: true },
  { ic: "🔥", n: "5 Conversions", earned: true },
  { ic: "💎", n: "€25k Generated", earned: true },
  { ic: "👑", n: "Gold Tier", earned: false },
  { ic: "🏆", n: "Top 3 Quarter", earned: false },
];
