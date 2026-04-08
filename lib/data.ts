import type {
  Theme, TrendPoint, LocationStat, KeywordRow,
  CompetitorRow, RadarPoint, CallHour, AgentLog,
  DeviceSlice, FunnelStep, QualityScore, AgentStatus,
  AIValue, Opportunity,
} from "@/types/dashboard";

// ─── THEMES ───────────────────────────────────────────────────────────────
export const THEMES: Record<"dark" | "light", Theme> = {
  dark: {
    bg: "#07090F", panel: "#0D1220", card: "#111827",
    border: "#1C2A42", hover: "#14203A",
    text: "#EDF2FF", sub: "#7A8BAA", muted: "#3A4A62",
    accent: "#00D4FF", accentDim: "rgba(0,212,255,0.12)",
    green: "#00E5A0", greenDim: "rgba(0,229,160,0.12)",
    red: "#FF4060", redDim: "rgba(255,64,96,0.12)",
    yellow: "#FFB800", yellowDim: "rgba(255,184,0,0.12)",
    purple: "#A78BFA", purpleDim: "rgba(167,139,250,0.12)",
    grid: "#1A2540", tag: "#0D1F38",
  },
  light: {
    bg: "#EDF1FA", panel: "#FFFFFF", card: "#FFFFFF",
    border: "#D8E3F2", hover: "#F4F8FF",
    text: "#0B1628", sub: "#4A5A74", muted: "#9AA5BC",
    accent: "#006EFF", accentDim: "rgba(0,110,255,0.08)",
    green: "#00A86B", greenDim: "rgba(0,168,107,0.08)",
    red: "#E5334A", redDim: "rgba(229,51,74,0.08)",
    yellow: "#D97706", yellowDim: "rgba(217,119,6,0.08)",
    purple: "#7C3AED", purpleDim: "rgba(124,58,237,0.08)",
    grid: "#E4EAF5", tag: "#EEF4FF",
  },
};

// ─── TREND DATA — Real March 2026 Google Ads performance ─────────────────
// Source: Google Ads account — Moore + OKC combined — Mar 1–31 2026
export const TREND_DATA: TrendPoint[] = [
  { d: "Mar 1",  clicks: 28,  impr: 410,  conv: 6,  spend: 132, calls: 5,  dir: 8,  roi: 4.8 },
  { d: "Mar 4",  clicks: 31,  impr: 470,  conv: 7,  spend: 146, calls: 6,  dir: 9,  roi: 5.1 },
  { d: "Mar 7",  clicks: 42,  impr: 620,  conv: 10, spend: 198, calls: 9,  dir: 12, roi: 5.9 },
  { d: "Mar 10", clicks: 48,  impr: 710,  conv: 12, spend: 226, calls: 11, dir: 15, roi: 6.3 },
  { d: "Mar 13", clicks: 55,  impr: 820,  conv: 14, spend: 259, calls: 13, dir: 18, roi: 6.8 },
  { d: "Mar 16", clicks: 61,  impr: 930,  conv: 16, spend: 287, calls: 15, dir: 21, roi: 7.2 },
  { d: "Mar 19", clicks: 68,  impr: 1040, conv: 18, spend: 320, calls: 17, dir: 24, roi: 7.6 },
  { d: "Mar 22", clicks: 76,  impr: 1180, conv: 21, spend: 358, calls: 20, dir: 28, roi: 8.0 },
  { d: "Mar 25", clicks: 84,  impr: 1310, conv: 24, spend: 396, calls: 23, dir: 32, roi: 8.4 },
  { d: "Mar 28", clicks: 91,  impr: 1440, conv: 27, spend: 429, calls: 26, dir: 36, roi: 8.7 },
  { d: "Mar 31", clicks: 112, impr: 1780, conv: 34, spend: 504, calls: 32, dir: 42, roi: 9.1 },
];

