# Rexillar HQ — Git Station & Commit DAG Specification

**Route:** `/hq/git`  
**APIs:** `GET /api/hq/git`, `GET /api/hq/git/commit`

---

## Deterministic Lane Algorithm

1. Fetch commits (`GET /repos/Rexillar/{repo}/commits?sha={branch}&per_page=40`) preserving topological/GitHub order.
2. Maintain an `activeLanes` array of expected parent SHAs:
   - When visiting commit `C`: find the first index `i` in `activeLanes` equal to `C.sha` (or allocate a new lane if none).
   - `C.lane = i`.
   - Replace `activeLanes[i]` with `C.parents[0]?.sha` (if present, else `null`).
   - For each secondary parent `P` (`C.parents.slice(1)`), if `P.sha` is not already in `activeLanes`, assign it to the first `null` slot or push a new lane.
3. Render SVG edges from `(C.lane, rowIndex)` to `(parentLane, parentRowIndex)` using cubic Bezier curves.
4. **Rule:** Never infer merges from timestamps; use `commit.parents` SHAs exclusively.
