"use client";

import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  Tooltip, Legend, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Cell,
} from "recharts";
import type { Theme } from "@/types/dashboard";
import { RADAR_DATA, COMPETITOR_DATA, OPPORTUNITIES } from "@/lib/data";
import { SectionHeader, ProgressBar } from "./ui";

interface Props { t: Theme }

// Real Map Pack data — "urgent care moore ok" — April 2026
const MAP_PACK = [
  { name: "Classen Urgent Care Moore", rating: 4.8, reviews: 3200, hours: "Closes 10PM", ads: true,  rank: 1, threat: "high",   cpc: 6.10 },
  { name: "Access Medical Center",     rating: 4.6, reviews: 1300, hours: "Closes 8PM",  ads: true,  rank: 2, threat: "high",   cpc: 5.80 },
  { name: "Quick Urgent Care ← YOU",  rating: 4.9, reviews: 1481, hours: "Closes 8PM",  ads: false, rank: 3, threat: null,     cpc: 4.72, isUs: true },
  { name: "iCare Centers Moore",       rating: 4.8, reviews: 310,  hours: "Closes 8PM",  ads: false, rank: 4, threat: "medium", cpc: 0    },
  { name: "HealthCare Express Moore",  rating: 4.6, reviews: 1100, hours: "Closes 8PM",  ads: true,  rank: 5, threat: "medium", cpc: 5.20 },
  { name: "CareNow Urgent Care",       rating: 4.5, reviews: 231,  hours: "Closes 8PM",  ads: true,  rank: 6, threat: "low",    cpc: 4.90 },
];

// Review velocity comparison
const REVIEW_VELOCITY = [
  { name: "Classen",   total: 3200, monthly: 48 },
  { name: "Quick UC",  total: 1481, monthly: 12 },
  { name: "Access Med",total: 1300, monthly: 19 },
  { name: "HC Express",total: 1100, monthly: 14 },
  { name: "iCare",     total: 310,  monthly: 8  },
];

const THREAT_COLOR: Record<string, string> = { high: "#FF4060", medium: "#FFB800", low: "#00E5A0" };
const COMP_COLORS = ["#FF4060", "#FFB800", "#00D4FF", "#A78BFA", "#FF6B6B", "#7A8BAA"];