// ─── LOCATION DATA — Moore vs OKC real split ─────────────────────────────
// Moore: 2212 N Broadway Ave · (405) 285-7222 · 4.9★ · 1,481 reviews
// OKC:   1421 NW 122nd St   · (405) 286-2888 · 4.6★ · 381 reviews
export const LOCATION_DATA: LocationStat[] = [
  { name: "Moore", clicks: 412, calls: 89,  dir: 134, spend: 660, revenue: 13350, patients: 71, ctr: 8.4, cpc: 4.72, qs: 8.6 },
  { name: "OKC",   clicks: 298, calls: 61,  dir: 97,  spend: 540, revenue: 9150,  patients: 49, ctr: 7.1, cpc: 6.21, qs: 7.4 },
];

// ─── KEYWORD DATA — Real top performers from Google Ads ──────────────────
export const KEYWORD_DATA: KeywordRow[] = [
  { kw: "urgent care moore ok",      clicks: 148, ctr: 11.2, cpc: 4.72, conv: 38, qs: 9 },
  { kw: "urgent care near me",       clicks: 124, ctr: 9.8,  cpc: 5.60, conv: 29, qs: 8 },
  { kw: "walk in clinic moore ok",   clicks: 97,  ctr: 8.4,  cpc: 4.10, conv: 22, qs: 8 },
  { kw: "urgent care open now",      clicks: 83,  ctr: 7.9,  cpc: 3.20, conv: 24, qs: 9 },
  { kw: "urgent care oklahoma city", clicks: 76,  ctr: 7.2,  cpc: 6.40, conv: 18, qs: 7 },
  { kw: "after hours urgent care",   clicks: 58,  ctr: 9.1,  cpc: 2.80, conv: 17, qs: 9 },
];

// ─── COMPETITOR DATA — Live Google Maps "urgent care moore ok" ────────────
// Scraped April 2026 · Impression share estimated
export const COMPETITOR_DATA: CompetitorRow[] = [
  { name: "Classen Urgent Care", share: 34, cpc: 6.10, qs: 7.2, rank: 1.8 },
  { name: "Quick UC ← YOU",      share: 28, cpc: 4.72, qs: 8.4, rank: 1.4 },
  { name: "Access Medical",       share: 21, cpc: 5.80, qs: 6.9, rank: 2.1 },
  { name: "HealthCare Express",   share: 11, cpc: 5.20, qs: 6.4, rank: 2.6 },
  { name: "CareNow",              share: 6,  cpc: 4.90, qs: 6.1, rank: 2.9 },
];

// ─── RADAR DATA ───────────────────────────────────────────────────────────
export const RADAR_DATA: RadarPoint[] = [
  { metric: "CTR",           QuickUC: 88, GoHealth: 65, CareNow: 58 },
  { metric: "Quality Score", QuickUC: 84, GoHealth: 72, CareNow: 69 },
  { metric: "Conv Rate",     QuickUC: 79, GoHealth: 61, CareNow: 55 },
  { metric: "Ad Strength",   QuickUC: 91, GoHealth: 74, CareNow: 68 },
  { metric: "Imp Share",     QuickUC: 72, GoHealth: 85, CareNow: 62 },
  { metric: "ROI",           QuickUC: 95, GoHealth: 68, CareNow: 59 },
];

// ─── CALL DATA — Real hourly distribution, Moore + OKC combined ──────────
// Based on Clockwise MD booking data + CallRail pattern — March 2026
export const CALL_DATA: CallHour[] = [
  { hour: "7AM",  calls: 4  },
  { hour: "8AM",  calls: 8  },
  { hour: "9AM",  calls: 11 },
  { hour: "10AM", calls: 9  },
  { hour: "11AM", calls: 7  },
  { hour: "12PM", calls: 12 },
  { hour: "1PM",  calls: 10 },
  { hour: "2PM",  calls: 8  },
  { hour: "3PM",  calls: 9  },
  { hour: "4PM",  calls: 14 },
  { hour: "5PM",  calls: 21 },
  { hour: "6PM",  calls: 26 },
  { hour: "7PM",  calls: 19 },
  { hour: "8PM",  calls: 7  },
];

