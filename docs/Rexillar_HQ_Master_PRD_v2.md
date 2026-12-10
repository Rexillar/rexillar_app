# Rexillar HQ — Product Requirements Document

**Version:** 2.0 | **Date:** 2026-12-10 | **Status:** Proposed implementation baseline

## 1. Product vision

Rexillar HQ is a GitHub-connected organization operating system for software projects, engineering teams, collaboration, delivery and private execution. Combine the essential workflows of Linear, GitHub, Notion and Slack without duplicating their complexity. Deliver a responsive web application and a mobile-ready experience, with Android packaging after the core workflows are stable.

## 2. Problem and objectives

The existing interface has inconsistent layouts, competing scroll containers, sparse empty states and incomplete workflows. GitHub identity sign-in does not establish repository access. The product must become useful for daily work even before an organization has substantial GitHub activity.

Objectives:
- Provide a single operational overview and dedicated project workstations.
- Enable persistent internal tasks independently of GitHub.
- Connect authorized repositories and preserve GitHub as the source of truth for external records.
- Make everyday navigation fast, predictable and accessible on desktop and mobile.
- Enforce permissions, private-data isolation and auditable external changes.

Non-goals for the initial release: full source-code editing, automatic PR merging, deployment triggering, billing, unrestricted multi-tenant SaaS, and replacing GitHub itself.

## 3. Current implementation baseline

Source: HQ_DELIVERY_TRACKER.md and REXILLAR_HQ_IMPLEMENTATION.md, 2026-12-10. Reported implementation, not independently verified.

## Current implementation

| Area | State | Evidence |
| --- | --- | --- |
| Public product entry and interactive demo | Implemented | `/`, `/demo`, `DemoWorkspace`, local fixtures |
| Authenticated responsive shell | Implemented foundation | `AppShell`, grouped desktop navigation, mobile navigation, URL-driven work views. Signed-in viewport verification pending. |
| Retire OPS entry points | Implemented | Calendar and legacy task screens removed, legacy page redirects and API boundary in middleware. |
| Rexillar Personal | Implemented foundation | Owner-scoped private task creation, task status updates, and note creation. Signed-in persistence verification pending. |
| GitHub OAuth identity | Implemented, configuration-dependent | `/api/auth/github/start`, callback, session middleware |
| Workspace role bootstrap | Implemented | `WorkspaceMember`, `REXILLAR_ADMIN_EMAILS` |
| GitHub record cache | Implemented, token-dependent | sync and triage APIs, `GitHubRecord` |
| HQ overview, triage, release queues | Implemented | `/hq`, `/hq/triage`, `/hq/release` |
| Room-scoped Workstream | Implemented | `/team`, `/hq/room/[room]`, `TeamMessage.channel` |
| Organization project portfolio | Implemented foundation | `OrganizationProject`, `/api/hq/projects`, `/hq/projects` |
| Project workstation overview | Implemented foundation | `/hq/projects/[id]` |
| Internal project tasks | Implemented foundation | Project-scoped API and workstation table |
| Board, cycles, milestones | Not yet implemented | Next vertical slices |
| GitHub App installation-token minting and diagnostics | Not yet implemented | Current code uses server token |
| Documents, decisions, inbox, releases, CI, incidents, analytics | Not yet implemented | Future slices |
| Automated test suite / ESLint configuration | Not yet implemented | Build is currently the validation gate |

## Delivered project workflow

1. A signed-in user opens **HQ → Projects**.
2. An `ADMIN` or `MAINTAINER` creates an internal organization project with an identifier and objective.
3. The API permits links only to repository names explicitly selected in `WorkspaceIntegration`.
4. The project appears in the portfolio and opens a project-scoped workspace.
5. The workspace exposes linked repositories and project metadata. Maintainers can create internal tasks. The task API supports status changes.


## 4. Users and access

| Role | Responsibilities |
|---|---|
| Admin | Organization configuration, integrations, members, access policies and audit |
| Maintainer | Authorized project management, triage, assignments and confirmed GitHub actions |
| Contributor | Authorized project work, collaboration, assigned tasks and private execution |
| Viewer | Read-only access to authorized organization records; own private workspace |

Require explicit workspace admission and enforce role, project, repository and record-level authorization on the server. Bootstrap admins using verified email configuration. Do not grant organization access merely because OAuth succeeded. Private records must remain owner-only, including from workspace administrators through ordinary product APIs.

## 5. Information architecture and page requirements

Routes below are proposed canonical destinations; preserve existing routes through compatible redirects or adapters. P0 = essential, P1 = core expansion, P2 = advanced.

