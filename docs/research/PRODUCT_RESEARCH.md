# Rexillar HQ — Product & Maintainer Workflow Research

**Date:** 2026-12-10

---

## Key Engineering Pain Points Addressed

1. **Workflow Fragmentation:** Engineers switch between GitHub (PRs/branches/CI), Linear (issues/projects), Notion (docs/decisions), and Slack (triage rooms). Rexillar HQ unifies these into one 3-panel shell with shared context.
2. **Branch & Merge Visibility:** Flat commit lists obscure parent-child relationships and stale branches. A deterministic commit DAG (using actual `sha` and `parents[].sha`) surfaces branch lanes and merge points immediately.
3. **Architecture Context Loss:** Onboarding contributors struggle to map `package.json`, CI workflows, and cloud bindings to runtime layers. Static manifest scanning into 7 semantic layers (`Client → Observability`) provides living, evidence-backed architecture diagrams.
4. **Open-Source Maintainer Triage:** Public repositories accumulate unassigned issues without workload context. Combining cached GitHub issues with member availability and skills streamlines ethical triage without reducing contributors to commit counts.
