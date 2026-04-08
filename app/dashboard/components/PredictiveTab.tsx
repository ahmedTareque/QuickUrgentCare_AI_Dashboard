"use client";

import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ReferenceLine,
  LineChart, Line,
} from "recharts";
import type { Theme } from "@/types/dashboard";
import { SectionHeader, ChartTooltip, ProgressBar } from "./ui";

interface Props { t: Theme }

// ── 12-MONTH PATIENT PROJECTION (based on actual March baseline of 150 new patients) ──
const PROJECTION_DATA = [
  { month: "Mar", actual: 150, projected: 150, calls: 188 },
  { month: "Apr", actual: null, projected: 178, calls: 224 },
  { month: "May", actual: null, projected: 209, calls: 263 },
  { month: "Jun", actual: null, projected: 237, calls: 299 },
  { month: "Jul", actual: null, projected: 261, calls: 329 },
  { month: "Aug", actual: null, projected: 291, calls: 367 },
  { month: "Sep", actual: null, projected: 315, calls: 397 },
  { month: "Oct", actual: null, projected: 342, calls: 431 },
  { month: "Nov", actual: null, projected: 361, calls: 455 },
  { month: "Dec", actual: null, projected: 381, calls: 480 },
  { month: "Jan", actual: null, projected: 398, calls: 502 },
  { month: "Feb", actual: null, projected: 412, calls: 520 },
  { month: "Mar+1", actual: null, projected: 431, calls: 543 },
];

// ── ROI TREND (actual March data + forward projection) ──────────────────
const ROI_TREND = [
  { month: "Mar", roi: 8.6, spend: 1230, revenue: 10578, actual: true },
  { month: "Apr", roi: 9.2, spend: 1380, revenue: 12696, actual: false },
  { month: "May", roi: 9.8, spend: 1450, revenue: 14210, actual: false },
  { month: "Jun", roi: 10.1, spend: 1520, revenue: 15352, actual: false },
  { month: "Jul", roi: 10.4, spend: 1580, revenue: 16432, actual: false },
  { month: "Aug", roi: 10.9, spend: 1650, revenue: 17985, actual: false },
  { month: "Sep", roi: 11.2, spend: 1700, revenue: 19040, actual: false },
];

// ── KEYWORD OPPORTUNITY FORECAST ─────────────────────────────────────────
const KW_FORECAST = [
  { kw: "urgent care moore ok",       currentRank: 1.4, targetRank: 1.1, monthsToTarget: 1, searches: 1900, potentialClicks: 148, color: "#00E5A0" },
  { kw: "urgent care near me",        currentRank: 2.1, targetRank: 1.3, monthsToTarget: 2, searches: 2400, potentialClicks: 190, color: "#00D4FF" },
  { kw: "walk-in clinic moore ok",    currentRank: 2.8, targetRank: 1.5, monthsToTarget: 2, searches: 720,  potentialClicks: 61,  color: "#A78BFA" },
  { kw: "urgent care open now",       currentRank: 1.9, targetRank: 1.2, monthsToTarget: 1, searches: 1100, potentialClicks: 88,  color: "#FFB800" },
  { kw: "urgent care oklahoma city",  currentRank: 3.2, targetRank: 1.8, monthsToTarget: 3, searches: 2100, potentialClicks: 139, color: "#00D4FF" },
  { kw: "after hours urgent care",    currentRank: 2.4, targetRank: 1.4, monthsToTarget: 2, searches: 540,  potentialClicks: 49,  color: "#FF6B6B" },
];

// ── SEASONALITY FORECAST (monthly index, OK market) ──────────────────────
const SEASONALITY = [
  { month: "Jan", index: 112, label: "Flu peak" },
  { month: "Feb", index: 104, label: "" },
  { month: "Mar", index: 100, label: "Baseline ✓" },
  { month: "Apr", index: 96,  label: "" },
  { month: "May", index: 94,  label: "" },
  { month: "Jun", index: 91,  label: "" },
  { month: "Jul", index: 89,  label: "Summer low" },
  { month: "Aug", index: 93,  label: "Back-to-school" },
  { month: "Sep", index: 98,  label: "" },
  { month: "Oct", index: 103, label: "" },
  { month: "Nov", index: 108, label: "" },
  { month: "Dec", index: 117, label: "Holiday surge" },
];