| Page / route | Content | Functional requirements | Priority |
|---|---|---|---|
| HQ `/hq` | Project health, blockers, pending reviews, upcoming milestones, activity, sync health | Drill down, create task/project, actionable setup state | P0 |
| Inbox `/hq/inbox` | Unread, mentions, assignments, reviews, alerts | Read, archive, snooze, filter, open related record | P0 |
| My Work `/hq/my-work` | Assigned internal tasks, GitHub issues, reviews, deadlines | Filter, group, update internal status, open detail | P0 |
| Calendar `/hq/calendar` | Month/week/day/agenda, deadlines, meetings, milestones | Create/edit authorized events, private focus blocks | P1 |
| Projects `/hq/projects` | Active, planned, completed, archived projects | Search, filter, list/grid, create, archive | P0 |
| New project `/hq/projects/new` | Name, identifier, objective, owner, team, dates, visibility, repositories | Validate, persist, navigate to workstation | P0 |
| Project workstation `/hq/projects/[id]` | Overview, progress, owner, milestones, linked repositories | Contextual tabs, edit properties, manage membership | P0 |
| Task detail `/hq/tasks/[id]` | Title, description, status, assignee, priority, labels, due date, links, activity | CRUD, comments, subtasks, dependencies, assignment | P0 |
| Board `/hq/projects/[id]/board` | Status columns and task cards | Drag/drop with persistence, accessible alternative, filters, quick add | P0 |
| Roadmap `/hq/roadmap` | Project timelines, dependencies, release targets | Filter, inspect, edit authorized dates | P1 |
| Cycles `/hq/cycles` | Sprint goals, backlog, capacity, completion | Plan, start, close, rollover and retrospective | P1 |
| Engineering `/hq/engineering` | Repository health, reviews, CI, releases, alerts | Drill down into real synchronized records | P1 |
| Repositories `/hq/engineering/repositories` | Authorized repository metadata, activity and project links | Search, filter, link, inspect, sync | P0 |
| Repository detail `/hq/engineering/repositories/[id]` | README, issues, PRs, commits, branches, actions, releases | Navigate to GitHub, inspect authorized metadata | P1 |
| Issues `/hq/engineering/issues` | Cross-repository issues, labels, assignees, state | Triage, filters, confirmed creation/assignment | P0 |
| PRs `/hq/engineering/pulls` | Review requests, drafts, checks, reviewers | Filter, inspect, link tasks, open GitHub | P0 |
| CI/CD `/hq/engineering/actions` | Workflow runs, status, branch, duration, failure | Filter, inspect, open logs | P1 |
| Releases `/hq/engineering/releases` | Versions, dates, owners, changelog, readiness | Internal release planning and synced release history | P1 |
| Infrastructure `/hq/engineering/infrastructure` | Services, environments, owners, deployments | Maintain registry; show provider health only when configured | P2 |
| Incidents `/hq/incidents` | Severity, affected services, timeline, owner | Create, escalate, resolve, postmortem, corrective tasks | P2 |
| Workstream `/hq/workstream` | Channels, project discussions, updates, linked work | Post, reply, mention, pin, convert message to task | P1 |
| Teams `/hq/teams` | Teams, owners, members, projects | Create/edit teams, assign responsibilities | P1 |
| Members `/hq/members` | Directory, roles, GitHub identity, workload | Inspect membership, invite and manage access when authorized | P0 |
| Knowledge `/hq/knowledge` | Project wiki, engineering, onboarding, runbooks | Search, organize, create documents | P1 |
| Document `/hq/documents/[id]` | Rich text, code, tables, checklists, linked records | Edit, autosave, version history, access control | P1 |
| Decisions `/hq/decisions` | Context, alternatives, rationale, owner, status | Create, review, accept/supersede, link work | P1 |
| Personal `/personal` | Private tasks, notes, follow-ups, daily plan | Create/edit private records | P0 |
| Focus `/personal/focus` | Task, timer, session history | Start, pause, resume, finish | P1 |
| Notes `/personal/notes` | Searchable private notes, tags, pinned items | CRUD, autosave, convert to private task | P0 |
| Planner `/personal/planner` | Daily priorities, time blocks, review | Plan and update personal schedule | P1 |
| Analytics `/hq/analytics` | Progress, cycle time, review time, CI reliability | Date/project filters, documented metric definitions | P2 |
| Settings `/settings` | Profile, appearance, notifications, organization, security | Persist preferences, manage authorized configuration | P0 |
| GitHub settings `/settings/integrations/github` | Identity, installation, permissions, repositories, last sync, errors | Install, verify, select repositories, sync, reconnect | P0 |
| Audit `/settings/audit` | Actor, action, resource, timestamp, outcome | Authorized search/filter and inspection | P0 |

### Public pages

`/` product landing; `/demo` isolated simulation; `/login` GitHub OAuth; `/onboarding` admission and setup; `/403` access recovery; `/404` navigation recovery; `/privacy` and `/terms` accurate product policies.

### Project workstation tabs

Overview, Tasks, Board, Repositories, Issues, Pull Requests, Milestones, Cycles, Roadmap, Documents, Discussions, Members, Activity and Settings. Use contextual tabs or a More menu; do not expose all tabs simultaneously on mobile. All tabs share the same project identity and access policy.

### Task workflow

Backlog → Todo → In Progress → In Review → Done. Blocked is an explicit state with a reason and a return path. Internal task status does not silently change GitHub issue state. Every task has a stable identifier and activity history.

### Workstream channels

Announcements, team-work, triage, release, maintainers, contributors and project-specific rooms. Restrict maintainer rooms appropriately. Focus is private, not a shared channel. Preserve legacy unscoped messages in team-work.

## 6. Core end-to-end workflows

1. Sign in → verify membership → show authorized HQ or access recovery.
2. Admin installs GitHub App → verifies permissions → selects repositories → synchronizes → sees real issues/PRs and sync status.
3. Create project → link repositories → assign members → create internal task → update board → see My Work and project progress update.
4. Open GitHub issue → link internal task or propose assignment → review exact external change → confirm → audit outcome → reconcile cache.
5. Post project update → mention member → inbox notification → open thread → convert update into task.
6. Create private note/task → reload → verify persistence and isolation from other users.

## 7. UI and responsive design requirements

Use reference designs as visual direction, not as proof of working functionality. Maintain a restrained, compact engineering interface.

| Token | Value |
|---|---|
| Background | #101113 |
| Surface | #181A1E |
| Elevated surface | #202227 |
| Border | #292C32 |
| Accent | #C8F65D |
| Primary text | #F4F4F5 |
| Secondary text | #A1A1AA |
| Typography | Inter Variable; Geist Mono for technical identifiers |
| Icons | Lucide React |
| Heading | 24–28px, weight 600 |
| Body | 14px |
| Radius | 6–8px |
| Spacing | 4/8/12/16/24/32px |

Use lime sparingly, with dark text on lime buttons. Avoid decorative gradients, glow, oversized cards, duplicate headings and unnecessary badges. Use accessible semantic status colors with text or icons.

### Application shell and scroll contract

- Desktop: collapsible 224–240px sidebar, 52–56px toolbar, flexible main content, optional contextual drawer.
- Authenticated shell uses `100dvh`; prevent document-level scrolling; apply `min-h-0` and `min-w-0` throughout flex/grid ancestors.
- Each route has one primary vertical scroll owner. Sidebar may scroll only when overflowing; chat history or board may own scrolling instead of the main region, not in competition with it.
- Keep navigation, toolbar and message composer stable. Allow intentional horizontal scrolling inside wide tables/boards only.
- Mobile: bottom navigation HQ, Projects, Work, Inbox, More; full-screen details and bottom sheets; safe-area padding, keyboard resizing and minimum 44px touch targets.
- Test widths 360, 390, 768, 1024, 1440 and 1920px. No accidental horizontal overflow, clipped controls or duplicate active navigation.

