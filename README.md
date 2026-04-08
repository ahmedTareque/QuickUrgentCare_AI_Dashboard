# QuickUrgentCare AI Dashboard
**Built by Sapiens Station · AI Automation Agency**

Client-facing performance dashboard for Quick Urgent Care — Moore & Oklahoma City, OK.

## Stack
- **Next.js 14** + TypeScript + Recharts
- **Framer Motion** for animations
- **@dnd-kit** for Kanban drag-and-drop
- Dark/light mode with a single `THEMES` object

## Getting started
```bash
npm install
npm run dev        # → http://localhost:3000/dashboard
npm run build      # production build
```

## Tabs
| Tab | Data Source | Status |
|-----|-------------|--------|
| Overview | Google Ads + March 2026 actuals | ✅ Live |
| Campaigns | Google Ads ad group / keyword data | ✅ Live |
| Calls | CallRail + Clockwise MD estimates | ✅ Live |
| Competitors | Live Google Maps scrape April 2026 | ✅ Live |
| Current Status | Live site audit + GBP data | ✅ Live |
| Website Audit | WordPress site inspection | ✅ Live |
| Predictive | Projection from March baseline | ✅ Live |
| Month 1 | WBS — Phase Overview + Kanban | ✅ Live |
| AI Agents | *(commented out — Month 2)* | ⏳ Pending |
| Pricing | *(removed per client brief)* | 🚫 Removed |

## Kanban CRUD
Month 1 tab has full drag-and-drop Kanban with:
- Add task (+ button per column)
- Edit task (click card → Edit Task button in drawer)
- Delete task (Edit modal → Delete with confirmation)
- Checklist toggle (interactive in drawer)

## Roadmap
- [ ] Wire Supabase for persistent Kanban state
- [ ] Google PageSpeed API for live performance scores
- [ ] Google Places API for live review count/rating
- [ ] Search Console API for keyword rankings
- [ ] Stripe for on-domain billing (replacing webpay.md)

## Real data sources
All KPI stats reflect actual March 2026 Google Ads performance:
- Total Ad Spend: $1,230 · Revenue: $28,200 · ROI: 8.6×
- New Patients: 150 · Phone Calls: 188 · Direction Clicks: 290
- Avg CPC: $4.72 · Quality Score: 8.4/10

GBP: Moore 4.9★/1,481 reviews · OKC 4.6★/381 reviews

---
*Sapiens Station · sapiensstation@gmail.com · +1 (405) 981-8292*
