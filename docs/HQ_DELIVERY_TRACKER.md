# Rexillar HQ delivery tracker

Last updated: 2026-12-10

The target architecture is deliberately being delivered as connected vertical slices. A route or model is not counted complete unless it has a working authorization boundary and a usable workflow.

## Current implementation

Issue #2 adds a pull-request check that installs dependencies from the lockfile, runs ESLint, builds the application and runs HTTP checks against the production server. The repository currently contains JavaScript, with no standalone type-check script. The workflow invokes that script when one is added. The public smoke covers the landing page, demo and login. Signed-in persistence and role isolation require separate coverage.

| Area | State | Evidence |
| --- | --- | --- |
| Public product entry and deterministic demo | Implemented | `/`, `/demo`, `ProductPreview` |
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
5. The workspace exposes the linked repositories and current project metadata; it creates no fake tasks or GitHub records.

## Next slices, in order

1. Project activity and decision records: explicit internal context linked to projects and GitHub URLs.
2. Task edit and lifecycle controls, then an accessible board derived from actual task status.
3. Integration diagnostic screen: selected repositories, last successful sync, permissions/token error class, and recovery actions.
4. GitHub App installation-token implementation: replace the manually supplied token flow.
5. Release/review data: only after check and review data are actually synchronized.

## Contributor admission (#7)

New and previously provisioned contributors need administrator approval in Settings. Approval records the administrator and timestamp. An administrator listed in REXILLAR_ADMIN_EMAILS must sign in again with a verified GitHub email. Existing maintainers retain their role. Pending contributors can use personal account functions.
