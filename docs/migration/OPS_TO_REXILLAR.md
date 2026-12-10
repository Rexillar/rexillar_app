# Legacy OPS to Rexillar HQ Migration Record

**Last updated:** 2026-12-10

---

## Disposition of Legacy OPS Modules

| Legacy Route | Disposition | Action Taken |
|---|---|---|
| `/college` | **Deprecate & Remove** | Page directory `app/college` deleted; `middleware.js` redirects `/college` to `/hq`. |
| `/gate` | **Deprecate & Remove** | Page directory `app/gate` deleted; `middleware.js` redirects `/gate` to `/hq`. |
| `/gsoc` (12 pages) | **Deprecate & Remove** | Page directory `app/gsoc` deleted; `middleware.js` redirects `/gsoc/*` to `/hq`. |
| `/life` | **Deprecate & Remove** | Page directory `app/life` deleted; `middleware.js` redirects `/life` to `/hq`. |
| `/books` | **Deprecate & Remove** | Page directory `app/books` deleted; `middleware.js` redirects `/books` to `/hq`. |
| `/calendar`, `/tasks` | **Removed** | Deleted in prior cleanup; `middleware.js` redirects to `/hq` and `/personal`. |
| `/personal` | **Retain & Isolate** | Retained as **Rexillar Personal** with owner-scoped `Task` and `PersonalNote` isolation. |

## Database Cleanup Protection
Legacy OPS records in MongoDB (`tasks`, `projects`, `calendarplans`, etc.) are never deleted automatically during app startup. Use `scripts/reset-rexillar-clean.mjs` (dry-run by default; `--apply` to execute).
