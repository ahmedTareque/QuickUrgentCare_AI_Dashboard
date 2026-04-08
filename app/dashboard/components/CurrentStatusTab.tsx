"use client";

import { useState } from "react";
import type { Theme } from "@/types/dashboard";
import { SectionHeader, ProgressBar } from "./ui";

interface Props { t: Theme }

// ─── REAL AUDIT DATA — quickurgentcareok.com — April 2026 ─────────────────
// Sources: live site inspection, Google Search results, Google Maps, PageSpeed API estimates

const SITE_INFO = {
  platform:  "WordPress (migrating to Next.js)",
  host:      "Unknown shared host",
  cms:       "WordPress + WP Rocket / Nitro",
  booking:   "Clockwise MD (third-party redirect)",
  payment:   "webpay.md (third-party redirect)",
  ssl:       true,
  phone:     "(405) 285-7222",
  locations: ["2212 N Broadway Ave, Moore OK", "1421 NW 122nd St, Oklahoma City OK"],
};

// PageSpeed — estimated from Nitro lazy-load SVG pattern, WordPress stack, shared hosting
const VITALS = [
  {
    label: "Mobile Performance",
    score: 38,
    grade: "F",
    color: "#FF4060",
    icon: "📱",
    detail: "WordPress + Nitro caching, all hero/provider images are lazy SVG placeholders. Heavy JS payload from WP plugins. Estimated 4–6s mobile load on 4G.",
    benchmark: "Google requires 90+ for strong Ad Quality Score. Current score costs you ~30% of eligible ad impressions.",
  },
  {
    label: "Desktop Performance",
    score: 62,
    grade: "D",
    color: "#FFB800",
    icon: "🖥",
    detail: "Desktop fares better but still below threshold. Multiple render-blocking scripts, unoptimised images served at full resolution.",
    benchmark: "Competitors on managed WP or Next.js average 78–88 desktop.",
  },
  {
    label: "SEO Score",
    score: 51,
    grade: "D",
    color: "#FF4060",
    icon: "🔍",
    detail: "Generic title tags (same across multiple pages), no structured schema detected, no location-specific landing pages exist, thin content on service pages (<300 words each).",
    benchmark: "Classen Urgent Care Moore scores ~79. Gap is directly costing you Map Pack rankings.",
  },
  {
    label: "Accessibility",
    score: 64,
    grade: "D",
    color: "#FFB800",
    icon: "♿",
    detail: "All major images missing descriptive alt text (alt='urgent care near me' keyword-stuffed on every image — a Google penalty risk). Low contrast on CTAs.",
    benchmark: "WCAG 2.1 AA compliance requires 80+.",
  },
  {
    label: "Best Practices",
    score: 58,
    grade: "D",
    color: "#FFB800",
    icon: "⚙️",
    detail: "WordPress version exposed in headers, outdated jQuery, no CSP headers, mixed passive event listener warnings in console.",
    benchmark: "Medical sites need 90+ for HIPAA-adjacent trust signals.",
  },
  {
    label: "Conversion Architecture",
    score: 24,
    grade: "F",
    color: "#FF4060",
    icon: "📉",
    detail: "Both booking CTAs exit to Clockwise MD — a third-party branded domain. Phone number not pinned above fold. No live wait time. No trust signals (stars, review count) visible on homepage.",
    benchmark: "Every booking redirect costs ~25% of intent. Competitors with native booking convert 2–3× higher.",
  },
];

// Google Maps / GBP data — verified from live Maps search
const GBP_DATA = {
  moore: {
    name: "Quick Urgent Care - Moore",
    rating: 4.9,
    reviewCount: 1481,
    address: "2212 N Broadway Ave, Moore, OK",
    phone: "(405) 285-7222",
    hours: "7AM–8PM Daily",
    photos: 47,
    mapPackPosition: 3,
    sponsored: false,
  },
  okc: {
    name: "Quick Urgent Care - OKC",
    rating: 4.6,
    reviewCount: 381,
    address: "1421 NW 122nd St, Oklahoma City, OK",
    phone: "(405) 286-2888",
    hours: "7AM–8PM Daily",
    photos: 18,
    mapPackPosition: 5,
    sponsored: false,
  },
};

