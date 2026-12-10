# Rexillar HQ — implementation guide

Last reviewed: 2026-12-10

## Purpose

Rexillar HQ is a Next.js and MongoDB workspace for coordinating authorized GitHub repository work with internal operational context and private follow-through. GitHub remains the source of truth for issues and pull requests; Rexillar stores a synchronized cache and internal coordination records.

This document distinguishes **implemented behavior** from the larger organization-operating-system roadmap. It does not claim production readiness for integrations that have not been verified with a live GitHub App installation.

## What works today

### Public product entry

- `/` is the public Rexillar HQ product page.
- `/demo` is a public, read-only simulation. `DemoWorkspace.jsx` lets visitors select fixture projects and filter tasks by status using `lib/demo-fixtures.js`. The simulation uses local fixture data.
- `/hq` is the authenticated operational command center.
- Public **Open HQ** controls route to `/login`. Direct access to protected pages also takes signed-out visitors to login.
- `/login` starts GitHub OAuth identity sign-in at `/api/auth/github/start`.
- The browser favicon, home-screen icon, and manifest use `public/Rexillar-R-Monogram.png`.

### Workspace navigation

- Desktop navigation groups Overview, My Work, Projects, Issues & PRs, Workstream, Personal, and Settings.
- Mobile navigation exposes Home, My Work, Projects, Workstream, and More. The content scrolls independently of the navigation and reserves room for the bottom bar.
- My Work uses `/rexillar?view=mywork`. The old `?view=my-work` link and bare `/rexillar` open the same view. The issue queue uses `?view=issues`, and Team Today uses `?view=team`.
- Old OPS page links such as `/calendar`, `/today`, and `/gate` redirect to HQ. `/tasks` redirects to Personal. Legacy API families are unavailable through the Rexillar runtime. Existing stored records remain available for a separate migration or export.

### Authentication and authorization

1. A visitor requests `/api/auth/github/start`.
2. The start route redirects to the configured callback's origin if needed. On that origin it saves a ten-minute state record and sets a matching HTTP-only cookie before redirecting to GitHub.
3. HTTP `307` is expected at the start route. Follow the redirect in the browser to complete OAuth.
4. The callback checks the unexpired state record or matching cookie, exchanges the code, establishes a signed session, clears the state cookie, and redirects to My Work. Middleware checks the session on protected routes.
5. `WorkspaceMember` is provisioned on first authorized access. Emails listed in `REXILLAR_ADMIN_EMAILS` become `ADMIN`; other users default to `CONTRIBUTOR`.

Do not test `/api/auth/github/start` with an API client expecting JSON. Test it through a browser and complete the configured GitHub OAuth callback flow.

### GitHub-connected work

- `WorkspaceIntegration` stores selected repository names for the `Rexillar` organization.
- `POST /api/rexillar/sync` is maintainer-only. It reads repositories, open issues, and open pull requests using the server-side GitHub token and caches them as `GitHubRecord` documents.
- `GET /api/rexillar/triage` serves authenticated cached issue or pull-request records and derives a simple explanation for why work requires attention.
- `/hq/triage` renders open cached issues; `/hq/release` renders open cached pull requests.
- Existing external assignment actions retain their confirmation flow. The product does not merge pull requests, publish releases, delete repositories, or trigger deployments.

### Internal coordination

- `/team` is the organization-wide `#team-work` room.
- `/hq/room/triage`, `/hq/room/release`, `/hq/room/maintainers`, and `/hq/room/contributors` are scoped internal rooms.
- `TeamMessage.channel` scopes new messages. Existing messages with no `channel` remain visible in `#team-work` for compatibility.
- `GET` and `POST /api/rexillar/messages` validate room names and only permit links to the Rexillar GitHub organization.
- `/personal` lists and creates owner-scoped notes and tasks, and saves private task status changes through the existing owner-scoped task API.

### Organization projects and internal tasks

- `/hq/projects` lists internal organization projects. `/hq/projects/[id]` shows project status, health, owner, target date, linked repositories, and project tasks.
- Admins and maintainers can create projects and internal tasks. Repository links are limited to the workspace's selected repositories. A task can optionally link to a Rexillar GitHub issue or pull request.
- Project APIs support list/create, detail/update, and project-scoped task list/create. The task table shows current status and exposes creation. `PATCH /api/hq/tasks/[id]` supports changes to title, description, status, and priority.

## Application map

```text
Public site (/, /demo)
      |
      +-- Open HQ --> /login
                                                |
GitHub OAuth -> /api/auth/github/start -> GitHub -> callback -> signed session
                                                |
                                     WorkspaceMember role
                                                |
                          My Work / HQ / projects / rooms
                                                |
              GitHubRecord cache <--- maintainer sync <--- GitHub API
                                                |
                                    TeamMessage / private records
```

## Data model

| Model | Responsibility |
| --- | --- |
| `User`, `OAuthState`, `OAuthConnection` | GitHub identity, OAuth state, and encrypted connection data. |
| `WorkspaceMember` | User-to-workspace role and optional GitHub profile/availability. |
| `WorkspaceIntegration` | Connected organization and selected repositories. |
| `GitHubRecord` | Cached GitHub issue, pull request, and milestone data. Unique by organization, kind, repository, and GitHub ID. |
| `GitHubAudit`, `WebhookDelivery` | GitHub action and webhook-delivery history. |
| `TeamMessage` | Internal coordination messages, now scoped by `channel`. |
| `OrganizationProject`, `OrganizationTask` | Internal project metadata and project-scoped tasks, with optional GitHub links. |
| `PersonalNote`, `Task` | Owner-scoped notes and tasks used by Personal. |
| Legacy models | Earlier personal-OS modules remain in the repository and are not represented as new Rexillar HQ capabilities. |