## 8. Technical architecture

Preserve Next.js, MongoDB/Mongoose and existing authentication where safe. Prefer TypeScript for new modules. Use Tailwind, shadcn/ui/Radix, TanStack Table/Query, dnd-kit, Tiptap, cmdk, React Hook Form/Zod, Octokit, Recharts, Vitest and Playwright where justified. Capacitor is the proposed Android packaging path.

### Data domains

Existing: User, OAuthState, OAuthConnection, WorkspaceMember, WorkspaceIntegration, GitHubRecord, GitHubAudit, WebhookDelivery, TeamMessage, PersonalNote, Task, CalendarPlan.

Proposed: Project, ProjectRepository, ProjectMember, internal project task (reuse Task only if isolation is safe), TaskComment, Milestone, Cycle, Team, Document, DocumentRevision, Decision, Notification, ActivityEvent, Service, ReleasePlan, Incident and FocusSession.

All shared records carry workspace scope; project records carry project scope; private records carry owner identity. Use stable external IDs, unique compound indexes, timestamps, pagination, validated inputs and non-destructive migrations. Define deletion/archive semantics and avoid duplicate GitHub records.

### GitHub integration

OAuth is identity only. Use GitHub App installation credentials to mint short-lived server-side tokens. Request minimum permissions and restrict synchronization to selected authorized repositories. Verify webhook HMAC, deduplicate delivery IDs, reconcile periodically, handle pagination, retries and rate limits. Preserve last successful cache and clearly label stale data. Never expose secrets to clients or logs.

External writes require authorization, explicit confirmation, validated target and audit record. Do not automatically merge, deploy, delete repositories or publish releases. Keep simulation fixtures isolated from live APIs and databases.

Existing configuration includes `MONGODB_URI`, `SESSION_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`, `GITHUB_OAUTH_REDIRECT_URI`, `REXILLAR_ADMIN_EMAILS`, `REXILLAR_GITHUB_TOKEN`, `REXILLAR_GITHUB_WEBHOOK_SECRET` and optional `REXILLAR_GITHUB_APP_INSTALL_URL`. Add proposed App ID, private key and installation ID configuration as needed; document exact names in implementation. Never commit real values.

## 9. Quality and acceptance criteria

- Every shipped feature has real interactions, validated APIs, persistence where needed, permissions, loading/error/empty/success states and tests.
- Distinguish zero records, no repository selection, insufficient permission, disconnected integration, stale cache and sync failure. Never render unknown values as zero.
- Verify task creation, assignment, status change and reload persistence; project progress must derive from actual task records.
- Verify unauthorized direct API requests fail, cross-project/repository access is denied, private notes are isolated and maintainer rooms are protected.
- Verify webhook signature rejection, duplicate delivery handling and confirmed GitHub mutation auditing using mocks and an explicitly approved disposable repository for live writes.
- Verify responsive scrolling, keyboard navigation, focus visibility, accessible dialogs and mobile keyboard behavior.
- Build, lint, type checks (where configured), unit/integration tests and critical Playwright workflows must pass before release.
- No fake production records, placeholder buttons or unverified claims of readiness.

## 10. Delivery plan and release gates

| Phase | Deliverables | Exit gate |
|---|---|---|
| 1 Foundation | Shared shell, design tokens, navigation, scroll fixes, auth/access audit, test setup | Responsive and authorization smoke tests pass |
| 2 Connectivity | App tokens, diagnostics, repository selection, sync, webhooks | Authorized live read verified; errors and stale data handled |
| 3 Core product | Projects, workstations, tasks, board, My Work, inbox, HQ | Project-to-task workflow persists and passes E2E tests |
| 4 Collaboration | Teams, channels, documents, decisions, calendar, milestones, cycles | Cross-user collaboration and permissions verified |
| 5 Operations | CI, releases, infrastructure, incidents, analytics | Real source data and metric definitions verified |
| 6 Mobile | Mobile UX, Android packaging, performance, regression/security tests | Device testing and critical workflow checks pass |

Implement vertical slices rather than generating empty pages. Keep a tracker with statuses: planned, in progress, implemented-unverified, verified, blocked. Do not advance past a release gate by disguising missing functionality.

## 11. Success measures

Proposed targets to validate during implementation: zero accidental page overflow at specified widths; all critical workflow tests passing; no known critical authorization defects; every integration failure has an actionable state; users can reach assigned work and project tasks directly from navigation. Track actual sync success, task completion, review turnaround and user-reported friction. Establish performance baselines before committing to numeric latency targets. Do not rank contributors by commit counts.

## 12. Risks and open decisions

- Live GitHub App installation, repository permissions and deployment configuration require owner verification; OAuth alone is insufficient.
- Existing project schema, routes, tests and mobile packaging need repository inspection before migration.
- Hosting plan restrictions and infrastructure costs must be checked before choosing deployment architecture.
- Confirm invitation/admission policy, repository visibility rules, retention, notification delivery and document attachment storage before enabling those workflows.
- Advanced integrations and analytics depend on available permissions and historical data.

This PRD defines the target product and proposed architecture. It is not evidence that the listed features already exist or that production integrations have been verified.


## 13. UI engineering specification (normative target)

### 13.1 Library selection and ownership

Use the existing Next.js router and MongoDB/Mongoose versions until compatibility is checked. Prefer incremental TypeScript adoption; do not migrate unrelated legacy modules. Pin compatible versions in the lockfile. No paid UI kit is required.