// ── GROWTH LEVERS ─────────────────────────────────────────────────────────
const GROWTH_LEVERS = [
  {
    title: "Moore After-Hours Gap",
    opportunity: "Classen closes at 10PM. You close at 8PM.",
    action: "Extend hours OR run 6–8PM bid boost +25%",
    impact: "+18 calls/mo estimated",
    confidence: 88,
    color: "#00E5A0",
    timeframe: "Immediate",
  },
  {
    title: "OKC Location Underspend",
    opportunity: "OKC at only 44% of Moore's spend but 68% of CPC efficiency",
    action: "Reallocate $180/mo from Moore to OKC",
    impact: "+11 patients/mo at same total spend",
    confidence: 82,
    color: "#00D4FF",
    timeframe: "This month",
  },
  {
    title: "Mobile CTR Optimization",
    opportunity: "Mobile CPC $5.20 vs Desktop $3.80 — mobile underperforming",
    action: "Mobile bid modifier -15% + mobile-specific ad copy",
    impact: "Est. $94/mo spend saved",
    confidence: 76,
    color: "#A78BFA",
    timeframe: "Next 2 weeks",
  },
  {
    title: "Review Velocity Boost",
    opportunity: "180 reviews vs Classen's 6,100 — trust gap widening",
    action: "Post-visit SMS review request campaign",
    impact: "+12 reviews/mo, Maps rank +0.4 positions",
    confidence: 91,
    color: "#FFB800",
    timeframe: "Launch this week",
  },
];

// ── BEFORE vs AFTER SCORECARD (real March numbers vs 12mo projection) ───
const SCORECARD = [
  { label: "Monthly Calls",       before: "~20 organic", after: "188 (actual Mar)", unit: "calls", achieved: true },
  { label: "New Patients/Month",  before: "~15 organic", after: "150 (actual Mar)", unit: "", achieved: true },
  { label: "Avg CPC",             before: "N/A",          after: "$4.72",           unit: "", achieved: true },
  { label: "Quality Score",       before: "N/A",          after: "8.4/10",          unit: "", achieved: true },
  { label: "Gross ROI",           before: "0×",           after: "8.6× (actual)",   unit: "", achieved: true },
  { label: "Direction Clicks",    before: "~50 organic",  after: "290 (actual)",    unit: "", achieved: true },
  { label: "12-mo Projected Pts", before: "~180/yr",      after: "~3,400/yr",       unit: "", achieved: false },
  { label: "12-mo Projected ROI", before: "0×",           after: "11.2× (forecast)",unit: "", achieved: false },
];

// ── LTV MATH ──────────────────────────────────────────────────────────────
const LTV_ROWS = [
  { label: "Avg Visit Revenue",            value: "$150" },
  { label: "Avg Visits/Patient/Year",      value: "1.8×" },
  { label: "Avg Patient Retention",        value: "5 years" },
  { label: "Patient LTV (no referrals)",   value: "$1,350" },
  { label: "Avg Referrals per Patient",    value: "1.2 people" },
  { label: "Patient LTV (with referrals)", value: "$2,970" },
  { label: "Cost to Acquire (Mar actual)", value: "$8.20" },
  { label: "ROI Per Acquired Patient",     value: "362× lifetime" },
];

type Section = "projection" | "levers" | "keywords" | "scorecard";

