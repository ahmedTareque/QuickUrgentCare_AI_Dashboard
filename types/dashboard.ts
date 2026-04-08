// ─── Sapiens Station · QuickUrgentCare Dashboard Types ───────────────────

export type ThemeKey = "dark" | "light";

export interface Theme {
  bg: string;
  panel: string;
  card: string;
  border: string;
  hover: string;
  text: string;
  sub: string;
  muted: string;
  accent: string;
  accentDim: string;
  green: string;
  greenDim: string;
  red: string;
  redDim: string;
  yellow: string;
  yellowDim: string;
  purple: string;
  purpleDim: string;
  grid: string;
  tag: string;
}

export interface TrendPoint {
  d: string;
  clicks: number;
  impr: number;
  conv: number;
  spend: number;
  calls: number;
  dir: number;
  roi: number;
}

export interface LocationStat {
  name: string;
  clicks: number;
  calls: number;
  dir: number;
  spend: number;
  revenue: number;
  patients: number;
  ctr: number;
  cpc: number;
  qs: number;
}

export interface KeywordRow {
  kw: string;
  clicks: number;
  ctr: number;
  cpc: number;
  conv: number;
  qs: number;
}

export interface CompetitorRow {
  name: string;
  share: number;
  cpc: number;
  qs: number;
  rank: number;
}

export interface RadarPoint {
  metric: string;
  QuickUC: number;
  GoHealth: number;
  CareNow: number;
}

export interface CallHour {
  hour: string;
  calls: number;
}

export interface AgentLog {
  time: string;
  agent: string;
  action: string;
  status: "success" | "pending" | "warning";
}

export interface DeviceSlice {
  name: string;
  value: number;
  color: string;
}

export interface FunnelStep {
  stage: string;
  value: number;
  pct: number;
}

export interface QualityScore {
  label: string;
  score: number;
  max: number;
}

export interface AgentStatus {
  name: string;
  desc: string;
  status: "active" | "pending";
  runs: number;
  saved: string;
}

export interface AIValue {
  label: string;
  value: string;
  color: string;
  sub: string;
}

export interface Opportunity {
  title: string;
  action: string;
  impact: string;
  color: string;
}

export type TabKey = "overview" | "campaigns" | "calls" | "competitors" | "current status" | "website audit" | "predictive" | "month 1";

// ─── Month 1 Types ────────────────────────────────────────────────────────
export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface KanbanTask {
  id: string;
  title: string;
  desc: string;
  owner: string;
  hrs: number;
  priority: "high" | "medium" | "low";
  tag: string;
  tagColor: string;
  checklist?: ChecklistItem[];
}

export interface KanbanColumn {
  id: string;
  label: string;
  color: string;
  tasks: KanbanTask[];
}

export interface Phase {
  id: string;
  num: number;
  title: string;
  days: string;
  color: string;
  icon: string;
  totalHrs: number;
  completedHrs: number;
  desc: string;
  deliverables: string[];
}
export type LocationFilter = "All" | "Moore" | "OKC";