| Concern | Library / package | Implementation rule |
|---|---|---|
| Component primitives | shadcn/ui + Radix UI | Own component source; use accessible Dialog, Sheet, DropdownMenu, Select, Popover, Tabs, Tooltip, AlertDialog |
| Styling | Tailwind CSS, CSS variables, class-variance-authority, clsx, tailwind-merge | One semantic token system; no per-page theme overrides |
| Fonts | next/font, Inter Variable, Geist Mono | Self-host at build time; fallback system sans/mono; no runtime font CDN |
| Icons | lucide-react | 16px desktop, 20–24px mobile; no emoji as navigation icons |
| Data tables | @tanstack/react-table | Server pagination, stable row IDs, column visibility and keyboard-accessible controls |
| Virtualization | @tanstack/react-virtual | Only measured large lists; preserve focus and accessible alternative |
| Server state | @tanstack/react-query | Scoped keys, invalidation after mutations, bounded retries; do not duplicate server-rendered state |
| Forms | react-hook-form, zod, @hookform/resolvers | Shared validation schemas; server validation authoritative |
| Board | dnd-kit core/sortable | Pointer and keyboard sensors, status menu alternative, rollback on failure |
| Command menu | cmdk | Permission-filtered search/actions; Ctrl/Cmd+K |
| Editor | Tiptap core + selected extensions | Lazy-load editor; sanitize rendered content; versioned JSON; no arbitrary HTML |
| Calendar | FullCalendar React standard plugins | Month/week/list; avoid premium plugins unless approved |
| Charts | Recharts | Real metrics only, accessible table alternative |
| Toasts | Sonner | Transient feedback; inline errors for recoverable form failures |
| Dates | date-fns | Store UTC, display user timezone; date-only deadlines remain date-only |
| GitHub | Octokit + @octokit/auth-app | Server-only clients; installation-token lifecycle |
| Motion | motion (`motion/react` `LazyMotion` + `domAnimation`) | Use CSS transitions for micro-interactions; `motion` for `layoutId` nav/tab indicators, `AnimatePresence` drawers/sheets, and list/board FLIP transitions |
| Testing | Vitest, Testing Library, Playwright, axe-core | Unit, integration, browser and accessibility checks |
| Mobile | Capacitor core/android and supported plugins | Add after responsive web gate; validate OAuth and secure session handling |

Install only libraries needed by the active slice. Check existing package.json and framework compatibility first. Do not install another component suite or global state framework without a documented need. Prefer React state for local UI and URL parameters for shareable filters.

### 13.2 Semantic tokens

| Token | Dark | Light |
|---|---|---|
| canvas | #101113 | #FFFFFF |
| sidebar | #15171A | #F7F7F8 |
| surface | #181A1E | #F4F4F5 |
| elevated | #202227 | #FFFFFF |
| hover | #25282D | #EDEDEF |
| border | #292C32 | #E4E4E7 |
| border-strong | #41454D | #A1A1AA |
| text | #F4F4F5 | #18181B |
| text-secondary | #A1A1AA | #52525B |
| text-muted | #92929C | #62626C |
| accent | #C8F65D | #47651D |
| accent-foreground | #101113 | #FFFFFF |
| success | #86B98A | #27643A |
| warning | #E6B86A | #805500 |
| danger | #E08080 | #A52A32 |
| info | #8EA9D6 | #315B9B |
| focus-ring | #C8F65D | #47651D |

Verify contrast in actual component states; target WCAG 2.2 AA. Status always includes text or icon, never color alone. Use accent for primary action and selected navigation only. Avoid decorative gradients, heavy neon glow, oversized marketing headings inside HQ, or cards around every row. Subtle `1px` top-edge inner highlights and light `backdrop-filter: blur(8px)` are permitted on floating overlays (`cmdk`, `DetailPanel`, dialogs, mobile sheets) to establish elevation.

Typography: page 24/32px 600; section 18/26px 600; row title 14/20px 500; body 14/21px 400; metadata 12/18px 400; technical ID 12/18px mono. Use tabular numerals for aligned numeric data. Mobile inputs at least 16px to avoid browser zoom. Spacing scale 4, 8, 12, 16, 20, 24, 32, 40, 48. Radius 4 for tags, 6 for controls, 8 for panels, 12 for dialogs. Use shadows only for overlays. Motion 120–180ms, disabled under reduced-motion preference.

### 13.3 Single-scroll shell contract

Desktop shell owns viewport height; public pages use normal document scrolling. Do not apply global overflow hidden to public routes. Use the following layout pattern, adapting class names to existing AppShell:

```css
.hq-shell { height: 100dvh; display: grid; grid-template-columns: var(--sidebar-width, 232px) minmax(0, 1fr); overflow: hidden; }
.hq-sidebar { min-height: 0; display: flex; flex-direction: column; }
.hq-nav { flex: 1; min-height: 0; overflow-y: auto; }
.hq-main { min-width: 0; min-height: 0; display: grid; grid-template-rows: 52px minmax(0, 1fr); }
.hq-content { min-width: 0; min-height: 0; overflow-y: auto; }
.hq-page { min-width: 0; padding: 24px; }
@media (max-width: 767px) {
  .hq-shell { grid-template-columns: minmax(0, 1fr); }
  .hq-main { grid-template-rows: 52px minmax(0, 1fr) auto; }
  .hq-page { padding: 16px; }
  .hq-bottom-nav { padding-bottom: env(safe-area-inset-bottom); }
}
```

Mobile bottom navigation is a sibling of content, not an overlay over it. Sidebar is hidden on mobile. Tablet may use a 56px icon rail. Desktop sidebar is 232px expanded / 56px collapsed. Header is 52px; toolbar controls 32–36px; rows 40–44px; touch targets at least 44px. Main content uses full width for operational tables, max 880px for reading and editing documents. Use minmax(0,1fr), min-width:0 and min-height:0 through intermediate wrappers. No arbitrary h-screen on nested pages. No overflow-x:hidden as a substitute for fixing oversized children. Boards and wide tables may have a bounded horizontal scroller; on mobile offer list view. Chat may replace the primary scroll region with message history and fixed composer, never nest a second full-height page scroller. Detail panels may scroll independently only when explicitly opened. Preserve scroll position on back navigation; reset on new destination. Test real long content, empty content, keyboard, zoom and short landscape screens.

