# Rexillar HQ — implementation guide

Last reviewed: 2026-12-10

## Purpose

Rexillar HQ is a Next.js and MongoDB workspace for coordinating authorized GitHub repository work with internal operational context and private follow-through. GitHub remains the source of truth for issues and pull requests; Rexillar stores a synchronized cache and internal coordination records.

This document distinguishes **implemented behavior** from the larger organization-operating-system roadmap. It does not claim production readiness for integrations that have not been verified with a live GitHub App installation.

## What works today

### Public product entry

- `/` is the public Rexillar HQ product page.
- `/demo` is a public, deterministic, read-only product simulation. It uses static fixture content rendered by `components/ProductPreview.jsx`; it never calls GitHub, MongoDB, or a mutation API.
- `/hq` is the authenticated operational command center.
- Public **Open HQ** controls route to `/hq`. The middleware sends unauthenticated visitors to `/login`.
- `/login` starts GitHub OAuth identity sign-in at `/api/auth/github/start`.

### Authentication and authorization

1. A visitor requests `/api/auth/github/start`.
2. The route creates an expiring `OAuthState` document and returns `NextResponse.redirect(authorizationUrl(state))`.
3. HTTP `307` is therefore the expected response from this endpoint: the browser is being redirected to GitHub; it is not a successful application session by itself.
4. The callback creates the application session. Middleware validates the signed session before it allows HQ, Rexillar, Workstream, or Personal routes.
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
- `/personal` preserves private execution surfaces already in the product.

## Application map

```text
Public site (/, /demo)
      |
      +-- Open HQ --> /hq --(session middleware)--> /login if signed out
                                                |
GitHub OAuth -> /api/auth/github/start -> GitHub -> callback -> signed session
                                                |
                                     WorkspaceMember role
                                                |
                              HQ / triage / release / rooms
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
| `PersonalNote`, `Task`, `CalendarPlan` | Existing private execution records. |
| Legacy models | Earlier personal-OS modules remain in the repository and are not represented as new Rexillar HQ capabilities. |

## Key routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Product landing page. |
| `/demo` | Public | Isolated deterministic demonstration. |
| `/login` | Public | GitHub OAuth entry. |
| `/hq` | Signed-in | HQ overview and navigation. |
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

Build result on 2026-12-10: `npm run build` completed successfully. `next lint` currently opens Next.js ESLint setup because no ESLint configuration has been committed yet; it is not a completed lint check.

Suggested verification order:

1. Open `/demo` and confirm it labels itself as simulation.
2. Open `/hq` while signed out and confirm redirect to `/login`.
3. Complete GitHub OAuth in a browser. A `307` at the start route is expected.
4. As a configured admin, select authorized repositories and run synchronization.
5. Confirm cached records appear in `/hq/triage` and `/hq/release`.
6. Post a test message in `#triage` and verify it does not appear in `#release`.
7. Test any GitHub mutation only using the existing confirmation screen and a deliberately chosen non-production issue.

## Current limitations and next implementation slices

- The integration helper currently consumes a server-side token (`REXILLAR_GITHUB_TOKEN`). It does not yet mint short-lived GitHub App installation tokens from App ID/private key/installation ID.
- GitHub CI check status, deployment health, release metadata, review state beyond requested reviewers, and rate-limit diagnostics are not synchronized.
- Projects, milestones, cycles, documents, decisions, incidents, analytics, and a full organization portfolio are not implemented as Rexillar HQ domain workflows.
- There is no committed test suite or configured ESLint setup.
- The public demo is static by design. It is safe for product evaluation but not an end-to-end GitHub integration test.
- Do not insert artificial issues, pull requests, or releases into the live Rexillar GitHub organization to make HQ appear populated. Use `/demo` or a dedicated disposable test repository after explicit owner approval.

## Recommended safe next phase

1. Implement GitHub integration diagnostics: token source, repository selection, last sync, permissions, error reason, and rate-limit state.
2. Replace the long-lived token path with GitHub App installation-token minting.
3. Add a small project domain slice: project creation, explicit repository linking, project detail, and internal tasks.
4. Add tests for authorization, sync, message-room isolation, and confirmed mutation behavior before broader product expansion.
