# Rexillar HQ — Test & Verification Report

**Date:** 2026-12-10

---

## Automated Test Suites

| Suite | Command | Scope |
|---|---|---|
| **Unit & Security (Vitest)** | `npm test` | Webhook HMAC verification, `/hq/docs` path traversal prevention, strict workspace admission (`PENDING`/`ADMITTED`/`REVOKED`), maintainer RBAC (`tests/security.test.js`) |
| **E2E & Accessibility (Playwright + axe-core)** | `npm run test:e2e` | Signed-out route redirects, `401` API protection, zero horizontal overflow across `390px`–`1920px`, WCAG 2.2 AA critical checks on `/demo` (`tests/e2e/workstation.spec.js`) |
| **CI Pipeline** | `.github/workflows/ci.yml` | Runs `npm ci`, `npm test`, `npm run build`, and `npx playwright test` |