export default function CompetitorsTab({ t }: Props) {
  return (
    <div style={{ animation: "fadeUp 0.5s ease forwards" }}>

      {/* Map Pack table */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px", marginBottom: 18 }}>
        <SectionHeader title="Google Maps Pack — 'Urgent Care Moore OK'" sub="Live results · April 2026 · 5-mile radius" t={t} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {MAP_PACK.map((c, i) => (
            <div key={i} style={{
              display: "grid", gridTemplateColumns: "28px 2.5fr 1fr 1fr 1fr 1fr 1fr",
              gap: 12, alignItems: "center",
              padding: "12px 16px", borderRadius: 10,
              background: c.isUs ? t.accentDim : t.hover,
              border: `1px solid ${c.isUs ? t.accent : t.border}`,
            }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: c.isUs ? t.accent : t.muted }}>#{c.rank}</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: c.isUs ? 800 : 600, color: c.isUs ? t.accent : t.text }}>{c.name}</div>
                <div style={{ fontSize: 10, color: t.muted, marginTop: 1 }}>{c.hours}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#FFB800" }}>{c.rating}★</div>
                <div style={{ fontSize: 9, color: t.muted }}>{c.reviews.toLocaleString()}</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                  background: c.ads ? "rgba(255,64,96,0.15)" : t.grid,
                  color: c.ads ? "#FF4060" : t.muted,
                }}>{c.ads ? "Ads ✓" : "No Ads"}</span>
              </div>
              <div style={{ textAlign: "center", fontSize: 11, color: t.sub }}>
                {c.cpc > 0 ? `$${c.cpc} CPC` : "—"}
              </div>
              <div style={{ textAlign: "center" }}>
                {c.threat && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                    background: THREAT_COLOR[c.threat] + "22", color: THREAT_COLOR[c.threat],
                  }}>{c.threat.toUpperCase()}</span>
                )}
              </div>
              <div style={{ textAlign: "center" }}>
                {c.isUs && (
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#FF4060", background: "rgba(255,64,96,0.1)", padding: "2px 8px", borderRadius: 20 }}>
                    No Ads ⚠
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Radar + impression share */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18, marginBottom: 18 }}>
        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Competitive Radar — Ads Performance" sub="Quick UC vs top 2 paid competitors" t={t} />
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke={t.grid} />
              <PolarAngleAxis dataKey="metric" tick={{ fill: t.sub, fontSize: 11 }} />
              <Radar name="Quick UC" dataKey="QuickUC" stroke={t.accent} fill={t.accent} fillOpacity={0.18} strokeWidth={2} />
              <Radar name="Classen"  dataKey="GoHealth" stroke={t.red}    fill={t.red}    fillOpacity={0.1}  strokeWidth={1.5} />
              <Radar name="CareNow"  dataKey="CareNow"  stroke={t.yellow} fill={t.yellow} fillOpacity={0.1}  strokeWidth={1.5} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
          <SectionHeader title="Search Impression Share" sub="Oklahoma urgent care paid market" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {COMPETITOR_DATA.map((c, i) => (
              <div key={i} style={{
                padding: c.name.includes("YOU") ? "10px 14px" : "8px 14px",
                borderRadius: 10,
                border: `1px solid ${c.name.includes("YOU") ? t.accent : t.border}`,
                background: c.name.includes("YOU") ? t.accentDim : "none",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, fontWeight: c.name.includes("YOU") ? 800 : 600, color: c.name.includes("YOU") ? t.accent : t.text }}>{c.name}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COMP_COLORS[i] }}>{c.share}%</span>
                </div>
                <div style={{ height: 5, background: t.grid, borderRadius: 3, overflow: "hidden", marginBottom: 5 }}>
                  <div style={{ width: `${c.share}%`, height: "100%", background: COMP_COLORS[i], borderRadius: 3 }} />
                </div>
                <div style={{ display: "flex", gap: 16 }}>
                  <span style={{ fontSize: 10, color: t.muted }}>CPC: <span style={{ color: t.text, fontWeight: 700 }}>${c.cpc}</span></span>
                  <span style={{ fontSize: 10, color: t.muted }}>QS: <span style={{ color: t.text, fontWeight: 700 }}>{c.qs}</span></span>
                  <span style={{ fontSize: 10, color: t.muted }}>Rank: <span style={{ color: t.text, fontWeight: 700 }}>{c.rank}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review velocity */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px", marginBottom: 18 }}>
        <SectionHeader title="Review Velocity" sub="Estimated monthly new reviews · April 2026" t={t} />
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={REVIEW_VELOCITY} layout="vertical" margin={{ left: 20, right: 20 }}>
            <XAxis type="number" tick={{ fill: t.sub, fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis dataKey="name" type="category" tick={{ fill: t.sub, fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
            <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 11 }} />
            <Bar dataKey="monthly" name="New reviews/mo" radius={[0, 6, 6, 0]}>
              {REVIEW_VELOCITY.map((_, i) => (
                <Cell key={i} fill={i === 1 ? t.accent : i === 0 ? "#FF4060" : t.grid} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ marginTop: 10, fontSize: 11, color: t.sub }}>
          Classen adds <span style={{ color: "#FF4060", fontWeight: 700 }}>~48 reviews/month</span>. Quick UC adds <span style={{ color: t.accent, fontWeight: 700 }}>~12/month</span>. Gap widens by 36 reviews every month without a review velocity campaign.
        </div>
      </div>

      {/* Opportunities */}
      <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
        <SectionHeader title="Competitive Opportunities — Identified" sub="Data-driven gaps where Quick UC can win" t={t} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          {OPPORTUNITIES.map((o, i) => (
            <div key={i} style={{
              background: t.hover, borderRadius: 12, padding: 16,
              border: `1px solid ${o.color}33`,
              borderLeft: `3px solid ${o.color}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: t.text, marginBottom: 6 }}>🎯 {o.title}</div>
              <div style={{ fontSize: 11, color: t.sub, marginBottom: 10 }}>{o.action}</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: o.color }}>{o.impact}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