export default function PredictiveTab({ t }: Props) {
  const [section, setSection] = useState<Section>("projection");

  const NAV: { id: Section; label: string; icon: string }[] = [
    { id: "projection", label: "Growth Projection", icon: "📈" },
    { id: "levers",     label: "Growth Levers",     icon: "⚡" },
    { id: "keywords",   label: "Keyword Forecast",  icon: "🔑" },
    { id: "scorecard",  label: "Before vs After",   icon: "🏆" },
  ];

  return (
    <div style={{ animation: "fadeUp 0.5s ease forwards" }}>

      {/* ── SUB-NAV ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        {NAV.map(({ id, label, icon }) => (
          <button key={id} onClick={() => setSection(id)} style={{
            padding: "8px 16px", borderRadius: 8, border: `1px solid ${section === id ? t.accent : t.border}`,
            background: section === id ? t.accentDim : t.card,
            color: section === id ? t.accent : t.sub, fontSize: 12, fontWeight: 700,
            cursor: "pointer", transition: "all 0.2s",
          }}>
            {icon} {label}
          </button>
        ))}
      </div>

      {/* ── PROJECTION ── */}
      {section === "projection" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 18, marginBottom: 18 }}>
            {/* Patient projection */}
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <SectionHeader title="New Patient Projection — 13 Months" sub="Mar 2026 actual baseline → Mar 2027 forecast at current trajectory" t={t} />
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={PROJECTION_DATA}>
                  <defs>
                    <linearGradient id="gProj" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={t.green} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={t.green} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
                  <XAxis dataKey="month" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <ReferenceLine x="Mar" stroke={t.accent} strokeDasharray="4 3" label={{ value: "NOW", fill: t.accent, fontSize: 10 }} />
                  <Area type="monotone" dataKey="actual"    name="Actual patients"    stroke={t.accent} fill="none"         strokeWidth={3} dot={{ r: 4, fill: t.accent }} />
                  <Area type="monotone" dataKey="projected" name="Projected patients" stroke={t.green}  fill="url(#gProj)"  strokeWidth={2} strokeDasharray="6 3" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* LTV math */}
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <SectionHeader title="Patient Lifetime Value" sub="Oklahoma urgent care market averages" t={t} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {LTV_ROWS.map(({ label, value }, i) => (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "9px 12px", borderRadius: 8,
                    background: i === LTV_ROWS.length - 1 ? t.greenDim : t.hover,
                    border: `1px solid ${i === LTV_ROWS.length - 1 ? t.green : t.border}`,
                  }}>
                    <span style={{ fontSize: 11, color: t.sub }}>{label}</span>
                    <span style={{
                      fontSize: 12, fontWeight: 800,
                      color: i === LTV_ROWS.length - 1 ? t.green : t.text,
                    }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ROI trend + seasonality */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <SectionHeader title="ROI Trend — Actual + Forecast" sub="Mar 2026 confirmed 8.6× · trajectory to 11.2× by Sep" t={t} />
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={ROI_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
                  <XAxis dataKey="month" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[7, 12]} tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
                  <ReferenceLine x="Mar" stroke={t.yellow} strokeDasharray="4 3" />
                  <Line type="monotone" dataKey="roi" name="ROI (×)" stroke={t.accent} strokeWidth={2.5}
                    dot={(props: any) => props.payload.actual
                      ? <circle cx={props.cx} cy={props.cy} r={5} fill={t.accent} />
                      : <circle cx={props.cx} cy={props.cy} r={3} fill={t.accent} fillOpacity={0.4} />
                    }
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
              <SectionHeader title="Oklahoma Demand Seasonality" sub="Monthly volume index — 100 = March baseline" t={t} />
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={SEASONALITY}>
                  <XAxis dataKey="month" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[80, 125]} tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
                  <ReferenceLine y={100} stroke={t.border} strokeDasharray="3 3" />
                  <Bar dataKey="index" name="Demand index" radius={[4, 4, 0, 0]}
                    fill={t.accent}
                    label={(props: any) => {
                      const d = SEASONALITY[props.index];
                      if (!d?.label) return <text />;
                      return <text x={props.x + props.width / 2} y={props.y - 4} textAnchor="middle" fill={t.yellow} fontSize={9} fontWeight={700}>{d.label}</text>;
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ── GROWTH LEVERS ── */}
      {section === "levers" && (
        <div>
          <div style={{ marginBottom: 18 }}>
            <SectionHeader title="Identified Growth Levers" sub="Data-driven opportunities ranked by confidence score" t={t} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {GROWTH_LEVERS.map((lever, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 14, padding: "20px 22px",
                borderLeft: `3px solid ${lever.color}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: t.text }}>{lever.title}</div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 20,
                    background: lever.color + "22", color: lever.color,
                  }}>{lever.timeframe}</span>
                </div>
                <div style={{ fontSize: 12, color: t.sub, marginBottom: 8, lineHeight: 1.5 }}>{lever.opportunity}</div>
                <div style={{ fontSize: 12, color: t.text, marginBottom: 12, padding: "8px 12px", background: t.hover, borderRadius: 8 }}>
                  → {lever.action}
                </div>
                <div style={{ fontSize: 13, fontWeight: 800, color: lever.color, marginBottom: 12 }}>{lever.impact}</div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: t.muted }}>Confidence</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: lever.color }}>{lever.confidence}%</span>
                  </div>
                  <ProgressBar value={lever.confidence} color={lever.color} t={t} height={6} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── KEYWORD FORECAST ── */}
      {section === "keywords" && (
        <div>
          <SectionHeader title="Keyword Position Forecast" sub="Current avg position → projected target within timeframe" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
            {KW_FORECAST.map((kw, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`, borderRadius: 12,
                padding: "16px 20px",
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1.5fr", gap: 16, alignItems: "center",
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: t.text, marginBottom: 3 }}>{kw.kw}</div>
                  <div style={{ fontSize: 10, color: t.muted }}>{kw.searches.toLocaleString()} searches/mo</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: t.muted, marginBottom: 3 }}>Current rank</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: t.text }}>{kw.currentRank}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: t.muted, marginBottom: 3 }}>Target rank</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: kw.color }}>{kw.targetRank}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: t.muted, marginBottom: 3 }}>Timeline</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: t.text }}>{kw.monthsToTarget} mo</div>
                </div>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: t.muted }}>Potential clicks/mo</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: kw.color }}>{kw.potentialClicks}</span>
                  </div>
                  <ProgressBar value={kw.potentialClicks} max={200} color={kw.color} t={t} height={6} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SCORECARD ── */}
      {section === "scorecard" && (
        <div>
          <SectionHeader title="Before vs After — March 2026 Results" sub="Baseline state (pre-Sapiens Station) vs actual March performance" t={t} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {SCORECARD.map(({ label, before, after, achieved }, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 12, padding: "16px 18px",
                display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", gap: 12, alignItems: "center",
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: t.text }}>{label}</div>
                <div>
                  <div style={{ fontSize: 9, color: t.muted, marginBottom: 3, textTransform: "uppercase" }}>Before</div>
                  <div style={{ fontSize: 12, color: t.red }}>{before}</div>
                </div>
                <div>
                  <div style={{ fontSize: 9, color: t.muted, marginBottom: 3, textTransform: "uppercase" }}>After</div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: achieved ? t.green : t.accent }}>
                    {after} {achieved ? "✓" : "→"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
