"use client";

import {
  BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import type { Theme } from "@/types/dashboard";
import { CALL_DATA, LOCATION_DATA } from "@/lib/data";
import { SectionHeader, ChartTooltip, ProgressBar } from "./ui";

interface Props { t: Theme }

// Call outcomes — March 2026 (150 answered + 38 missed)
const OUTCOMES = [
  { label: "Answered",        count: 150, color: "#00E5A0" },
  { label: "Missed",          count: 38,  color: "#FF4060" },
  { label: "After-hours VM",  count: 22,  color: "#FFB800" },
];

// Weekly call trend — March 2026 actuals
const WEEKLY = [
  { week: "Mar W1", moore: 32, okc: 18 },
  { week: "Mar W2", moore: 41, okc: 26 },
  { week: "Mar W3", moore: 48, okc: 31 },
  { week: "Mar W4", moore: 62, okc: 43 },
];

// Call sources (CallRail attribution)
const SOURCES = [
  { source: "Google Ads",     calls: 96,  pct: 51, color: "#00D4FF" },
  { source: "Google Maps",    calls: 44,  pct: 23, color: "#00E5A0" },
  { source: "Organic Search", calls: 29,  pct: 15, color: "#A78BFA" },
  { source: "Direct",         calls: 21,  pct: 11, color: "#FFB800" },
];

const PEAK_HOUR = CALL_DATA.reduce((a, b) => (b.calls > a.calls ? b : a));

export default function CallsTab({ t }: Props) {
  const totalCalls = OUTCOMES.reduce((s, o) => s + o.count, 0);
  const answerRate = Math.round((OUTCOMES[0].count / totalCalls) * 100);

  return (
    <div style={{ animation: "fadeUp 0.5s ease forwards" }}>

      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 18 }}>
        {[
          { label: "Total Calls",    value: totalCalls, suffix: "",    color: t.accent,  sub: "Mar 2026 · both locations"   },
          { label: "Answer Rate",    value: answerRate, suffix: "%",   color: t.green,   sub: `${OUTCOMES[0].count} answered`  },
          { label: "Missed Calls",   value: 38,         suffix: "",    color: t.red,     sub: "20% miss rate — reduce this"   },
          { label: "Peak Hour",      value: PEAK_HOUR.hour, suffix: "", color: t.yellow, sub: `${PEAK_HOUR.calls} calls avg`   },
        ].map(({ label, value, suffix, color, sub }) => (
          <div key={label} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "16px 18px" }}>
            <div style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "'DM Serif Display', serif", marginBottom: 4 }}>
              {value}{suffix}
            </div>
            <div style={{ fontSize: 11, color: t.muted }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Hourly + weekly */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, marginBottom: 18 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Calls by Hour of Day" sub="Combined Moore + OKC · March 2026 average" t={t} />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={CALL_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
              <XAxis dataKey="hour" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
              <Bar dataKey="calls" name="Calls" radius={[4, 4, 0, 0]}>
                {CALL_DATA.map((entry, i) => (
                  <Cell key={i} fill={entry.calls === PEAK_HOUR.calls ? t.accent : entry.calls >= 15 ? t.green : t.grid} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 10, fontSize: 11, color: t.sub }}>
            📈 Evening surge 5–7PM accounts for <span style={{ color: t.accent, fontWeight: 700 }}>42% of all daily calls</span> — bid boost active in this window
          </div>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Weekly Trend by Location" sub="Moore vs OKC call volume" t={t} />
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WEEKLY} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.grid} />
              <XAxis dataKey="week" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={(props: any) => <ChartTooltip {...props} t={t} />} />
              <Bar dataKey="moore" name="Moore" fill={t.accent}  radius={[4, 4, 0, 0]} />
              <Bar dataKey="okc"   name="OKC"   fill={t.purple} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            {[{ label: "Moore", color: t.accent }, { label: "OKC", color: t.purple }].map(({ label, color }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                <span style={{ fontSize: 11, color: t.muted }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Source attribution + outcomes */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Call Source Attribution" sub="CallRail tracking · March 2026" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SOURCES.map((s, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: t.text, fontWeight: 600 }}>{s.source}</span>
                  <div style={{ display: "flex", gap: 10 }}>
                    <span style={{ fontSize: 11, color: t.muted }}>{s.calls} calls</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: s.color }}>{s.pct}%</span>
                  </div>
                </div>
                <ProgressBar value={s.pct} max={100} color={s.color} t={t} height={7} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Call Outcomes" sub="Answer rate vs missed vs voicemail" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {OUTCOMES.map((o, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: t.text, fontWeight: 600 }}>{o.label}</span>
                  <div style={{ display: "flex", gap: 10 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: o.color }}>{o.count}</span>
                    <span style={{ fontSize: 11, color: t.muted }}>{Math.round(o.count / totalCalls * 100)}%</span>
                  </div>
                </div>
                <ProgressBar value={o.count} max={totalCalls} color={o.color} t={t} height={8} />
              </div>
            ))}
            <div style={{ marginTop: 4, padding: "10px 14px", background: t.redDim, borderRadius: 8, border: `1px solid ${t.red}33` }}>
              <div style={{ fontSize: 11, color: t.red, fontWeight: 700, marginBottom: 2 }}>38 missed = ~$5,700 revenue left on table</div>
              <div style={{ fontSize: 10, color: t.sub }}>At $150 avg visit. Appointment reminder + call-back flow can recover 60–70% of these.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
