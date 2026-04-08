"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DndContext, DragEndEvent, DragOverlay, DragStartEvent,
  PointerSensor, useSensor, useSensors, closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext, useSortable, verticalListSortingStrategy, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import type { Theme, KanbanTask, KanbanColumn, Phase } from "@/types/dashboard";

// ─── DATA ──────────────────────────────────────────────────────────────────

const PHASES: Phase[] = [
  {
    id: "p1", num: 1, title: "Access & Kickoff", days: "Days 1–2", icon: "🔑",
    color: "#A78BFA", totalHrs: 9, completedHrs: 9,
    desc: "Collect all credentials, brand assets, and record the Day 1 baseline before any build work begins.",
    deliverables: ["All platform logins received", "Brand asset package complete", "Day 1 baseline snapshot signed off", "Kickoff call completed"],
  },
  {
    id: "p2", num: 2, title: "Website Build", days: "Days 3–14", icon: "🌐",
    color: "#00D4FF", totalHrs: 56, completedHrs: 38,
    desc: "Full Next.js 14 rebuild on Vercel with Sanity CMS — homepage, 2 location pages, 6 service pages, 4 SEO landing pages.",
    deliverables: ["Next.js + Sanity CMS live on Vercel", "Homepage (12 sections)", "Moore & OKC location pages", "6 service pages + 4 SEO pages", "Schema markup on all pages"],
  },
  {
    id: "p3", num: 3, title: "Tracking & Ads", days: "Days 9–15", icon: "📊",
    color: "#FFB800", totalHrs: 43, completedHrs: 12,
    desc: "GTM + GA4 + CallRail measurement stack, then full Google Ads campaign architecture across both locations.",
    deliverables: ["GTM + GA4 + conversion events live", "Search Console linked", "CallRail numbers per location", "2-location campaign architecture", "18 ads + all extensions ready"],
  },
  {
    id: "p4", num: 4, title: "QA & Launch", days: "Days 15–30", icon: "🚀",
    color: "#00E5A0", totalHrs: 49, completedHrs: 0,
    desc: "Full QA, two client review rounds, DNS go-live, ads activation, and 30-day stabilization monitoring.",
    deliverables: ["Internal QA passed", "Client review rounds 1 + 2 complete", "Site + ads go-live", "Conversion events verified live", "30-day monitoring active"],
  },
];

let taskIdCounter = 100;
const newId = () => `t${++taskIdCounter}`;