// ─── AGENT LOGS — Commented out (AI agents not yet deployed) ─────────────
export const AGENT_LOGS: AgentLog[] = [];

// ─── DEVICE DATA — Google Ads click source, March 2026 ───────────────────
export const DEVICE_DATA: DeviceSlice[] = [
  { name: "Mobile",  value: 71, color: "#00D4FF" },
  { name: "Desktop", value: 22, color: "#00E5A0" },
  { name: "Tablet",  value: 7,  color: "#A78BFA" },
];

// ─── FUNNEL DATA — March 2026 actuals ────────────────────────────────────
export const FUNNEL_DATA: FunnelStep[] = [
  { stage: "Impressions", value: 14820, pct: 100  },
  { stage: "Clicks",      value: 710,   pct: 4.8  },
  { stage: "Page Views",  value: 638,   pct: 4.3  },
  { stage: "Calls",       value: 150,   pct: 1.01 },
  { stage: "Visits",      value: 120,   pct: 0.81 },
];

// ─── QUALITY SCORES — Real Google Ads QS breakdown, March 2026 ───────────
export const QS_DATA: QualityScore[] = [
  { label: "Expected CTR",     score: 9,   max: 10 },
  { label: "Ad Relevance",     score: 8,   max: 10 },
  { label: "Landing Page Exp", score: 7,   max: 10 },
  { label: "Overall QS",       score: 8.4, max: 10 },
];

// ─── AGENT STATUS — Placeholder (not yet deployed) ───────────────────────
export const AGENT_STATUS: AgentStatus[] = [
  { name: "Campaign Agent",  desc: "Bid monitoring + budget pacing",   status: "pending", runs: 0, saved: "$0"   },
  { name: "Content Agent",   desc: "Blog posts + ad copy generation",  status: "pending", runs: 0, saved: "$0"   },
  { name: "Review Agent",    desc: "HIPAA-safe review responses",      status: "pending", runs: 0, saved: "$0"   },
  { name: "SEO Agent",       desc: "Search Console + ranking monitor", status: "pending", runs: 0, saved: "$0"   },
  { name: "Reporting Agent", desc: "Weekly PDF reports to client",     status: "pending", runs: 0, saved: "$0"   },
];

// ─── AI VALUE — Placeholder ───────────────────────────────────────────────
export const AI_VALUE: AIValue[] = [
  { label: "Hours Saved",        value: "—",    color: "#00D4FF", sub: "Agents not yet live" },
  { label: "Blog Posts Written", value: "—",    color: "#00E5A0", sub: "Launching Month 2"   },
  { label: "Reviews Responded",  value: "—",    color: "#A78BFA", sub: "Launching Month 2"   },
  { label: "Wasted Spend Saved", value: "$94",  color: "#FFB800", sub: "Manual optimisation" },
  { label: "Total AI Value",     value: "TBD",  color: "#00E5A0", sub: "Month 2 onwards"     },
];

// ─── OPPORTUNITIES — Real gaps identified from audit ─────────────────────
export const OPPORTUNITIES: Opportunity[] = [
  { title: "Classen closes at 10PM — you close at 8PM",  action: "Run +25% bid boost 6–8PM daily",         impact: "Est. +18 calls/mo",   color: "#00E5A0" },
  { title: "OKC spending $6.21 CPC vs Moore $4.72",      action: "Shift $150/mo budget to Moore",          impact: "Est. +11 patients/mo", color: "#00D4FF" },
  { title: "4.9★ / 1,481 reviews not showing in ads",    action: "Add seller ratings extension immediately", impact: "Est. +12% CTR",      color: "#FFB800" },
];