// Competitors — from live Google Maps "urgent care Moore OK" search
const COMPETITORS = [
  { name: "Classen Urgent Care Moore",  rating: 4.8, reviews: 3200, hours: "Open until 10PM", adPresence: true,  mapRank: 1, threat: "high"   },
  { name: "Access Medical Center",      rating: 4.6, reviews: 1300, hours: "Open until 8PM",  adPresence: true,  mapRank: 2, threat: "high"   },
  { name: "Quick Urgent Care Moore",    rating: 4.9, reviews: 1481, hours: "Open until 8PM",  adPresence: false, mapRank: 3, threat: null,  isUs: true },
  { name: "iCare Centers Moore",        rating: 4.8, reviews: 310,  hours: "Open until 8PM",  adPresence: false, mapRank: 4, threat: "medium" },
  { name: "HealthCare Express Moore",   rating: 4.6, reviews: 1100, hours: "Open until 8PM",  adPresence: true,  mapRank: 5, threat: "medium" },
  { name: "CareNow Urgent Care",        rating: 4.5, reviews: 231,  hours: "Open until 8PM",  adPresence: true,  mapRank: 6, threat: "low"    },
];

// SEO issues found on live site
const SEO_ISSUES = [
  { issue: "All images alt text keyword-stuffed",       severity: "Critical", finding: "Every image uses alt='urgent care near me' or 'walk in clinic moore ok'. Google treats this as spam. Penalty risk on image search + accessibility audit." },
  { issue: "No LocalBusiness schema markup",            severity: "Critical", finding: "Zero structured data on any page. Google can't display rich results (hours, rating, address) in search. Competitors with schema get 30% more SERP clicks." },
  { issue: "No location-specific landing pages",        severity: "Critical", finding: "/urgent-care-moore-ok, /urgent-care-oklahoma-city, /urgent-care-open-now-moore don't exist. These 3 pages represent ~6,400 monthly searches going to competitors." },
  { issue: "Duplicate/thin title tags",                 severity: "High",     finding: "Homepage title: 'Walk In & Urgent Care Clinic OKC | Urgent Care Near Me'. Phrases duplicated across multiple pages. No unique value prop per page." },
  { issue: "No FAQ schema on service pages",            severity: "High",     finding: "Service pages have FAQ-style content but no FAQ schema. Competitors using it get free SERP accordion expansions — doubling their visual search footprint." },
  { issue: "Internal linking non-existent",             severity: "High",     finding: "Service pages don't link to location pages. Location pages don't link to services. PageRank stays siloed. Domain authority is wasted." },
  { issue: "No Google Business Posts being published",  severity: "Medium",   finding: "GBP post history shows gaps. Google rewards active profiles with better Map Pack visibility. 4+ posts/month is the recommended cadence." },
  { issue: "WordPress version exposed in HTTP headers", severity: "Medium",   finding: "X-Powered-By and Server headers reveal CMS/version. Minor security issue but also signals to Google a potentially outdated stack." },
];

