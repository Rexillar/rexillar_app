# Rexillar HQ

**Rexillar HQ** is a GitHub-connected organization operating system for engineering teams—combining project execution, GitHub issue/PR triage, release coordination, team workstreams, and owner-isolated personal execution in one fast, dark-first workspace.

---

## Key Capabilities

- **Organization Overview (`/hq`)** — Operational summary of active projects, triage queues, release readiness, and GitHub sync health.
- **Project Portfolio & Workstations (`/hq/projects`, `/hq/projects/[id]`)** — Create internal organization projects, link authorized repositories, and manage internal tasks with slide-over detail drawers and optimistic updates.
- **GitHub Triage & Release Queues (`/hq/triage`, `/hq/release`, `/rexillar`)** — Synchronize open issues and pull requests from selected organization repositories with workload-aware triage and explicit confirmation before external writes.
- **Room-Scoped Workstream (`/team`, `/hq/room/[room]`)** — Dedicated coordination channels (`announcements`, `team-work`, `triage`, `release`, `maintainers`, `contributors`) with membership isolation.
- **Rexillar Personal (`/personal`)** — Owner-scoped private tasks and notes isolated from organization feeds and GitHub.
- **Interactive Demo (`/demo`)** — Read-only deterministic fixture workspace that runs without a database or GitHub credentials.

---

## Architecture & Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router, React 18) |
| **Database** | MongoDB Atlas + Mongoose |
| **Auth & Security** | GitHub OAuth 2.0, encrypted session cookies (`jose`), HMAC-verified webhooks |
| **UI & Motion** | Radix UI (`Dialog`, `Tooltip`), `motion` (`LazyMotion` + `MotionConfig`), `cmdk` (`Cmd/Ctrl+K`), `sonner`, `lucide-react` |
| **Typography** | Self-hosted `Inter` & `JetBrains Mono` via `next/font/google` |
| **Mobile Packaging** | Capacitor 6 (Android) |

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and configure:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `SESSION_SECRET` | Secret for signing user session cookies |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | Encryption key for stored OAuth tokens |
| `GITHUB_OAUTH_CLIENT_ID` | GitHub OAuth App client ID (identity sign-in) |
| `GITHUB_OAUTH_CLIENT_SECRET` | GitHub OAuth App client secret |
| `GITHUB_OAUTH_REDIRECT_URI` | Full callback URL ending in `/api/auth/github/callback` |
| `REXILLAR_ADMIN_EMAILS` | Comma-separated verified admin emails for workspace bootstrap |
| `REXILLAR_GITHUB_TOKEN` | Short-lived server-side GitHub App installation token |
| `REXILLAR_GITHUB_WEBHOOK_SECRET` | Secret for verifying `/api/rexillar/webhook` HMAC signatures |
| `REXILLAR_GITHUB_APP_INSTALL_URL` | *(Optional)* GitHub App installation URL linked from Settings |

> Without GitHub App credentials, Rexillar HQ remains usable for internal projects, workstreams, and personal execution while displaying clearly labeled empty/disconnected states for GitHub queues.

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or `/demo` to explore without database setup).

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build (`NODE_OPTIONS="--max-old-space-size=4096"` recommended on Windows) |
| `npm run start` | Start production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run migrate:rexillar` | Dry-run workspace migration (pass `-- --apply` to execute) |
| `npm run build:apk` | Build Capacitor Android APK (PowerShell) |

---

## Documentation

- [Master PRD v2.0](docs/Rexillar_HQ_Master_PRD_v2.md)
- [HQ Implementation & Deployment Guide](docs/REXILLAR_HQ_IMPLEMENTATION.md)
- [HQ Delivery Tracker](docs/HQ_DELIVERY_TRACKER.md)

## Reuse permissions

For reuse of Rexillar-owned source, request written permission from Mohitrajsinh Jadeja. See [source code terms](LICENSE.md).
