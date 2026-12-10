# Rexillar HQ — Architecture Explorer Specification

**Route:** `/hq/architecture`  
**API:** `GET /api/hq/architecture`  
**Graph Engine:** `@xyflow/react` + `elkjs`

---

## Seven Top-Level Architecture Groups

1. **Client** — Browsers, frontend frameworks, mobile runtimes
2. **Backend** — Server runtimes, frameworks, and API services
3. **Data** — Databases, caches, storage, and queues
4. **Infrastructure** — Hosting, IaC, networking, and cloud services
5. **Delivery** — Containers, builds, deployment pipelines, and CI/CD
6. **Third-party services** — External vendors and API integrations
7. **Observability** — Logging, tracing, monitoring, metrics, and error tracking

## Evidence Contract
Every detected technology node carries:
- `name`, `category` (one of the 7 groups)
- `evidencePath`, `manifestDeclaration`
- `repository`, `commitSha`, `version`, `confidence`
- `roleDescription`, `githubUrl`
- Confirmed incoming/outgoing dependency edges
