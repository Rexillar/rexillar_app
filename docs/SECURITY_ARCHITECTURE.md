# Rexillar HQ — Security Architecture

**Last updated:** 2026-12-10

---

## 1. Identity vs. Workspace Admission
- **GitHub OAuth (`/api/auth/github/*`)** establishes user identity only (`User` + signed `jose` HTTP-only session cookie).
- **Explicit Admission (`WorkspaceMember.admissionStatus`):**
  - Emails listed in `REXILLAR_ADMIN_EMAILS` are bootstrapped as `ADMIN` (`ADMITTED`).
  - All other first-time GitHub OAuth sign-ins are recorded as `PENDING` and **rejected with `403`** by `memberFor(session)` until an `ADMIN` explicitly admits them in `/hq/members` (`PATCH /api/hq/members`).
  - `REVOKED` members are immediately blocked on every protected API call.

## 2. GitHub App Installation Tokens
- `lib/rexillar.js` supports `@octokit/auth-app` (`REXILLAR_GITHUB_APP_ID`, `REXILLAR_GITHUB_APP_PRIVATE_KEY`, `REXILLAR_GITHUB_INSTALLATION_ID`) with in-memory token caching and automatic refresh 5 minutes prior to expiry.
- On `401` responses from GitHub, the cached installation token is immediately invalidated.
- Public read-only `GET` endpoints fall back to unauthenticated public GitHub API access when no token is configured; all external writes (`POST`/`PUT`/`PATCH`/`DELETE`) strictly require server-side credentials.

## 3. Input Validation & Auditability
- **Webhook HMAC:** `webhookValid()` verifies `X-Hub-Signature-256` using `crypto.timingSafeEqual` with buffer-length parity checks.
- **Path Traversal Guard:** `validateDocPath()` restricts `/hq/docs` reads and writes strictly to `README.md` or `docs/**/*.md`.
- **Immutable Audits:** `GitHubAudit` and `DocumentationAudit` record actor, target, action, and outcome.

## Platform and organization access

Public exploration reads anonymous GitHub data. Personal records use the signed-in account. Shared services still check organization admission. GitHub issue writes require explicit installation configuration, a selected repository, the matching stable GitHub ID and current GitHub write permission. The organization default on GitHub is read. Main requires a pull request and a passing verify check.