### 13.4 Component contracts

| Component | Required behavior |
|---|---|
| PageHeader | Breadcrumb, one title, optional concise context, primary action; no duplicated global nav |
| CommandPalette | `Cmd/Ctrl+K` global search, route jump, quick-create actions, keyboard-first navigation |
| FilterBar | Search, active filter count, clear all, URL state, mobile sheet |
| DataTable | Stable sorting, pagination, selection, empty/error/loading states, responsive row alternative |
| EntityRow | Title, secondary identifier, meaningful status, optional owner; row click and separate action menu |
| StatusBadge | Semantic text/icon, consistent colors; no decorative badges |
| DetailPanel | Deep link, close/back, focus return, dirty form warning; full screen on mobile |
| FormDialog | Accessible labels, field errors, pending state, duplicate-submit prevention |
| ConfirmExternalAction | Exact repository, object, proposed change, actor, confirmation and result |
| EmptyState | Distinguish empty, forbidden, disconnected, stale, failed and filtered-out states |
| Skeleton | Match final layout; avoid layout shift; announce loading appropriately |
| ErrorBoundary | Retry, safe diagnostic reference, preserve unaffected shell |
| ActivityFeed | Actor, action, timestamp, source and authorized entity link |
| MobileNav | Home, My Work, Projects, Workstream, More; active state, safe area, no fake status bar |

### 13.5 UI review checklist

- Every page uses the same shell, typography, row rhythm, focus treatment and controls.
- At 360, 390, 768, 1024, 1440 and 1920px, no document overflow or competing vertical scrollbars.
- Test 200% zoom, keyboard-only navigation, reduced motion, screen reader labels and long unbroken repository names.
- One primary action per page; secondary actions in menus; destructive actions separated and confirmed.
- No dummy metrics, placeholder buttons, fake avatars or fabricated activity in authenticated HQ.
- Capture real browser screenshots for empty, populated, error and mobile states; compare against reference images as design direction, not as data.

### 13.6 Motion and micro-interaction specification

Animation must reinforce spatial continuity, immediate feedback, and calm engineering focus—never decorative bounce or blocking transitions.

- **Motion grammar:**
  - **Micro-feedback** (hover, focus ring, button press `scale(0.985)`, badge toggle): `100–140ms`, `cubic-bezier(0.2, 0, 0, 1)`.
  - **Overlays & drawers** (`cmdk`, `DetailPanel`, dialogs, dropdowns): `180ms` enter (`cubic-bezier(0.16, 1, 0.3, 1)`), `120ms` exit (`cubic-bezier(0.4, 0, 1, 1)`).
  - **Layout & shared indicators** (sidebar collapse `232px ↔ 56px`, active nav pill, workstation tab underline): snappy spring (`stiffness: 450, damping: 35, mass: 0.8`).
  - **Mobile sheets** (bottom-nav `More` sheet, mobile task detail): spring (`stiffness: 380, damping: 32`) with drag-to-dismiss on touch viewports.
  - **Ambient** (skeleton shimmer, active sync/CI spinner): `1.6s` linear only while loading or actively syncing.
- **Optimistic UI:** Status toggles, priority changes, inbox read/snooze, and board moves update immediately in the UI and roll back with a `Sonner` error toast if the server rejects.
- **Reduced motion:** Wrap the application in `<MotionConfig reducedMotion="user">` and enforce `@media (prefers-reduced-motion: reduce)` in CSS so all non-essential transforms and transitions collapse to instant state changes.

## 14. Detailed page delivery contracts

The following page contracts supplement the route inventory. Existing routes remain valid; new canonical routes require compatibility adapters and tests. Each slice includes UI, API, data, authorization and acceptance checks.

### 14.1 HQ overview

- **Route:** `/hq`
- **Content:** Project health, attention queue, upcoming dates, recent activity and integration health.
- **Actions:** Open filtered project/task/PR views; quick create.
- **Data:** OrganizationProject, OrganizationTask, GitHubRecord.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Counts match filtered destinations; disconnected data is unknown, not zero.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.2 My Work

- **Route:** `/rexillar?view=mywork`
- **Content:** Assigned internal tasks, GitHub issues, review requests; group by status.
- **Actions:** Filter, update internal task, open detail, create task.
- **Data:** OrganizationTask, GitHubRecord, WorkspaceMember.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Only current user assignments; old my-work alias and back navigation work.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.3 Inbox