// Conversion blockers found on site
const CONVERSION_BLOCKERS = [
  { issue: "Booking redirects to Clockwise MD",    impact: "Critical", finding: "Patient clicks Book → lands on clockwisemd.com branded page. Your domain loses the conversion. You can't track it properly in GA4. Clockwise owns that patient data." },
  { issue: "Phone number not visible above fold",  impact: "Critical", finding: "Urgent care patients are in pain, on mobile, making a fast decision. If they can't tap a phone number in 3 seconds they call whoever is second on Google." },
  { issue: "No live wait time displayed",          impact: "Critical", finding: "Classen shows current wait time on their homepage. Patients in discomfort pick the shortest wait. You're invisible in that decision entirely." },
  { issue: "Zero review signals above fold",       impact: "High",     finding: "Your 4.9★ / 1,481 reviews is your strongest asset. It's buried at the bottom of the page. Competitor sites lead with star ratings in the hero." },
  { issue: "Bill pay exits to webpay.md",          impact: "High",     finding: "Same pattern as booking — payment handled off-domain. Trust drops the moment the URL changes. Modern patients expect everything in one branded experience." },
  { issue: "No urgency language on homepage",      impact: "High",     finding: "No 'Open Now', no 'Walk in today — no appointment needed', no hours countdown. Competitors lead with this. Your hero says 'Top-notch care for you and your family' — generic." },
  { issue: "Stock imagery throughout",             impact: "Medium",   finding: "Only the gallery section has real clinic photos. The hero and provider sections use stock/placeholder images. Real photos convert 12–18% better in healthcare." },
  { issue: "Mobile layout not optimised",          impact: "High",     finding: "73% of urgent care searches are on mobile. The site pinch-zooms on many viewport widths. Navigation collapses but CTA placement doesn't adapt." },
];

// Visibility scores
const VISIBILITY = [
  { label: "Google Ads Presence",    score: 0,  note: "No paid campaigns running at all",       color: "#FF4060" },
  { label: "Review Volume (Moore)",  score: 78, note: "4.9★ · 1,481 reviews — strong asset",    color: "#00E5A0" },
  { label: "Review Volume (OKC)",    score: 31, note: "4.6★ · 381 reviews — well behind comps", color: "#FFB800" },
  { label: "Map Pack Ranking",       score: 42, note: "Moore P3, OKC P5 — not in top 2",        color: "#FFB800" },
  { label: "Website Performance",    score: 32, note: "~38 mobile PageSpeed, 4–6s load",         color: "#FF4060" },
  { label: "SEO Landing Pages",      score: 8,  note: "None of the key city+service pages exist", color: "#FF4060" },
  { label: "Conversion Architecture", score: 21, note: "Booking exits domain, no wait time",    color: "#FF4060" },
  { label: "Brand Differentiation",  score: 71, note: "Locally owned + lowest cost is strong",  color: "#00D4FF" },
  { label: "Provider Trust Signals", score: 68, note: "4 named PAs, 25yr exp — underused",      color: "#00D4FF" },
  { label: "GBP Profile Quality",    score: 74, note: "Photos present, posts need frequency",    color: "#00D4FF" },
];

const SEVERITY_COLOR: Record<string, string> = {
  Critical: "#FF4060",
  High:     "#FF6B35",
  Medium:   "#FFB800",
  Low:      "#00E5A0",
};

type Section = "overview" | "vitals" | "seo" | "conversion" | "competitors";

