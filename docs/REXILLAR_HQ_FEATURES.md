# Rexillar HQ — Complete Product & Feature Reference

**Version:** 2.1 | **Date:** 2026-12-10 | **Repository:** `https://github.com/Rexillar/rexillar_app`

---

## 1. Product Identity

**Rexillar HQ** is a GitHub-connected engineering organization operating system. It combines issue workflows, repository context, internal documentation, long-term planning, team rooms, and owner-isolated personal execution in one unified workspace.

---

## 2. Core Modules & Features

### 2.1 Public Entry & Simulation
- **Landing (`/`)** — Product overview, interactive issue-detail preview (`ProductPreview`), and GitHub sign-in entry.
- **Interactive Demo (`/demo`)** — Read-only fixture workspace (`DemoWorkspace`, `lib/demo-fixtures.js`) that runs without MongoDB or GitHub credentials.
- **Auth & Policies (`/login`, `/privacy`, `/terms`)** — GitHub OAuth 2.0 sign-in (`/api/auth/github/start` → `/api/auth/github/callback`) and policy pages.

### 2.2 HQ Command Center (`/hq`)
- **Operational Health Strip:** Live GitHub sync cache count, workspace member count, and unassigned issue count.
- **Attention Queues:** *Needs Triage* (unassigned issues) and *Release Blockers* (release/blocker/urgent labels).
- **Quick Navigation & Command Palette (`Ctrl+K` / `Cmd+K`):** Instant jump across all HQ, Engineering, Docs, and Personal routes.

### 2.3 Projects, Tasks & Kanban Board (`/hq/projects`, `/hq/projects/[id]`, `/hq/projects/[id]/board`)
- **Portfolio:** Create organization projects with unique identifiers, descriptions, status, health, target dates, and linked `Rexillar` repositories.
- **Auto-Bootstrap:** Automatically discovers public `Rexillar` repositories (including `Rexillar/rexillar_app`) when no projects exist yet.
- **Project Workstation:** Displays project metadata, linked GitHub repositories, and internal `OrganizationTask` execution.
- **Slide-Over Task Drawer & Optimistic UI:** Click any task to edit title, description, status, or priority with instant UI updates and automatic rollback on failure.
- **Kanban Board:** 6-column workflow (`Backlog → Todo → In Progress → In Review → Blocked → Done`).

### 2.4 Org Planner & Analytics (`/hq/planner`)
- **Recharts Visualizations:** Live bar charts for internal task execution by status and open GitHub issues/PRs per repository.
- **Long-Term Roadmap:** Project completion percentages derived from actual `OrganizationTask` records, target dates, health badges, and links to Overviews/Boards.

### 2.5 GitHub Triage, Releases & Diagnostics (`/rexillar`, `/hq/triage`, `/hq/release`, `/hq/diagnostics`)
- **Issues & PRs (`/rexillar?view=issues`, `/hq/triage`, `/hq/release`):** Synchronizes open issues and pull requests from `Rexillar` repositories (supports both `REXILLAR_GITHUB_TOKEN` and public read-only API fallback with cold-start auto-sync).
- **My Work (`/rexillar?view=mywork`):** Issues assigned to and PR reviews requested from the signed-in user.
- **Confirmed External Actions:** Assignment and issue creation require explicit user confirmation and write to `GitHubAudit`.
- **Diagnostics (`/hq/diagnostics`):** Displays token/read mode, discovered `Rexillar` repositories, last sync timestamp/error, and one-click sync.

### 2.6 Architecture Explorer (`/hq/architecture`)
- **7-Layer Tech Stack Map (`@xyflow/react` + `elkjs`):** Static, evidence-backed manifest scanner (`lib/architecture/scanner.js`) across:
  1. `Client`
  2. `Backend`
  3. `Data`
  4. `Infrastructure`
  5. `Delivery`
  6. `Third-party services`
  7. `Observability`
- **Capabilities:** Hierarchical ELK layout, zoom/pan/MiniMap, layer filters, node search, evidence detail drawer (file path, manifest declaration, commit SHA, GitHub source link), and JSON export.

### 2.7 Collaboration, Docs, Decisions & People
- **Workstream (`/team`, `/hq/room/[room]`):** Scoped channels (`team-work`, `triage`, `release`, `maintainers`, `contributors`).
- **Knowledge & Runbooks (`/hq/knowledge`):** Searchable org documentation (`RUNBOOK`, `ARCHITECTURE`, `ONBOARDING`, `SPEC`, `GENERAL`) with slide-over editor.
- **Decisions (`/hq/decisions`):** Architecture and operational decision register (`PROPOSED`, `ACCEPTED`, `SUPERSEDED`) with context and rationale.
- **Members (`/hq/members`):** Workspace directory showing GitHub identity, RBAC role (`ADMIN`, `MAINTAINER`, `CONTRIBUTOR`, `VIEWER`), availability, and live task/GitHub workload.

### 2.8 Rexillar Personal (`/personal`, `/account`)
- **Personal:** Owner-isolated private tasks and notes (strictly separated from organization feeds and GitHub).
- **Settings (`/account`):** GitHub connection repository selection, profile, and session management.

---

## 3. Backend APIs & Data Models

| Domain | API Endpoints | Mongoose Models |
|---|---|---|
| **Auth & RBAC** | `/api/auth/github/*`, `/api/auth/me`, `/api/auth/logout` | `User`, `OAuthState`, `OAuthConnection`, `WorkspaceMember` |
| **Projects & Tasks** | `/api/hq/projects`, `/api/hq/projects/[id]`, `/api/hq/projects/[id]/tasks`, `/api/hq/tasks/[id]` | `OrganizationProject`, `OrganizationTask` |
| **Planner, Docs, Decisions, Members** | `/api/hq/planner`, `/api/hq/documents`, `/api/hq/decisions`, `/api/hq/members` | `OrganizationDocument`, `OrganizationDecision`, `WorkspaceMember` |
| **Architecture & Diagnostics** | `/api/hq/architecture`, `/api/hq/integration/diagnostics` | `WorkspaceIntegration`, `GitHubRecord`, `GitHubAudit` |
| **GitHub Sync & Triage** | `/api/rexillar/sync`, `/api/rexillar/triage`, `/api/rexillar/my-work`, `/api/rexillar/issues`, `/api/rexillar/assign`, `/api/rexillar/connection`, `/api/rexillar/webhook` | `GitHubRecord`, `GitHubAudit`, `WebhookDelivery`, `WorkspaceIntegration` |
| **Workstream & Personal** | `/api/rexillar/messages`, `/api/personal/notes`, `/api/tasks` | `TeamMessage`, `PersonalNote`, `Task` |