- **Route:** `/hq/inbox`
- **Content:** Unread, mentions, assignments, review requests and alerts.
- **Actions:** Read, archive, snooze, open source.
- **Data:** Notification (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Deduplicate events; unread count matches records; no cross-user leakage.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.4 Project portfolio

- **Route:** `/hq/projects`
- **Content:** Compact table of name, owner, status, health, progress, target date.
- **Actions:** Search, filter, create, archive.
- **Data:** OrganizationProject, OrganizationTask.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Maintainer creation persists; contributor cannot bypass permissions.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.5 Project creation

- **Route:** `/hq/projects/new`
- **Content:** Name, identifier, objective, owner, dates, authorized repositories.
- **Actions:** Validate and save; open project.
- **Data:** OrganizationProject, WorkspaceIntegration.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Unique identifier; reject unselected repository; retain form on error.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.6 Project overview

- **Route:** `/hq/projects/[id]`
- **Content:** Objective, owner, status, progress, linked repos, milestones and activity.
- **Actions:** Edit properties, link repos, navigate tabs.
- **Data:** OrganizationProject, OrganizationTask.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Progress derived from tasks; direct unauthorized access denied.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.7 Project tasks

- **Route:** `/hq/projects/[id]/tasks`
- **Content:** Grouped table with ID, title, status, assignee, priority, due date.
- **Actions:** Create, edit, filter, assign, change status.
- **Data:** OrganizationTask.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Changes persist and appear in My Work; no duplicate records.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.8 Task detail

- **Route:** `/hq/tasks/[id]`
- **Content:** Description, properties, comments, relationships, GitHub links, history.
- **Actions:** Edit, comment, assign, archive, link.
- **Data:** OrganizationTask, TaskComment, ActivityEvent.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Desktop panel/mobile page share URL; stale edits produce conflict.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.9 Board

- **Route:** `/hq/projects/[id]/board`
- **Content:** Backlog, Todo, In Progress, In Review, Done; blocked flag.
- **Actions:** Drag or keyboard/menu move, quick add.
- **Data:** OrganizationTask.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Reload preserves status; failed move rolls back; mobile list alternative.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.10 Milestones

- **Route:** `/hq/projects/[id]/milestones`
- **Content:** Deliverables, dates, owners, completion.
- **Actions:** Create, link tasks, close.
- **Data:** Milestone (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Progress uses linked tasks; no division by zero.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.11 Cycles

- **Route:** `/hq/projects/[id]/cycles`
- **Content:** Goal, dates, backlog, capacity, progress.
- **Actions:** Start, add work, close, rollover.
- **Data:** Cycle (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No silent reassignment; rollover audited.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.12 Roadmap

- **Route:** `/hq/roadmap`
- **Content:** Project and milestone timeline, dependencies.
- **Actions:** Filter, inspect, edit dates.
- **Data:** OrganizationProject, Milestone.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Date edits authorized; accessible list alternative.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.13 Engineering overview

- **Route:** `/hq/engineering`
- **Content:** Repository health, review queue, checks, releases.
- **Actions:** Open relevant filtered queues.
- **Data:** GitHubRecord and proposed check/release cache.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Missing check data clearly labeled.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.14 Repositories

- **Route:** `/hq/engineering/repositories`
- **Content:** Name, visibility, language, default branch, linked projects, last sync.
- **Actions:** Search, link, sync, open GitHub.
- **Data:** WorkspaceIntegration, GitHubRecord.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Only selected authorized repos shown.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.15 Repository detail

- **Route:** `/hq/engineering/repositories/[id]`
- **Content:** Metadata, issues, PRs, commits, branches, actions, releases.
- **Actions:** Filter, inspect, open GitHub.
- **Data:** GitHubRecord and future cache kinds.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Tabs hidden until supported; permission revocation removes access.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.16 Issue triage

- **Route:** `/hq/triage`
- **Content:** Issue title, repo, number, labels, assignee, attention reason.
- **Actions:** Filter, link task, confirmed assignment or creation.
- **Data:** GitHubRecord, GitHubAudit.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No external mutation without explicit confirmation.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.17 PR review queue

- **Route:** `/hq/release`
- **Content:** PR title, author, reviewers, draft state, checks when available.
- **Actions:** Filter, link task, open GitHub.
- **Data:** GitHubRecord.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Never infer merge readiness from absent checks.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.18 CI/CD

- **Route:** `/hq/engineering/actions`
- **Content:** Workflow, branch, commit, duration, result.
- **Actions:** Filter, open provider logs.
- **Data:** WorkflowRun cache (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No fabricated runs; failed checks match source.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.19 Releases

- **Route:** `/hq/engineering/releases`
- **Content:** Internal release plan and separately labeled GitHub release history.
- **Actions:** Plan, checklist, link milestone, open GitHub.
- **Data:** ReleasePlan, release cache (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No publishing or deployment trigger in initial scope.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.20 Infrastructure

- **Route:** `/hq/engineering/infrastructure`
- **Content:** Services, owners, environments, provider links.
- **Actions:** Maintain registry, inspect configured provider status.
- **Data:** Service, Environment (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No credentials in client; unknown health labeled.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.21 Incidents

- **Route:** `/hq/incidents`
- **Content:** Severity, affected service, owner, timeline, status.
- **Actions:** Declare, update, resolve, postmortem, corrective task.
- **Data:** Incident, IncidentEvent (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Resolution and timeline persist; audit changes.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.22 Workstream

- **Route:** `/team and /hq/room/[room]`
- **Content:** Channel list, message history, composer, linked work.
- **Actions:** Post, reply, mention, pin, convert to task.
- **Data:** TeamMessage; future Thread.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Room isolation; legacy channel-less messages only in team-work.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.23 Teams

- **Route:** `/hq/teams`
- **Content:** Team name, lead, members, projects.
- **Actions:** Create, edit, assign members.
- **Data:** Team (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Role checks on membership changes.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.24 Members

- **Route:** `/hq/members`
- **Content:** GitHub identity, role, project membership, assigned work.
- **Actions:** Invite, inspect, manage access.
- **Data:** WorkspaceMember.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** OAuth identity alone cannot grant workspace admission.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.25 Knowledge

- **Route:** `/hq/knowledge`
- **Content:** Document tree, search, project collections.
- **Actions:** Create, move, archive, open.
- **Data:** Document (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Search respects permissions.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.26 Document editor

- **Route:** `/hq/documents/[id]`
- **Content:** Title, rich text, links, save state, revision history.
- **Actions:** Edit, autosave, restore revision.
- **Data:** Document, DocumentRevision (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Sanitize content; conflict handling; reload persistence.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.27 Decisions

- **Route:** `/hq/decisions`
- **Content:** Context, alternatives, decision, rationale, owner, status, links.
- **Actions:** Draft, accept, supersede.
- **Data:** Decision (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Accepted decisions retained with history.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.28 Calendar

- **Route:** `/hq/calendar`
- **Content:** Month/week/agenda, deadlines, milestones, meetings.
- **Actions:** Create authorized events, filter, navigate.
- **Data:** CalendarEvent (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Do not restore legacy /calendar route; timezone tests.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.29 Personal

- **Route:** `/personal`
- **Content:** Private tasks, notes, today plan.
- **Actions:** Create, edit, complete, search.
- **Data:** Task, PersonalNote.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Owner isolation even from ordinary admin APIs.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.30 Focus

- **Route:** `/personal/focus`
- **Content:** Task selection, timer, session history.
- **Actions:** Start, pause, resume, finish.
- **Data:** FocusSession (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Timer uses timestamps; survives background/resume.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.31 Private notes

- **Route:** `/personal/notes`
- **Content:** Searchable notes, tags, editor.
- **Actions:** Create, edit, archive.
- **Data:** PersonalNote.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No organization feed or GitHub publication.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.32 Analytics

- **Route:** `/hq/analytics`
- **Content:** Task completion, cycle time, review time, CI success.
- **Actions:** Date and project filters, accessible data table.
- **Data:** Derived authorized records.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Denominators and missing coverage shown; no commit-count rankings.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.33 Settings

- **Route:** `/settings`
- **Content:** Profile, appearance, notifications, organization, members, security.
- **Actions:** Update authorized settings, sign out.
- **Data:** User, WorkspaceMember, preferences.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Role-specific controls and server enforcement.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.34 GitHub settings

- **Route:** `/settings/integrations/github`
- **Content:** Identity, installation, permissions, selected repos, sync history, errors.
- **Actions:** Verify, select, sync, reconnect.
- **Data:** WorkspaceIntegration, SyncRun (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** OAuth and installation distinct; no secrets displayed.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.35 Audit log

- **Route:** `/settings/audit`
- **Content:** Actor, action, target, result, timestamp.
- **Actions:** Filter, inspect, authorized export.
- **Data:** GitHubAudit, AuditEvent (new).
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Append-only through product API; redact secrets.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.36 Public landing

- **Route:** `/`
- **Content:** Product positioning, accurate preview, demo and sign-in.
- **Actions:** Open HQ, explore demo.
- **Data:** No private data.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** Fast normal document scrolling; no fake adoption metrics.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.37 Demo

- **Route:** `/demo`
- **Content:** Labeled interactive fixture projects and task filters.
- **Actions:** Switch project, filter status.
- **Data:** DemoWorkspace, lib/demo-fixtures.js.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No GitHub, MongoDB or production mutations.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.38 Login and onboarding

- **Route:** `/login`
- **Content:** GitHub identity sign-in, access/setup explanation.
- **Actions:** OAuth redirect, retry, request access.
- **Data:** OAuthState, User, WorkspaceMember.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** 307 expected; denied membership distinct from login failure.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

### 14.39 Recovery and legal

- **Route:** `/403, /404, /privacy, /terms`
- **Content:** Clear recovery links and accurate policies.
- **Actions:** Return to authorized destination.
- **Data:** Public content.
- **Desktop:** Shared header and primary content scroll; use table/list or editor appropriate to the content.
- **Mobile:** Single-column content, full-screen detail or accessible sheet; keep primary action reachable without horizontal page scrolling.
- **Acceptance:** No disclosure of private resource existence; owner approves legal text.
- **States:** Loading, empty, error, unauthorized and success as applicable; integration-dependent pages additionally show stale/disconnected states.

## 15. Backend contracts and data integrity

Existing models and endpoints are authoritative until inspected. Extend rather than duplicate OrganizationProject and OrganizationTask. Proposed entities must include workspaceId, timestamps and appropriate actor/owner references. Use immutable GitHub numeric IDs for external identity; repository names are display/mapping fields and can change. Add unique indexes for workspace/project identifier, project/task sequence, webhook delivery ID and GitHub cache identity. Index common workspace/status/assignee/date queries. Use explicit archive fields instead of destructive deletion by default.

| Endpoint (existing or proposed) | Contract |
|---|---|
| GET/POST /api/hq/projects | Scoped list and maintainer creation; pagination, validated identifier and repo selection |
| GET/PATCH /api/hq/projects/[id] | Authorized detail and partial update; version conflict handling |
| GET/POST /api/hq/projects/[id]/tasks | Scoped task list/create; validate project membership |
| PATCH /api/hq/tasks/[id] | Existing title/description/status/priority; extend assignee and dates after schema audit |
| GET/POST /api/rexillar/messages | Validated channel, membership, authorized GitHub links |
| POST /api/rexillar/sync | Maintainer only; bounded sync, structured outcome |
| GET /api/rexillar/triage | Authorized cached issue/PR data; freshness metadata |
| GET /api/hq/integration/diagnostics | Proposed redacted installation and sync status |
| POST /api/hq/github/actions/confirm | Proposed confirmed mutation with idempotency and audit |
| GET/POST /api/hq/documents | Proposed scoped document list/create |
| GET/PATCH /api/hq/notifications | Proposed owner-scoped inbox and read state |

Use consistent JSON errors with code, safe message, optional field errors and request ID. 401 unauthenticated; 403 unauthorized; 404 for hidden/nonexistent resources where appropriate; 409 conflict; 422 invalid input; 429 throttled; 503 integration unavailable. Never return raw provider exceptions or tokens. Validate all identifiers and payloads on the server. Limit pagination and message/document sizes. Use optimistic concurrency for edits and idempotency for externally visible writes. For internal events, persist the record and activity consistently using transactions where supported or a recoverable outbox pattern.

## 16. GitHub integration implementation detail

Separate identity, workspace admission, repository authorization and write permission. Audit current callback behavior, especially state validation and replay prevention; require a bound, single-use state and secure cookies. Bootstrap admin emails only from verified GitHub email data. Do not treat default contributor provisioning as sufficient admission to private organization data.

Proposed server configuration: REXILLAR_GITHUB_APP_ID, REXILLAR_GITHUB_APP_PRIVATE_KEY, REXILLAR_GITHUB_INSTALLATION_ID. Verify names against implementation; preserve existing configuration during migration. Mint installation tokens server-side using Octokit, cache only until shortly before expiry, invalidate on authorization failure, and never send to browser. Request repository metadata, issues, pull requests and checks/actions read permissions only as required. Add write permission only for approved issue operations. Installation scope and user workspace authorization must both pass.

Sync flow: discover authorized repositories -> intersect admin selection -> paginate source records -> upsert by stable ID -> reconcile closed/deleted/revoked records -> record per-repository outcome and freshness -> invalidate affected views. Partial failures preserve previous cache and expose affected repositories. Handle rate-limit headers and Retry-After; bounded exponential backoff with jitter; no retry storm. Verify webhook raw-body HMAC before parsing; deduplicate delivery ID; process supported event types; acknowledge only after durable receipt or successful processing. Use reconciliation for missed deliveries. Do not assume a persistent worker exists on serverless hosting; choose a bounded request or approved durable queue based on actual deployment constraints.

External action flow: preview exact target/change -> confirm -> recheck membership and current repository permission -> execute once -> audit result -> refresh cache. If provider result is ambiguous, reconcile before retrying. Never automatically merge PRs, publish releases, change repository visibility or trigger deployments.

## 17. Mobile application architecture

Responsive web is the first deliverable. Capacitor packaging is a separate gate, not a static export of a server-dependent Next.js app. Keep API and database server-hosted; evaluate a bundled client with HTTPS API versus a hosted shell before choosing. Validate system-browser OAuth, verified app/universal links, callback allowlist, session cookie/token strategy and logout. Never embed GitHub secrets in APK or localStorage. Use secure platform storage only when required and supported. Do not assume iOS build availability; Android first.

Mobile navigation: Home, My Work, Projects, Workstream, More (preserve current labels). More contains Inbox, Engineering, Knowledge, Personal and Settings when shipped. Use safe areas, native back behavior, keyboard resize, touch targets, offline banner and explicit retry. Offline writes are deferred until conflict-safe queueing exists; never pretend an unsaved mutation succeeded. Push notifications require opt-in, device token revocation and privacy-safe payloads. Test on physical Android device, slow network, background/resume, rotation and keyboard-open forms.

## 18. Performance, security and release verification

Proposed budgets, not measured results: LCP <=2.5s, INP <=200ms, CLS <=0.1 at the 75th percentile where field data exists. Establish baseline with production build and representative network/device. Lazy-load editor, charts and board; avoid fetching every dashboard module on navigation; paginate server queries; avoid N+1 database reads. Keep sensitive records out of shared caches and static rendering. Use structured redacted logs and request IDs. Define retention and backup/restore policy before production expansion.

| Test ID | Scenario | Required result |
|---|---|---|
| AUTH-01 | Signed-out protected route and API | Redirect for page; 401 for API |
| AUTH-02 | Signed-in nonmember | No private workspace access |
| AUTH-03 | Contributor attempts admin mutation | Server rejects |
| AUTH-04 | Cross-project/repository/owner ID substitution | No unauthorized data or mutation |
| UI-01 | Long lists at six viewport widths | Single primary scroll; no accidental overflow |
| UI-02 | Keyboard-only task creation and dialog | Focus managed and returned |
| UI-03 | Mobile keyboard and bottom navigation | Composer and submit reachable |
| TASK-01 | Create, assign, edit, move, reload | Same persisted task across views |
| TASK-02 | Failed board update | Rollback and actionable error |
| GH-01 | Invalid/expired installation token | Safe diagnostic; no false zero counts |
| GH-02 | Duplicate/invalid webhook | Deduplicated/rejected respectively |
| GH-03 | Confirmed external mutation | One provider action and audit entry |
| GH-04 | Repository access revoked | Cached private data no longer exposed |
| CHAT-01 | Post in triage | Not visible in release room |
| PRIV-01 | Two users access personal records | Owner-only isolation |
| DEMO-01 | Public fixture interaction | No production DB or GitHub calls |
| DOC-01 | Unsafe markup and conflicting edits | Sanitized output and conflict recovery |
| MOBILE-01 | Background/resume and offline | Accurate timer/session and honest network state |

Retain scripts/smoke-rexillar.mjs; it is not a substitute for signed-in persistence testing. Configure ESLint compatible with installed Next.js version, noninteractive lint command, TypeScript checks for migrated modules, Vitest and Playwright. CI runs install from lockfile, lint, typecheck, tests and build. Live writes only in explicitly approved disposable repository. Verify OAuth callback in browser with configured HTTPS origin. Do not change hosting plan or repository visibility without approval.

## 19. Implementation sequence and evidence

1. Foundation: audit AppShell, route aliases, legacy redirects, scrolling and tokens; add tests and screenshot baseline.
2. Project execution: activity and decisions, task edit/lifecycle, assignment, accessible board; connect My Work to actual tasks.
3. Connectivity: diagnostics first, then installation-token minting and repository authorization; verify live reads.
4. Collaboration: inbox, project channels, teams, documents, milestones, cycles and calendar.
5. Engineering: synchronize checks/reviews/releases before exposing readiness; then infrastructure, incidents and analytics.
6. Mobile: responsive acceptance, Android packaging, device testing, performance and security regression.

This ordering reconciles the previous PRD with the latest tracker, which places project activity/task lifecycle before App-token work. Integration-dependent features remain gated until verified. For every slice record owner, route, API, model, test IDs, screenshot evidence, commit, status and blockers in HQ_DELIVERY_TRACKER.md. Status values: planned, in progress, implemented-unverified, verified, blocked. A successful build alone does not establish feature completion.

## 20. Coding-agent execution directive

Read this PRD, the implementation guide and delivery tracker. Inspect actual repository, package versions, schemas and reference designs. Identify reusable components and contradictions before editing. Start with the smallest complete vertical slice. Do not create all routes as empty shells. Keep existing OAuth, project/task records, room messages, personal records and legacy redirects compatible. Never expose fake live data. Do not make external writes, paid infrastructure changes or destructive migrations without explicit approval. At each checkpoint report changed files, commands and actual results, verified workflows, unverified assumptions and blockers. Update the tracker only with evidence. Stop expansion when a release gate fails and fix the failure first.

## 21. Source and decision record

- HQ_DELIVERY_TRACKER.md (2026-12-10): reported delivery states and next slices.
- REXILLAR_HQ_IMPLEMENTATION.md (2026-12-10): existing routes, models, OAuth, sync, legacy boundaries and deployment instructions.
- Rexillar_HQ_PRD.md (v1): prior target product scope.
- New library choices, tokens, page contracts, performance budgets, admission hardening and API proposals are recommendations, not verified repository facts. Confirm package compatibility, membership policy, mobile packaging architecture, hosting constraints and live credentials before release. No source code or live deployment was audited for this PRD.
