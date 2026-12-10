# Rexillar HQ — Baseline Audit Report

**Date:** 2026-12-10  
**Repository:** `https://github.com/Rexillar/rexillar_app`  
**Branch:** `codex/issue-1-project-load-state`  
**Baseline Commit SHA:** `cb293be`  

---

## 1. Existing GitHub Issues & PRs Inspected

- **Open PRs:** `#11` (*Require administrator approval for contributor admission*)
- **Open Issues:** `#7` (P0 · Require explicit workspace admission), `#5` (P3 · Project creation dialog keyboard accessible), `#4` (P2 · Internal project task lifecycle), `#3` (P1 · Align privacy and terms pages with Rexillar identity)
- **Closed Issues:** `#1`, `#2`, `#9` (resolved via PRs `#6`, `#8`, `#10`)

---

## 2. Route & Module Inventory

| Route | Purpose | Auth | Status |
|---|---|---|---|
| `/` | Public product landing + interactive preview | Public | Implemented |
| `/demo` | Isolated deterministic simulation | Public | Implemented |
| `/login` | GitHub OAuth 2.0 sign-in | Public | Implemented |
| `/hq` | Command center & operational queues | Session | Implemented (Tailwind + Card UI) |
| `/hq/projects` | Organization project portfolio | Session | Implemented |
| `/hq/projects/[id]` | Project workstation & internal tasks | Session | Implemented (Slide-over drawer + optimistic UI) |
| `/hq/projects/[id]/board` | 6-column project Kanban board | Session | Implemented |
| `/hq/planner` | Long-term Org Planner & Recharts analytics | Session | Implemented |
| `/hq/knowledge` | Org documentation, specs & runbooks | Session | Implemented |
| `/hq/decisions` | Engineering decisions log | Session | Implemented |
| `/hq/members` | Workspace member directory & RBAC | Session | Implemented |
| `/hq/diagnostics` | GitHub integration diagnostics & sync | Session | Implemented |
| `/hq/architecture` | 7-layer Architecture Explorer (XYFlow + ELK) | Session | Target (Phase 5) |
| `/hq/triage`, `/hq/release` | Cached GitHub issue & PR queues | Session | Implemented |
| `/team`, `/hq/room/[room]` | Room-scoped coordination channels | Session | Implemented |
| `/rexillar` | My Work, Team Today, Issues & PRs | Session | Implemented |
| `/personal` | Owner-isolated private tasks & notes | Session | Implemented |
| `/account` | Member context & settings | Session | Implemented |

---

## 3. Verified Findings & Classifications

### Verified Defects
1. **Unauthenticated public GitHub org reads blocked:** `lib/rexillar.js` previously threw on all `github()` calls when `REXILLAR_GITHUB_TOKEN` was unset, preventing public `Rexillar` org repositories (including `Rexillar/rexillar_app`) and issues from syncing. *(Remediated in `lib/rexillar.js`, `app/api/rexillar/triage/route.js`, `app/api/hq/projects/route.js`.)*
2. **Sequential N+1 MongoDB writes during GitHub sync:** `app/api/rexillar/sync/route.js` previously ran `findOneAndUpdate` inside nested repo/issue loops and did not reconcile closed issues. *(Remediated with `bulkWrite` + bounded concurrency + closed-state reconciliation.)*
3. **Full GitHub payload blobs serialized on triage reads:** `app/api/rexillar/triage/route.js` returned raw `payload` objects on every record. *(Remediated with `.select('-payload')`.)*
4. **Windows `next build` worker OOM:** Default Node heap caused build worker exit `134` during page data collection across ~90–100 routes. *(Mitigated with `NODE_OPTIONS="--max-old-space-size=4096"` and removal of obsolete OPS pages.)*

### Technical Debt
1. **Legacy `app/globals.css` monolith (~2,300 lines):** Coexists with newly introduced Tailwind CSS v3 + `cva` primitives (`components/ui/`). Should be progressively retired as remaining pages migrate to Tailwind components.
2. **Legacy OPS API & model files:** `app/api/college`, `app/api/gate`, `app/api/gsoc`, `app/api/books`, `app/api/life`, `app/api/learning` and their Mongoose models remain in the repository while `middleware.js` blocks/redirects legacy page routes.
3. **Automated test suite:** `vitest` and `playwright` are not yet configured in `package.json`; `npm run build` and `scripts/smoke-rexillar.mjs` are the current verification gates.

### Product & Design Recommendations
- Complete migration of `/rexillar`, `/team`, `/personal`, and `/account` to `components/ui/` primitives.
- Implement `/hq/architecture` (Phase 5) using `@xyflow/react` and `elkjs` with evidence-backed static manifest scanning.