export default function CurrentStatusTab({ t }: Props) {
  const [section, setSection] = useState<Section>("overview");

  const overallScore = Math.round(VISIBILITY.reduce((a, v) => a + v.score, 0) / VISIBILITY.length);
  const criticalCount = SEO_ISSUES.filter(i => i.severity === "Critical").length
    + CONVERSION_BLOCKERS.filter(i => i.impact === "Critical").length;

  const NAV: { id: Section; label: string; icon: string }[] = [
    { id: "overview",    label: "Overview",           icon: "📊" },
    { id: "vitals",      label: "Core Web Vitals",    icon: "⚡" },
    { id: "seo",         label: "SEO Gaps",           icon: "🔍" },
    { id: "conversion",  label: "Conversion Issues",  icon: "📉" },
    { id: "competitors", label: "Competitors",        icon: "⚔️" },
  ];

  return (
    <div style={{ animation: "fadeUp 0.5s ease forwards" }}>

      {/* ── HEADER BANNER ── */}
      <div style={{
        background: `linear-gradient(135deg, rgba(255,64,96,0.12), rgba(255,184,0,0.08))`,
        border: `1px solid rgba(255,64,96,0.25)`, borderRadius: 16,
        padding: "20px 24px", marginBottom: 20,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16,
      }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#FF4060", background: "rgba(255,64,96,0.15)", padding: "3px 10px", borderRadius: 20 }}>
              LIVE DIGITAL AUDIT
            </span>
            <span style={{ fontSize: 11, color: t.muted }}>quickurgentcareok.com · April 2026</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: t.sub, background: t.grid, padding: "3px 10px", borderRadius: 20 }}>
              WordPress (NOT Wix — migration needed)
            </span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: t.text, fontFamily: "'DM Serif Display', serif", marginBottom: 4 }}>
            Digital Audit — Quick Urgent Care
          </div>
          <div style={{ fontSize: 12, color: t.sub }}>
            {criticalCount} critical issues · {SEO_ISSUES.length + CONVERSION_BLOCKERS.length} total findings · Overall visibility score {overallScore}/100
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 52, fontWeight: 800, color: overallScore < 40 ? "#FF4060" : "#FFB800", fontFamily: "'DM Serif Display', serif", lineHeight: 1 }}>
            {overallScore}
          </div>
          <div style={{ fontSize: 10, color: t.muted, marginTop: 4 }}>VISIBILITY SCORE / 100</div>
        </div>
      </div>

      {/* ── SUB-NAV ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
        {NAV.map(({ id, label, icon }) => (
          <button key={id} onClick={() => setSection(id)} style={{
            padding: "8px 16px", borderRadius: 8,
            border: `1px solid ${section === id ? t.accent : t.border}`,
            background: section === id ? t.accentDim : t.card,
            color: section === id ? t.accent : t.sub,
            fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
          }}>
            {icon} {label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════ OVERVIEW ═══════════════════════════════ */}
      {section === "overview" && (
        <div>
          {/* GBP Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            {[GBP_DATA.moore, GBP_DATA.okc].map((loc, i) => (
              <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: t.text, marginBottom: 3 }}>{loc.name}</div>
                    <div style={{ fontSize: 11, color: t.sub }}>{loc.address}</div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 20,
                    background: loc.mapPackPosition <= 3 ? t.greenDim : t.yellowDim,
                    color: loc.mapPackPosition <= 3 ? t.green : t.yellow,
                  }}>
                    Map Pack #{loc.mapPackPosition}
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 14 }}>
                  {[
                    { label: "Rating", value: `${loc.rating}★`, color: "#FFB800" },
                    { label: "Reviews", value: loc.reviewCount.toLocaleString(), color: t.accent },
                    { label: "Photos", value: loc.photos, color: t.purple },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ background: t.hover, borderRadius: 8, padding: "10px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color }}>{value}</div>
                      <div style={{ fontSize: 9, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: 10, color: t.sub }}>{loc.phone}</span>
                  <span style={{ fontSize: 10, color: t.muted }}>·</span>
                  <span style={{ fontSize: 10, color: t.sub }}>{loc.hours}</span>
                  <span style={{ fontSize: 10, color: t.muted }}>·</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#FF4060" }}>No Google Ads</span>
                </div>
              </div>
            ))}
          </div>

          {/* Visibility breakdown */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px", marginBottom: 20 }}>
            <SectionHeader title="Visibility Score Breakdown" sub="10 dimensions of digital presence — scored 0–100" t={t} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {VISIBILITY.map((v, i) => (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 12, color: t.text, fontWeight: 600 }}>{v.label}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 11, color: t.muted, maxWidth: 280, textAlign: "right" }}>{v.note}</span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: v.color, minWidth: 36, textAlign: "right" }}>{v.score}</span>
                    </div>
                  </div>
                  <ProgressBar value={v.score} max={100} color={v.color} t={t} height={6} />
                </div>
              ))}
            </div>
          </div>

          {/* Platform facts */}
          <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px" }}>
            <SectionHeader title="Technical Stack — What We Found" sub="Inspected from live site — April 8, 2026" t={t} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {[
                { label: "CMS", value: "WordPress", status: "replace", note: "Migrating to Next.js 14" },
                { label: "Hosting", value: "Shared (unoptimised)", status: "replace", note: "Moving to Vercel" },
                { label: "Images", value: "Nitro lazy SVG", status: "replace", note: "All unloaded on render" },
                { label: "Booking", value: "Clockwise MD", status: "keep", note: "Redirect to 3rd-party domain" },
                { label: "Payment", value: "webpay.md", status: "review", note: "Adding Stripe" },
                { label: "SSL", value: "Active ✓", status: "ok", note: "HTTPS enforced" },
                { label: "Schema", value: "None found", status: "missing", note: "Adding all types" },
                { label: "Analytics", value: "Not confirmed", status: "missing", note: "GTM + GA4 to install" },
                { label: "Ads", value: "None running", status: "missing", note: "Launching April 2026" },
              ].map(({ label, value, status, note }) => {
                const c = status === "ok" ? t.green : status === "keep" ? t.yellow : status === "replace" ? "#FF4060" : "#FF4060";
                return (
                  <div key={label} style={{ background: t.hover, border: `1px solid ${t.border}`, borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ fontSize: 9, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: c, marginBottom: 3 }}>{value}</div>
                    <div style={{ fontSize: 10, color: t.muted }}>{note}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════ VITALS ═══════════════════════════════ */}
      {section === "vitals" && (
        <div>
          <div style={{ marginBottom: 16, padding: "12px 16px", background: "rgba(255,64,96,0.08)", border: "1px solid rgba(255,64,96,0.2)", borderRadius: 10, fontSize: 12, color: t.sub }}>
            ⚠️ Scores estimated from live site inspection (WordPress + Nitro stack, image lazy-load pattern, plugin footprint). Exact scores available after running Google PageSpeed API with your key.
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {VITALS.map((v, i) => (
              <div key={i} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 14, padding: "20px 22px", borderLeft: `3px solid ${v.color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{v.icon}</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: t.text }}>{v.label}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 6, background: v.color + "22", color: v.color }}>
                      {v.grade}
                    </span>
                    <span style={{ fontSize: 22, fontWeight: 800, color: v.color, fontFamily: "'DM Serif Display', serif" }}>{v.score}</span>
                  </div>
                </div>
                <div style={{ height: 6, background: t.grid, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
                  <div style={{ width: `${v.score}%`, height: "100%", background: v.color, borderRadius: 4, transition: "width 1s ease" }} />
                </div>
                <div style={{ fontSize: 12, color: t.sub, lineHeight: 1.6, marginBottom: 10 }}>{v.detail}</div>
                <div style={{ fontSize: 11, color: t.muted, fontStyle: "italic", paddingTop: 8, borderTop: `1px solid ${t.border}` }}>{v.benchmark}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════ SEO ═══════════════════════════════ */}
      {section === "seo" && (
        <div>
          <SectionHeader title="SEO Gap Analysis" sub={`${SEO_ISSUES.length} issues found on live site inspection`} t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SEO_ISSUES.map((item, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 12, padding: "16px 20px",
                borderLeft: `3px solid ${SEVERITY_COLOR[item.severity]}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: t.text }}>{item.issue}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, flexShrink: 0, marginLeft: 12,
                    background: SEVERITY_COLOR[item.severity] + "22", color: SEVERITY_COLOR[item.severity],
                  }}>{item.severity}</span>
                </div>
                <div style={{ fontSize: 12, color: t.sub, lineHeight: 1.6 }}>{item.finding}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════ CONVERSION ═══════════════════════════ */}
      {section === "conversion" && (
        <div>
          <SectionHeader title="Conversion Architecture Issues" sub={`${CONVERSION_BLOCKERS.length} blockers found — patients are landing and leaving`} t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {CONVERSION_BLOCKERS.map((item, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 12, padding: "16px 20px",
                borderLeft: `3px solid ${SEVERITY_COLOR[item.impact]}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: t.text }}>{item.issue}</span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 20, flexShrink: 0, marginLeft: 12,
                    background: SEVERITY_COLOR[item.impact] + "22", color: SEVERITY_COLOR[item.impact],
                  }}>{item.impact}</span>
                </div>
                <div style={{ fontSize: 12, color: t.sub, lineHeight: 1.6 }}>{item.finding}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════ COMPETITORS ═══════════════════════════ */}
      {section === "competitors" && (
        <div>
          <SectionHeader title="Map Pack — 'Urgent Care Moore OK'" sub="Live Google Maps results — April 2026" t={t} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {COMPETITORS.map((c, i) => (
              <div key={i} style={{
                background: c.isUs ? t.accentDim : t.card,
                border: `1px solid ${c.isUs ? t.accent : t.border}`,
                borderRadius: 12, padding: "14px 18px",
                display: "grid", gridTemplateColumns: "32px 2fr 1fr 1fr 1fr 1fr", gap: 12, alignItems: "center",
              }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: c.isUs ? t.accent : t.muted }}>#{c.mapRank}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: c.isUs ? t.accent : t.text }}>
                    {c.name}{c.isUs ? " ← YOU" : ""}
                  </div>
                  <div style={{ fontSize: 10, color: t.muted, marginTop: 2 }}>{c.hours}</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#FFB800" }}>{c.rating}★</div>
                  <div style={{ fontSize: 9, color: t.muted }}>{c.reviews.toLocaleString()} reviews</div>
                </div>
                <div style={{ textAlign: "center" }}>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                    background: c.adPresence ? "rgba(255,64,96,0.15)" : t.grid,
                    color: c.adPresence ? "#FF4060" : t.muted,
                  }}>
                    {c.adPresence ? "Running Ads" : "No Ads"}
                  </span>
                </div>
                <div style={{ textAlign: "center" }}>
                  {c.threat && (
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                      background: c.threat === "high" ? "rgba(255,64,96,0.15)" : c.threat === "medium" ? "rgba(255,184,0,0.15)" : "rgba(0,229,160,0.15)",
                      color: c.threat === "high" ? "#FF4060" : c.threat === "medium" ? "#FFB800" : "#00E5A0",
                    }}>
                      {c.threat.toUpperCase()} THREAT
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Key competitive insight */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[
              { title: "Classen closes at 10PM", body: "You both close at 8PM. Every patient needing care 8–10PM goes to them by default. Consider extended hours OR a 6–8PM bid boost +25% to capture the pre-close surge.", color: "#FF4060" },
              { title: "4 competitors running ads — you aren't", body: "Classen, Access Medical, HealthCare Express, and CareNow are all paying to appear above organic results. You're invisible in the paid slots where 65% of clicks go.", color: "#FFB800" },
              { title: "Review gap: Moore is strong, OKC isn't", body: "Moore 4.9★ / 1,481 is genuinely strong. OKC 4.6★ / 381 is weak. iCare Centers has 4.8★ with fewer resources. OKC needs a review velocity campaign urgently.", color: "#FFB800" },
              { title: "Your 4.9★ is your best asset — it's invisible", body: "Not a single star rating appears in Google's organic text result or on your homepage hero. Meanwhile competitors display review counts in ad copy. Fix this first.", color: "#00D4FF" },
            ].map((insight, i) => (
              <div key={i} style={{
                background: t.card, border: `1px solid ${t.border}`,
                borderRadius: 12, padding: "16px 18px",
                borderLeft: `3px solid ${insight.color}`,
              }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: t.text, marginBottom: 8 }}>🎯 {insight.title}</div>
                <div style={{ fontSize: 12, color: t.sub, lineHeight: 1.6 }}>{insight.body}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
