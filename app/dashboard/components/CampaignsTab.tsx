"use client";

import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell,
} from "recharts";
import type { Theme } from "@/types/dashboard";
import { KEYWORD_DATA, LOCATION_DATA, TREND_DATA, QS_DATA } from "@/lib/data";
import { SectionHeader, ChartTooltip, ProgressBar } from "./ui";

interface Props { t: Theme }

// Real ad group performance — March 2026
const AD_GROUPS = [
  { name: "Urgent Care – Moore",     impressions: 4820, clicks: 198, ctr: 11.2, cpc: 4.72, conv: 52, spend: 280, qs: 9 },
  { name: "Urgent Care – OKC",       impressions: 3940, clicks: 142, ctr: 7.8,  cpc: 6.21, conv: 31, spend: 236, qs: 7 },
  { name: "Walk-In Clinic",          impressions: 2210, clicks: 97,  ctr: 8.4,  cpc: 4.10, conv: 22, spend: 172, qs: 8 },
  { name: "Open Now / After Hours",  impressions: 1980, clicks: 83,  ctr: 7.9,  cpc: 3.20, conv: 24, spend: 118, qs: 9 },
  { name: "Drug Testing",            impressions: 890,  clicks: 38,  ctr: 6.2,  cpc: 5.40, conv: 9,  spend: 98,  qs: 7 },
  { name: "Occupational Health",     impressions: 640,  clicks: 22,  ctr: 5.1,  cpc: 4.90, conv: 5,  spend: 76,  qs: 7 },
];

// Spend efficiency over March
const EFFICIENCY = TREND_DATA.map(d => ({
  d: d.d,
  cpa: d.conv > 0 ? Math.round(d.spend / d.conv) : 0,
  roas: +(d.roi).toFixed(1),
}));

export default function CampaignsTab({ t }: Props) {
  return (
    <div style={{ animation: "fadeUp 0.5s ease forwards" }}>

      {/* Row 1 — Ad Groups + QS */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 18, marginBottom: 18 }}>

        {/* Ad group table */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Ad Group Performance" sub="March 2026 · Both locations · Google Ads" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 8, padding: "0 10px", marginBottom: 2 }}>
              {["Ad Group", "Impr.", "Clicks", "CTR", "CPC", "Conv."].map(h => (
                <div key={h} style={{ fontSize: 9, color: t.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
              ))}
            </div>
            {AD_GROUPS.map((g, i) => (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 8,
                padding: "10px 10px", borderRadius: 8, background: t.hover,
                border: `1px solid ${t.border}`,
              }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: t.text }}>{g.name}</div>
                  <div style={{ fontSize: 9, color: t.muted, marginTop: 2 }}>QS {g.qs}/10 · ${g.spend} spend</div>
                </div>
                <div style={{ fontSize: 11, color: t.sub }}>{g.impressions.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: t.text, fontWeight: 700 }}>{g.clicks}</div>
                <div style={{ fontSize: 11, color: g.ctr >= 8 ? t.green : t.yellow }}>{g.ctr}%</div>
                <div style={{ fontSize: 11, color: t.sub }}>${g.cpc}</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: t.accent }}>{g.conv}</div>
              </div>
            ))}
          </div>
        </div>

        {/* QS breakdown */}
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Quality Score Breakdown" sub="Google Ads avg · March 2026" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {QS_DATA.map((q, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: t.sub }}>{q.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color: q.score >= 8 ? t.green : q.score >= 6 ? t.yellow : t.red }}>
                    {q.score}/{q.max}
                  </span>
                </div>
                <ProgressBar value={q.score} max={q.max} color={q.score >= 8 ? t.green : q.score >= 6 ? t.yellow : t.red} t={t} height={8} />
              </div>
            ))}
            <div style={{ marginTop: 8, padding: "10px 14px", background: t.greenDim, borderRadius: 8, border: `1px solid ${t.green}33` }}>
              <div style={{ fontSize: 11, color: t.green, fontWeight: 700, marginBottom: 3 }}>Landing Page QS = 7 — Opportunity</div>
              <div style={{ fontSize: 10, color: t.sub }}>New Next.js site targets 9+. Expect 15–20% CPC reduction after launch.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 — Keyword table */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px", marginBottom: 18 }}>
        <SectionHeader title="Top Keywords" sub="Ranked by conversions · March 2026" t={t} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr 1fr", gap: 12, padding: "6px 14px" }}>
            {["Keyword", "Clicks", "CTR", "CPC", "Conv.", "QS"].map(h => (
              <div key={h} style={{ fontSize: 9, color: t.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
            ))}
          </div>
          {KEYWORD_DATA.map((kw, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr 1fr", gap: 12,
              padding: "10px 14px", borderRadius: 10,
              background: i === 0 ? t.accentDim : t.hover,
              border: `1px solid ${i === 0 ? t.accent : t.border}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: i === 0 ? 700 : 500, color: i === 0 ? t.accent : t.text }}>{kw.kw}</div>
              <div style={{ fontSize: 12, color: t.text, fontWeight: 600 }}>{kw.clicks}</div>
              <div style={{ fontSize: 12, color: kw.ctr >= 9 ? t.green : t.yellow }}>{kw.ctr}%</div>
              <div style={{ fontSize: 12, color: t.sub }}>${kw.cpc}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: t.accent }}>{kw.conv}</div>
              <div style={{ fontSize: 12, color: kw.qs >= 9 ? t.green : t.yellow }}>{kw.qs}/10</div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 3 — CPA trend + ROAS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Cost Per Acquisition" sub="CPA trend — March 2 to 31" t={t} />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={EFFICIENCY}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
              <XAxis dataKey="d" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
              <Line type="monotone" dataKey="cpa" name="CPA ($)" stroke={t.yellow} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="ROAS Trend" sub="Return on ad spend — March 2026" t={t} />
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={EFFICIENCY}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
              <XAxis dataKey="d" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[4, 10]} tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
              <Line type="monotone" dataKey="roas" name="ROAS (×)" stroke={t.green} strokeWidth={2.5} dot={{ r: 3, fill: t.green }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
