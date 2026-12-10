# Rexillar HQ — Engineering Context Graph

**API:** `GET /api/hq/context?repo=<name>`  
**Engine:** `lib/context-graph.js`  
**UI:** `components/ContextInspector.jsx` (accessible from the topbar across all workstations)

---

## Connected Entities & Provenance

| Source | Relation | Target | Provenance |
|---|---|---|---|
| `Repository` | `TRACKS_EXECUTION` | `OrganizationProject` | `verified` (linked `repositoryNames`) |
| `OrganizationProject` | `CONTAINS_TASK` | `OrganizationTask` | `verified` (`projectId` foreign key) |
| `OrganizationTask` | `LINKED_GITHUB_RECORD` | `GitHubRecord` | `verified` (`linkedGitHubUrl`) |
| `Repository` | `HAS_OPEN_ISSUE` / `HAS_OPEN_PR` | `GitHubRecord` | `verified` (GitHub repository sync) |
| `Repository` | `DOCUMENTS_REPO` | `DocumentationDraft` | `verified` (`repository` + `filePath`) |
| `Repository` | `GOVERNS_ARCHITECTURE` | `OrganizationDecision` | `verified` when linked to project/URL, `inferred` otherwise |