const INITIAL_COLUMNS: KanbanColumn[] = [
  {
    id: "todo", label: "To Do", color: "#7A8BAA",
    tasks: [
      { id: "t1", title: "Build OKC location page", desc: "Address, hours, map embed, click-to-call, schema markup for 1421 NW 122nd St", owner: "Frontend/SEO", hrs: 6, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c1", text: "Map embed verified", done: false }, { id: "c2", text: "Click-to-call tested", done: false }, { id: "c3", text: "Schema validated", done: false }] },
      { id: "t2", title: "6 service page builds", desc: "X-Ray, Vaccinations, Drug Testing, Physicals, Occ. Med, Lab Testing — each with CTAs, FAQs, internal links", owner: "Frontend/Copy", hrs: 16, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c4", text: "All 6 pages published", done: false }, { id: "c5", text: "Internal linking done", done: false }] },
      { id: "t3", title: "4 local SEO landing pages", desc: "City + service combos: /urgent-care-moore-ok, /urgent-care-oklahoma-city, /walk-in-clinic-moore-ok, /urgent-care-open-now-moore", owner: "SEO/Frontend", hrs: 10, priority: "medium", tag: "SEO", tagColor: "#A78BFA", checklist: [{ id: "c6", text: "Pages index-ready", done: false }, { id: "c7", text: "Keywords mapped", done: false }] },
      { id: "t4", title: "Google Ads campaign architecture", desc: "2 location campaigns, 6 ad groups, 30 keywords researched, 50+ negatives, shared negative list", owner: "Growth", hrs: 10, priority: "high", tag: "Ads", tagColor: "#FFB800", checklist: [{ id: "c8", text: "Campaign structure built", done: false }, { id: "c9", text: "Negative list ready", done: false }, { id: "c10", text: "Geo targeting set", done: false }] },
      { id: "t5", title: "Write 18 ad copy variants", desc: "3 variants per ad group + all extensions: call, location, sitelink, callout, structured snippet", owner: "Growth/Copy", hrs: 8, priority: "high", tag: "Ads", tagColor: "#FFB800", checklist: [{ id: "c11", text: "18 ads written", done: false }, { id: "c12", text: "All extensions configured", done: false }] },
    ],
  },
  {
    id: "inprogress", label: "In Progress", color: "#FFB800",
    tasks: [
      { id: "t8", title: "Homepage build", desc: "12-section conversion layout: hero, trust signals, services, locations, booking CTA, reviews, FAQ", owner: "Frontend/Copy", hrs: 12, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c13", text: "12 sections complete", done: true }, { id: "c14", text: "CTAs functional", done: false }, { id: "c15", text: "Mobile responsive", done: false }] },
      { id: "t9", title: "Global layout system", desc: "Header, footer, mobile-first nav, responsive shell, DM Sans + brand colors", owner: "Frontend", hrs: 8, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c16", text: "Header/footer built", done: true }, { id: "c17", text: "Mobile nav working", done: true }] },
      { id: "t10", title: "GTM + GA4 + conversion events", desc: "Install tags, define events: phone calls, direction clicks, booking, form submits", owner: "Analytics", hrs: 8, priority: "high", tag: "Tracking", tagColor: "#FF6B6B", checklist: [{ id: "c18", text: "GTM container live", done: true }, { id: "c19", text: "GA4 events firing", done: false }] },
      { id: "t12", title: "Sanity CMS foundation", desc: "Content schemas, author roles, draft/publish workflow for client self-editing", owner: "Frontend/CMS", hrs: 8, priority: "high", tag: "CMS", tagColor: "#A78BFA", checklist: [{ id: "c20", text: "Schemas defined", done: true }, { id: "c21", text: "Client roles set", done: false }] },
    ],
  },
  {
    id: "review", label: "In Review", color: "#00D4FF",
    tasks: [
      { id: "t13", title: "Moore location page", desc: "2212 N Broadway Ave — address, hours 7AM–8PM, map embed, click-to-call (405) 285-7222, schema", owner: "Frontend/SEO", hrs: 6, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c22", text: "Live on preview URL", done: true }, { id: "c23", text: "Mobile tested", done: true }, { id: "c24", text: "Client feedback received", done: false }] },
      { id: "t14", title: "Technical SEO + schema", desc: "LocalBusiness, FAQ, MedicalClinic structured data — validated in Google Rich Results Test", owner: "SEO", hrs: 8, priority: "high", tag: "SEO", tagColor: "#A78BFA", checklist: [{ id: "c25", text: "Schema passes validation", done: true }, { id: "c26", text: "Sitemap submitted", done: false }] },
    ],
  },
  {
    id: "done", label: "Done", color: "#00E5A0",
    tasks: [
      { id: "t15", title: "Project access collection", desc: "Google Ads, GA4, GTM, GBP, Search Console, DNS, brand assets — all received", owner: "PM", hrs: 3.5, priority: "high", tag: "Setup", tagColor: "#00E5A0", checklist: [{ id: "c27", text: "All logins received", done: true }, { id: "c28", text: "POC confirmed", done: true }] },
      { id: "t16", title: "Day 1 baseline snapshot", desc: "Maps rankings, calls ~20/mo, website speed score 21/100, 180 reviews, organic traffic recorded", owner: "SEO/Growth", hrs: 2.5, priority: "high", tag: "Setup", tagColor: "#00E5A0", checklist: [{ id: "c29", text: "Baseline doc signed off", done: true }] },
      { id: "t17", title: "Brand & content inputs", desc: "High-res logos, brand colors (#006EFF primary), tone guide, Moore + OKC business details confirmed", owner: "Client/PM", hrs: 3, priority: "high", tag: "Setup", tagColor: "#00E5A0", checklist: [{ id: "c30", text: "Assets received", done: true }, { id: "c31", text: "Approved for build", done: true }] },
      { id: "t18", title: "Dev environment + repo", desc: "Next.js 14, TypeScript, Tailwind CSS, Vercel project, GitHub repo — all initialized", owner: "Frontend", hrs: 6, priority: "high", tag: "Website", tagColor: "#00D4FF", checklist: [{ id: "c32", text: "Vercel deploy live", done: true }, { id: "c33", text: "Repo structure set", done: true }] },
    ],
  },
];

const BURN_DATA = [
  { day: "D1",  planned: 9,   actual: 9   },
  { day: "D4",  planned: 22,  actual: 20  },
  { day: "D7",  planned: 38,  actual: 34  },
  { day: "D10", planned: 55,  actual: 48  },
  { day: "D14", planned: 75,  actual: 59  },
  { day: "D18", planned: 98,  actual: null },
  { day: "D22", planned: 120, actual: null },
  { day: "D26", planned: 142, actual: null },
  { day: "D30", planned: 157, actual: null },
];

const PRIORITY_COLOR: Record<string, string> = { high: "#FF4060", medium: "#FFB800", low: "#00E5A0" };

// ─── ADD / EDIT TASK MODAL ─────────────────────────────────────────────────

interface TaskFormData {
  title: string;
  desc: string;
  owner: string;
  hrs: number;
  priority: "high" | "medium" | "low";
  tag: string;
  tagColor: string;
}

const TAG_OPTIONS = [
  { label: "Website",  color: "#00D4FF" },
  { label: "SEO",      color: "#A78BFA" },
  { label: "Ads",      color: "#FFB800" },
  { label: "Tracking", color: "#FF6B6B" },
  { label: "CMS",      color: "#A78BFA" },
  { label: "Setup",    color: "#00E5A0" },
  { label: "QA",       color: "#FF9040" },
];

function TaskFormModal({
  t, initial, columnId, columns,
  onSave, onClose, onDelete,
}: {
  t: Theme;
  initial: KanbanTask | null;
  columnId: string;
  columns: KanbanColumn[];
  onSave: (data: TaskFormData, colId: string, taskId?: string) => void;
  onClose: () => void;
  onDelete: (taskId: string) => void;
}) {
  const isEdit = !!initial;
  const [form, setForm] = useState<TaskFormData>({
    title: initial?.title ?? "",
    desc:  initial?.desc  ?? "",
    owner: initial?.owner ?? "",
    hrs:   initial?.hrs   ?? 4,
    priority: initial?.priority ?? "medium",
    tag:   initial?.tag   ?? "Website",
    tagColor: initial?.tagColor ?? "#00D4FF",
  });
  const [colId, setColId] = useState(columnId);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const inputStyle = {
    width: "100%", padding: "9px 12px", borderRadius: 8,
    border: `1px solid ${t.border}`, background: t.card,
    color: t.text, fontSize: 12, outline: "none",
    boxSizing: "border-box" as const,
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 300, backdropFilter: "blur(6px)" }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93 }}
        transition={{ type: "spring", damping: 26, stiffness: 300 }}
        style={{
          position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
          width: 480, background: t.panel, borderRadius: 18,
          border: `1px solid ${t.border}`, zIndex: 301, padding: 28,
          maxHeight: "85vh", overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: t.text }}>
            {isEdit ? "Edit Task" : "Add New Task"}
          </div>
          <button onClick={onClose} style={{ background: t.grid, border: "none", borderRadius: 8, color: t.sub, width: 30, height: 30, cursor: "pointer", fontSize: 14 }}>✕</button>
        </div>

        {/* Title */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Task title *</label>
          <input style={inputStyle} value={form.title} placeholder="e.g. Build Moore location page"
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>

        {/* Desc */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Description</label>
          <textarea style={{ ...inputStyle, minHeight: 72, resize: "vertical" as const, fontFamily: "inherit" }}
            value={form.desc} placeholder="What needs to happen..."
            onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          {/* Owner */}
          <div>
            <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Owner</label>
            <input style={inputStyle} value={form.owner} placeholder="Frontend/SEO"
              onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} />
          </div>
          {/* Hours */}
          <div>
            <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Est. Hours</label>
            <input style={inputStyle} type="number" min={0.5} step={0.5} value={form.hrs}
              onChange={e => setForm(f => ({ ...f, hrs: parseFloat(e.target.value) || 1 }))} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
          {/* Priority */}
          <div>
            <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Priority</label>
            <select style={{ ...inputStyle, cursor: "pointer" }} value={form.priority}
              onChange={e => setForm(f => ({ ...f, priority: e.target.value as "high"|"medium"|"low" }))}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          {/* Column */}
          <div>
            <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>Column</label>
            <select style={{ ...inputStyle, cursor: "pointer" }} value={colId}
              onChange={e => setColId(e.target.value)}>
              {columns.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>

        {/* Tag */}
        <div style={{ marginBottom: 22 }}>
          <label style={{ fontSize: 10, color: t.muted, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 8 }}>Tag</label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const }}>
            {TAG_OPTIONS.map(opt => (
              <button key={opt.label} onClick={() => setForm(f => ({ ...f, tag: opt.label, tagColor: opt.color }))}
                style={{
                  padding: "4px 12px", borderRadius: 20, border: `1.5px solid ${form.tag === opt.label ? opt.color : t.border}`,
                  background: form.tag === opt.label ? opt.color + "22" : "transparent",
                  color: form.tag === opt.label ? opt.color : t.sub,
                  fontSize: 11, fontWeight: 700, cursor: "pointer",
                }}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 10 }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => { if (form.title.trim()) onSave(form, colId, initial?.id); }}
            disabled={!form.title.trim()}
            style={{
              flex: 1, padding: "11px", borderRadius: 10, border: "none",
              background: form.title.trim() ? `linear-gradient(135deg, ${t.accent}, ${t.purple})` : t.grid,
              color: form.title.trim() ? "#fff" : t.muted,
              fontWeight: 800, fontSize: 13, cursor: form.title.trim() ? "pointer" : "not-allowed",
            }}>
            {isEdit ? "Save Changes" : "Add Task"}
          </motion.button>

          {isEdit && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => confirmDelete ? onDelete(initial!.id) : setConfirmDelete(true)}
              style={{
                padding: "11px 18px", borderRadius: 10,
                border: `1px solid ${confirmDelete ? t.red : t.border}`,
                background: confirmDelete ? t.redDim : "transparent",
                color: confirmDelete ? t.red : t.sub,
                fontWeight: 700, fontSize: 12, cursor: "pointer",
              }}>
              {confirmDelete ? "Confirm Delete" : "Delete"}
            </motion.button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── TASK DRAWER ──────────────────────────────────────────────────────────

function TaskDrawer({
  task, t, onClose, onEdit, onChecklistToggle,
}: {
  task: KanbanTask | null;
  t: Theme;
  onClose: () => void;
  onEdit: (task: KanbanTask) => void;
  onChecklistToggle: (taskId: string, checkId: string) => void;
}) {
  return (
    <AnimatePresence>
      {task && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, backdropFilter: "blur(4px)" }}
          />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            style={{
              position: "fixed", right: 0, top: 0, bottom: 0, width: 420,
              background: t.panel, borderLeft: `1px solid ${t.border}`,
              zIndex: 201, overflowY: "auto", padding: 32,
            }}
          >
            <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, background: t.grid, border: "none", borderRadius: 8, color: t.sub, width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>

            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: task.tagColor + "22", color: task.tagColor }}>{task.tag}</span>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: PRIORITY_COLOR[task.priority] + "22", color: PRIORITY_COLOR[task.priority] }}>
                {task.priority.toUpperCase()}
              </span>
            </div>

            <div style={{ fontSize: 20, fontWeight: 800, color: t.text, lineHeight: 1.3, marginBottom: 10 }}>{task.title}</div>
            <div style={{ fontSize: 13, color: t.sub, lineHeight: 1.7, marginBottom: 24 }}>{task.desc}</div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
              {[
                { label: "Owner", value: task.owner },
                { label: "Estimate", value: `${task.hrs}h` },
                { label: "Priority", value: task.priority },
                { label: "Tag", value: task.tag },
              ].map(({ label, value }) => (
                <div key={label} style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 10, color: t.muted, textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Checklist — fully interactive */}
            {task.checklist && task.checklist.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: t.sub, textTransform: "uppercase" as const, letterSpacing: "0.07em" }}>
                    Checklist
                  </div>
                  <span style={{ fontSize: 10, color: t.muted }}>
                    {task.checklist.filter(c => c.done).length}/{task.checklist.length} done
                  </span>
                </div>
                {/* Progress bar */}
                <div style={{ height: 4, background: t.grid, borderRadius: 4, overflow: "hidden", marginBottom: 12 }}>
                  <motion.div
                    animate={{ width: `${(task.checklist.filter(c => c.done).length / task.checklist.length) * 100}%` }}
                    style={{ height: "100%", background: t.green, borderRadius: 4 }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {task.checklist.map((item) => (
                    <motion.div
                      key={item.id}
                      whileHover={{ x: 2 }}
                      onClick={() => onChecklistToggle(task.id, item.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: 10, fontSize: 12,
                        color: item.done ? t.muted : t.text,
                        textDecoration: item.done ? "line-through" : "none",
                        cursor: "pointer", padding: "6px 8px", borderRadius: 8,
                        background: "transparent", transition: "background 0.15s",
                      }}
                    >
                      <motion.div
                        animate={{
                          background: item.done ? t.green : "transparent",
                          borderColor: item.done ? t.green : t.border,
                        }}
                        style={{
                          width: 18, height: 18, borderRadius: 5,
                          border: `1.5px solid`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {item.done && <span style={{ fontSize: 10, color: "#fff" }}>✓</span>}
                      </motion.div>
                      {item.text}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => onEdit(task)}
              style={{
                width: "100%", padding: "12px", borderRadius: 10, border: "none",
                background: `linear-gradient(135deg, ${t.accent}, ${t.purple})`,
                color: "#fff", fontWeight: 800, fontSize: 13, cursor: "pointer",
              }}
            >
              Edit Task
            </motion.button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── PHASE MODAL ──────────────────────────────────────────────────────────

function PhaseModal({ phase, t, onClose }: { phase: Phase | null; t: Theme; onClose: () => void }) {
  return (
    <AnimatePresence>
      {phase && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 300, backdropFilter: "blur(6px)" }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            style={{
              position: "fixed", top: "50%", left: "50%",
              transform: "translate(-50%,-50%)",
              width: 520, background: t.panel, borderRadius: 20,
              border: `1px solid ${t.border}`, zIndex: 301,
              padding: 32, overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: phase.color + "20", filter: "blur(30px)" }} />
            <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, background: t.grid, border: "none", borderRadius: 8, color: t.sub, width: 32, height: 32, cursor: "pointer", fontSize: 14 }}>✕</button>
            <div style={{ fontSize: 36, marginBottom: 12 }}>{phase.icon}</div>
            <div style={{ fontSize: 11, color: phase.color, fontWeight: 700, marginBottom: 6 }}>PHASE {phase.num} · {phase.days}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: t.text, marginBottom: 10 }}>{phase.title}</div>
            <div style={{ fontSize: 13, color: t.sub, lineHeight: 1.7, marginBottom: 24 }}>{phase.desc}</div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: t.sub }}>Completion</span>
                <span style={{ fontSize: 13, fontWeight: 800, color: phase.color }}>
                  {Math.round((phase.completedHrs / phase.totalHrs) * 100)}% · {phase.completedHrs}h / {phase.totalHrs}h
                </span>
              </div>
              <div style={{ height: 8, background: t.grid, borderRadius: 6, overflow: "hidden" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(phase.completedHrs / phase.totalHrs) * 100}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  style={{ height: "100%", background: phase.color, borderRadius: 6 }}
                />
              </div>
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: "uppercase" as const, letterSpacing: "0.07em", marginBottom: 12 }}>Key Deliverables</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {phase.deliverables.map((d, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: t.text, padding: "8px 12px", background: t.card, borderRadius: 8, border: `1px solid ${t.border}` }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: phase.color, flexShrink: 0 }} />{d}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── SORTABLE TASK CARD ────────────────────────────────────────────────────

function TaskCard({ task, t, onClick, isDragging = false }: { task: KanbanTask; t: Theme; onClick: (task: KanbanTask) => void; isDragging?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } = useSortable({ id: task.id });
  const doneCount = task.checklist?.filter(c => c.done).length ?? 0;
  const totalCount = task.checklist?.length ?? 0;

  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, opacity: isSortableDragging ? 0.35 : 1 }} {...attributes} {...listeners}>
      <motion.div
        layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
        whileHover={{ y: -2, boxShadow: `0 8px 24px rgba(0,0,0,0.2)` }}
        onClick={(e) => { e.stopPropagation(); onClick(task); }}
        style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "12px 14px", cursor: isDragging ? "grabbing" : "pointer", position: "relative", overflow: "hidden" }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: PRIORITY_COLOR[task.priority], borderRadius: "12px 0 0 12px" }} />
        <div style={{ paddingLeft: 8 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: t.text, lineHeight: 1.4 }}>{task.title}</div>
            <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 20, whiteSpace: "nowrap" as const, background: task.tagColor + "22", color: task.tagColor, flexShrink: 0 }}>{task.tag}</span>
          </div>
          <div style={{ fontSize: 11, color: t.sub, marginBottom: 10, lineHeight: 1.5 }}>{task.desc}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 10, color: t.muted }}>{task.owner}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {totalCount > 0 && (
                <span style={{ fontSize: 9, color: t.sub }}>{doneCount}/{totalCount}</span>
              )}
              <div style={{ fontSize: 10, fontWeight: 700, color: t.sub, background: t.grid, borderRadius: 6, padding: "2px 7px" }}>{task.hrs}h</div>
            </div>
          </div>
          {totalCount > 0 && (
            <div style={{ height: 2, background: t.grid, borderRadius: 2, overflow: "hidden", marginTop: 8 }}>
              <div style={{ width: `${(doneCount / totalCount) * 100}%`, height: "100%", background: t.green }} />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── PHASE CARD ────────────────────────────────────────────────────────────

function PhaseCard({ phase, t, onClick }: { phase: Phase; t: Theme; onClick: (p: Phase) => void }) {
  const pct = Math.round((phase.completedHrs / phase.totalHrs) * 100);
  return (
    <motion.div whileHover={{ y: -3, boxShadow: `0 12px 32px rgba(0,0,0,0.18)` }} onClick={() => onClick(phase)}
      style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: "20px 22px", cursor: "pointer", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, borderRadius: "50%", background: phase.color + "18", filter: "blur(20px)", pointerEvents: "none" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ fontSize: 24 }}>{phase.icon}</div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: phase.color + "22", color: phase.color }}>{phase.days}</span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 800, color: t.text, marginBottom: 4 }}>Phase {phase.num} — {phase.title}</div>
      <div style={{ fontSize: 11, color: t.sub, marginBottom: 14, lineHeight: 1.5 }}>{phase.desc}</div>
      <div style={{ marginBottom: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <span style={{ fontSize: 10, color: t.muted }}>Progress</span>
          <span style={{ fontSize: 10, fontWeight: 700, color: phase.color }}>{pct}%</span>
        </div>
        <div style={{ height: 5, background: t.grid, borderRadius: 4, overflow: "hidden" }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
            style={{ height: "100%", background: phase.color, borderRadius: 4 }} />
        </div>
      </div>
      <div style={{ fontSize: 10, color: t.muted }}>{phase.completedHrs}h / {phase.totalHrs}h complete</div>
    </motion.div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────

export default function Month1Tab({ t }: { t: Theme }) {
  const [columns, setColumns] = useState<KanbanColumn[]>(INITIAL_COLUMNS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [viewTask, setViewTask] = useState<KanbanTask | null>(null);
  const [editTask, setEditTask] = useState<KanbanTask | null>(null);
  const [addToCol, setAddToCol] = useState<string | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);
  const [activeSection, setActiveSection] = useState<"overview" | "kanban">("overview");

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const allTasks = columns.flatMap(c => c.tasks);
  const findColumn = useCallback((taskId: string) => columns.find(c => c.tasks.some(t => t.id === taskId)), [columns]);
  const dragTask = activeId ? allTasks.find(t => t.id === activeId) : null;

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);
  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    if (!over) return;
    const fromCol = findColumn(active.id as string);
    const toCol = findColumn(over.id as string) ?? columns.find(c => c.id === over.id);
    if (!fromCol || !toCol) return;
    if (fromCol.id === toCol.id) {
      const oi = fromCol.tasks.findIndex(t => t.id === active.id);
      const ni = fromCol.tasks.findIndex(t => t.id === over.id);
      if (oi !== ni) setColumns(cols => cols.map(c => c.id === fromCol.id ? { ...c, tasks: arrayMove(c.tasks, oi, ni) } : c));
    } else {
      const task = fromCol.tasks.find(t => t.id === active.id)!;
      setColumns(cols => cols.map(c => {
        if (c.id === fromCol.id) return { ...c, tasks: c.tasks.filter(t => t.id !== active.id) };
        if (c.id === toCol.id) return { ...c, tasks: [...c.tasks, task] };
        return c;
      }));
    }
  };

  // CRUD handlers
  const handleSave = (data: TaskFormData, colId: string, taskId?: string) => {
    if (taskId) {
      // Edit — might change column
      const fromColId = columns.find(c => c.tasks.some(t => t.id === taskId))?.id;
      setColumns(cols => cols.map(c => {
        if (c.id === fromColId && c.id !== colId) return { ...c, tasks: c.tasks.filter(t => t.id !== taskId) };
        if (c.id === colId) {
          const exists = c.tasks.some(t => t.id === taskId);
          if (exists) return { ...c, tasks: c.tasks.map(t => t.id === taskId ? { ...t, ...data } : t) };
          // moved to new col
          const original = cols.flatMap(x => x.tasks).find(t => t.id === taskId)!;
          return { ...c, tasks: [...c.tasks, { ...original, ...data }] };
        }
        return c;
      }));
    } else {
      const newTask: KanbanTask = { id: newId(), ...data, checklist: [] };
      setColumns(cols => cols.map(c => c.id === colId ? { ...c, tasks: [...c.tasks, newTask] } : c));
    }
    setEditTask(null);
    setAddToCol(null);
  };

  const handleDelete = (taskId: string) => {
    setColumns(cols => cols.map(c => ({ ...c, tasks: c.tasks.filter(t => t.id !== taskId) })));
    setEditTask(null);
    setViewTask(null);
  };

  const handleChecklistToggle = (taskId: string, checkId: string) => {
    setColumns(cols => cols.map(c => ({
      ...c,
      tasks: c.tasks.map(t => t.id !== taskId ? t : {
        ...t,
        checklist: t.checklist?.map(ci => ci.id === checkId ? { ...ci, done: !ci.done } : ci),
      }),
    })));
    // Also update viewTask so drawer reflects change
    setViewTask(prev => prev?.id === taskId ? {
      ...prev,
      checklist: prev.checklist?.map(ci => ci.id === checkId ? { ...ci, done: !ci.done } : ci),
    } : prev);
  };

  const totalHrs = PHASES.reduce((s, p) => s + p.totalHrs, 0);
  const doneHrs  = PHASES.reduce((s, p) => s + p.completedHrs, 0);
  const doneTasks = columns.find(c => c.id === "done")?.tasks.length ?? 0;
  const overallPct = Math.round((doneHrs / totalHrs) * 100);

  const PHASE_RADIAL = PHASES.map(p => ({ name: p.title, value: Math.round((p.completedHrs / p.totalHrs) * 100), fill: p.color }));

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

      {/* ── HERO BANNER ── */}
      <div style={{ background: `linear-gradient(135deg, ${t.panel} 0%, ${t.card} 100%)`, border: `1px solid ${t.border}`, borderRadius: 20, padding: "28px 32px", marginBottom: 24, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: 60, width: 200, height: 200, borderRadius: "50%", background: "#A78BFA18", filter: "blur(40px)" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" as const, gap: 20 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: t.accent, background: t.accentDim, padding: "3px 10px", borderRadius: 20 }}>TIER 1 · MONTH 1 · APRIL 2026</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: "#00E5A0", background: "#00E5A022", padding: "3px 10px", borderRadius: 20 }}>IN PROGRESS</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: t.text, fontFamily: "'DM Serif Display', serif", marginBottom: 6 }}>Foundation Build</div>
            <div style={{ fontSize: 13, color: t.sub, maxWidth: 520 }}>Website rebuild, Google Ads architecture, and full tracking stack — built from scratch and launched in 30 days.</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ position: "relative", width: 90, height: 90 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius={28} outerRadius={44} data={[{ value: overallPct, fill: t.accent }]} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={4} background={{ fill: t.grid }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: t.text }}>{overallPct}%</div>
                <div style={{ fontSize: 8, color: t.muted }}>done</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Hours", val: `${doneHrs}/${totalHrs}h`, color: t.accent },
                { label: "Tasks", val: `${doneTasks}/${allTasks.length}`, color: "#00E5A0" },
              ].map(({ label, val, color }) => (
                <div key={label} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
                  <span style={{ fontSize: 11, color: t.muted }}>{label}:</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: t.text }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 20, background: t.grid, borderRadius: 10, padding: 3, width: "fit-content" }}>
          {(["overview", "kanban"] as const).map(s => (
            <motion.button key={s} onClick={() => setActiveSection(s)} whileTap={{ scale: 0.97 }}
              style={{ padding: "6px 18px", borderRadius: 8, border: "none", cursor: "pointer", background: activeSection === s ? t.card : "transparent", color: activeSection === s ? t.text : t.muted, fontSize: 11, fontWeight: 700, textTransform: "capitalize" as const }}>
              {s === "overview" ? "📊 Phase Overview" : "🗂 Kanban Board"}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeSection === "overview" ? (
          <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {/* Phase cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
              {PHASES.map((phase, i) => (
                <motion.div key={phase.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                  <PhaseCard phase={phase} t={t} onClick={setSelectedPhase} />
                </motion.div>
              ))}
            </div>

            {/* Charts row */}
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: "22px 24px" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: t.text, marginBottom: 4 }}>Hour Burn-Down</div>
                <div style={{ fontSize: 11, color: t.sub, marginBottom: 20 }}>Planned vs actual hours consumed</div>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={BURN_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
                    <defs>
                      <linearGradient id="gPlanned" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={t.accent} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={t.accent} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00E5A0" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#00E5A0" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fontSize: 9, fill: t.muted }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: t.muted }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 11 }} />
                    <Area type="monotone" dataKey="planned" name="Planned" stroke={t.accent} strokeWidth={2} fill="url(#gPlanned)" strokeDasharray="5 3" dot={false} />
                    <Area type="monotone" dataKey="actual" name="Actual" stroke="#00E5A0" strokeWidth={2.5} fill="url(#gActual)" dot={{ r: 3, fill: "#00E5A0" }} connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: "22px 24px" }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: t.text, marginBottom: 4 }}>Phase Completion</div>
                <div style={{ fontSize: 11, color: t.sub, marginBottom: 16 }}>Hours complete per phase</div>
                <ResponsiveContainer width="100%" height={150}>
                  <RadialBarChart innerRadius={18} outerRadius={62} data={PHASE_RADIAL} startAngle={90} endAngle={-270}>
                    <RadialBar dataKey="value" cornerRadius={4} background={{ fill: t.grid }} label={false} />
                    <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 11 }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 4 }}>
                  {PHASES.map(p => (
                    <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 10, color: t.sub, flex: 1 }}>Ph{p.num} {p.title}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: p.color }}>{Math.round((p.completedHrs / p.totalHrs) * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hours bar + timeline */}
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: "22px 24px", marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: t.text, marginBottom: 4 }}>Hours by Phase</div>
              <div style={{ fontSize: 11, color: t.sub, marginBottom: 20 }}>Estimated vs completed</div>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={PHASES.map(p => ({ name: `Ph${p.num}`, total: p.totalHrs, done: p.completedHrs }))} margin={{ top: 0, right: 0, bottom: 0, left: -20 }} barGap={4}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: t.muted }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: t.muted }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, fontSize: 11 }} />
                  <Bar dataKey="total" name="Total" radius={[4, 4, 0, 0]} fill={t.grid} />
                  <Bar dataKey="done" name="Done" radius={[4, 4, 0, 0]}>
                    {PHASES.map(p => <Cell key={p.id} fill={p.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Gantt */}
            <div style={{ background: t.card, border: `1px solid ${t.border}`, borderRadius: 16, padding: "22px 24px" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: t.text, marginBottom: 16 }}>30-Day Timeline</div>
              <div style={{ overflowX: "auto" }}>
                <div style={{ display: "flex", gap: 0, marginBottom: 12, minWidth: 600 }}>
                  {Array.from({ length: 30 }, (_, i) => (
                    <div key={i} style={{ flex: 1, textAlign: "center", fontSize: 8, color: i + 1 <= 14 ? t.sub : t.muted, fontWeight: (i + 1) % 5 === 0 ? 700 : 400 }}>{i + 1}</div>
                  ))}
                </div>
                {[{ phase: PHASES[0], start: 0, span: 2 }, { phase: PHASES[1], start: 2, span: 12 }, { phase: PHASES[2], start: 8, span: 7 }, { phase: PHASES[3], start: 14, span: 16 }].map(({ phase, start, span }) => (
                  <div key={phase.id} style={{ position: "relative", height: 32, marginBottom: 8, minWidth: 600 }}>
                    <div style={{ position: "absolute", inset: "50% 0 auto", height: 1, background: t.grid, transform: "translateY(-50%)" }} />
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(span / 30) * 100}%` }} transition={{ duration: 1, delay: 0.1, ease: "easeOut" }}
                      style={{ position: "absolute", left: `${(start / 30) * 100}%`, top: "50%", transform: "translateY(-50%)", height: 20, borderRadius: 6, background: phase.color + "33", border: `1.5px solid ${phase.color}66`, overflow: "hidden" }}>
                      <div style={{ position: "absolute", inset: 0, width: `${(phase.completedHrs / phase.totalHrs) * 100}%`, background: phase.color + "55" }} />
                    </motion.div>
                    <div style={{ position: "absolute", left: `${(start / 30) * 100 + 0.5}%`, top: "50%", transform: "translateY(-50%)", fontSize: 9, fontWeight: 700, color: phase.color, paddingLeft: 6, pointerEvents: "none", whiteSpace: "nowrap" as const }}>
                      Ph{phase.num} {phase.title}
                    </div>
                  </div>
                ))}
                <div style={{ position: "absolute", display: "none" }} />
              </div>
            </div>
          </motion.div>

        ) : (
          /* ── KANBAN ── */
          <motion.div key="kanban" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {/* Stats strip */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              {columns.map(col => {
                const hrs = col.tasks.reduce((s, t) => s + t.hrs, 0);
                return (
                  <div key={col.id} style={{ flex: 1, background: t.card, border: `1px solid ${t.border}`, borderRadius: 12, padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: col.color }} />
                      <span style={{ fontSize: 10, fontWeight: 700, color: t.sub, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>{col.label}</span>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: t.text }}>{col.tasks.length}</div>
                    <div style={{ fontSize: 10, color: t.muted }}>{hrs}h total</div>
                  </div>
                );
              })}
              {/* Add task global button */}
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => setAddToCol("todo")}
                style={{ padding: "0 22px", background: `linear-gradient(135deg, ${t.accent}22, ${t.purple}22)`, border: `1px dashed ${t.accent}`, borderRadius: 12, color: t.accent, fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" as const }}>
                + Add Task
              </motion.button>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, alignItems: "start" }}>
                {columns.map(col => (
                  <div key={col.id} style={{ display: "flex", flexDirection: "column", minWidth: 220 }}>
                    {/* Column header */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, padding: "8px 12px", background: t.panel, borderRadius: 10, border: `1px solid ${t.border}` }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
                      <span style={{ fontSize: 11, fontWeight: 800, color: t.text, textTransform: "uppercase" as const, letterSpacing: "0.06em", flex: 1 }}>{col.label}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 20, background: col.color + "22", color: col.color }}>{col.tasks.length}</span>
                      {/* Add to this column */}
                      <motion.button whileHover={{ scale: 1.1 }} onClick={() => setAddToCol(col.id)}
                        style={{ background: "none", border: "none", color: t.muted, fontSize: 16, cursor: "pointer", lineHeight: 1, padding: "0 2px" }}>+</motion.button>
                    </div>

                    <SortableContext items={col.tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 80 }}>
                        <AnimatePresence>
                          {col.tasks.map(task => (
                            <TaskCard key={task.id} task={task} t={t} onClick={setViewTask} isDragging={activeId === task.id} />
                          ))}
                        </AnimatePresence>
                      </div>
                    </SortableContext>
                  </div>
                ))}
              </div>

              <DragOverlay>
                {dragTask && (
                  <div style={{ background: t.card, border: `1px solid ${t.accent}`, borderRadius: 12, padding: "12px 14px", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", transform: "rotate(2deg)", opacity: 0.95 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: t.text }}>{dragTask.title}</div>
                    <div style={{ fontSize: 10, color: t.sub, marginTop: 4 }}>{dragTask.owner} · {dragTask.hrs}h</div>
                  </div>
                )}
              </DragOverlay>
            </DndContext>

            <div style={{ marginTop: 16, fontSize: 11, color: t.muted, textAlign: "center" as const }}>
              Drag cards between columns · Click to view details · + to add · Edit from detail drawer
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MODALS / DRAWERS ── */}
      <TaskDrawer
        task={viewTask} t={t}
        onClose={() => setViewTask(null)}
        onEdit={(task) => { setEditTask(task); setViewTask(null); }}
        onChecklistToggle={handleChecklistToggle}
      />

      {(editTask || addToCol) && (
        <TaskFormModal
          t={t}
          initial={editTask}
          columnId={editTask ? (columns.find(c => c.tasks.some(tt => tt.id === editTask.id))?.id ?? "todo") : (addToCol ?? "todo")}
          columns={columns}
          onSave={handleSave}
          onClose={() => { setEditTask(null); setAddToCol(null); }}
          onDelete={handleDelete}
        />
      )}

      <PhaseModal phase={selectedPhase} t={t} onClose={() => setSelectedPhase(null)} />
    </motion.div>
  );
}