## Key routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Product landing page. |
| `/demo` | Public | Isolated deterministic demonstration. |
| `/login` | Public | GitHub OAuth entry. |
| `/hq` | Signed-in | HQ overview and navigation. |
| `/hq/projects`, `/hq/projects/[id]` | Signed-in | Organization portfolio and project workspace. |
| `/hq/triage` | Signed-in | Cached GitHub issue queue. |
| `/hq/release` | Signed-in | Cached GitHub pull-request queue. |
| `/hq/room/[room]` | Signed-in | Validated internal rooms. |
| `/rexillar` | Signed-in | Existing GitHub action workflow. |
| `/team` | Signed-in | Organization-wide workstream. |
| `/personal` | Signed-in | Private execution area. |
| `/account` | Signed-in | Account/member context. |

## Required environment configuration

Never commit real values. Configure them in the deployment provider and local `.env.local`.

| Variable | Used for |
| --- | --- |
| `MONGODB_URI` | MongoDB connection. |
| `SESSION_SECRET` | Signed application session. |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | OAuth connection encryption. |
| `GITHUB_OAUTH_CLIENT_ID` | GitHub OAuth App identity. |
| `GITHUB_OAUTH_CLIENT_SECRET` | GitHub OAuth App secret. |
| `GITHUB_OAUTH_REDIRECT_URI` | Exact OAuth callback URL. |
| `REXILLAR_ADMIN_EMAILS` | Comma-separated, verified bootstrap admin emails. |
| `REXILLAR_GITHUB_TOKEN` | Current server-side GitHub API token used by the implementation. |
| `REXILLAR_GITHUB_WEBHOOK_SECRET` | HMAC verification for GitHub webhook deliveries. |
| `REXILLAR_GITHUB_APP_INSTALL_URL` | Optional Settings link to GitHub App installation. |

## Local development and verification

```powershell
npm install
npm run build
npm run dev
```

`npm run build` is the current local release check. `next lint` opens the Next.js ESLint setup prompt. Stop any development process using `.next` before building, or set `OPS_BUILD_DIR` for an isolated local check.

After building, run `node scripts/smoke-rexillar.mjs` to check legacy redirects, API authentication, the private workspace shell, and the public simulation against a local production server. The smoke test uses a temporary session key and does not read or write workspace records.

Suggested verification order:

1. Open `/demo` and confirm it labels itself as simulation.
2. Open `/hq` while signed out and confirm redirect to `/login`.
3. Complete GitHub OAuth in a browser. A `307` at the start route is expected.
4. As a configured admin, select authorized repositories and run synchronization.
5. Confirm cached records appear in `/hq/triage` and `/hq/release`.
6. Post a test message in `#triage` and verify it does not appear in `#release`.
7. Test any GitHub mutation only using the existing confirmation screen and a deliberately chosen non-production issue.
8. Switch between My Work and Issues & PRs from the shell and from the page filters. Check direct links and browser navigation, then verify the layout on a narrow viewport.
9. Create an internal project and task with a maintainer account, then verify the project and task are visible after a reload.

## Vercel release

- Deploy the linked `rexillar-app` project using the Next.js framework preset and `npm run build`. Leave Output Directory at its framework default, and leave `OPS_BUILD_DIR` unset on Vercel so Next.js writes `.next`.
- Keep environment values in Vercel project settings. For OAuth, configure the same full HTTPS callback URL in Vercel and GitHub, ending in `/api/auth/github/callback`.
- From the linked checkout, run `vercel --prod --yes --archive=tgz`. `.vercelignore` excludes local environment files, credentials, and generated outputs.
- Verify the landing page, the simulation, signed-out redirects, and the canonical OAuth start redirect. Use a signed-in account for the OAuth callback and private workspace checks.

## Current limitations and next implementation slices

- The integration helper currently consumes a server-side token (`REXILLAR_GITHUB_TOKEN`). It does not yet mint short-lived GitHub App installation tokens from App ID/private key/installation ID.
- GitHub CI check status, deployment health, release metadata, review state beyond requested reviewers, and rate-limit diagnostics are not synchronized.
- Project boards, cycles, project milestones, documents, inbox, incidents, and analytics remain roadmap items. Some similarly named legacy personal tools have separate data and routes.
- There is no committed test suite or configured ESLint setup.
- The public demo is static by design. It is safe for product evaluation but not an end-to-end GitHub integration test.
- Do not insert artificial issues, pull requests, or releases into the live Rexillar GitHub organization to make HQ appear populated. Use `/demo` or a dedicated disposable test repository after explicit owner approval.

## Recommended safe next phase

1. Implement GitHub integration diagnostics: token source, repository selection, last sync, permissions, error reason, and rate-limit state.
2. Replace the long-lived token path with GitHub App installation-token minting.
3. Extend the project workspace with task editing and a board backed by real task status.
4. Add tests for authorization, sync, message-room isolation, and confirmed mutation behavior before broader product expansion.
