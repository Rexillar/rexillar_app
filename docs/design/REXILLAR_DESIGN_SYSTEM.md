# Rexillar HQ Design System

**Last updated:** 2026-12-10  
**Stack:** Tailwind CSS 3.4, Radix UI, `class-variance-authority`, `motion/react` (`LazyMotion` + `domAnimation`), `lucide-react`, `cmdk`, `sonner`

---

## Semantic Tokens

| Token | Value | Usage |
|---|---|---|
| `canvas` | `#0C0D10` | Primary application viewport background |
| `sidebar` | `#111216` | Fixed/collapsible left navigation rail |
| `surface` | `#14161B` | Cards, panels, tables, and drawers |
| `elevated` | `#1B1E24` | Popovers, tooltips, command palette |
| `accent` | `#C8F65D` | Primary actions, active nav indicator, key metrics |
| `border` | `rgba(255,255,255,0.08)` | Hairline structural dividers |
| `text` | `#F4F4F5` (zinc-100) | Primary headings and body |
| `text-muted` | `#71717A` (zinc-500) | Metadata and monospace labels |

## Motion & Accessibility Rules
- Micro-interactions: `120–160ms` (`cubic-bezier(0.2, 0, 0, 1)`).
- Springs: `stiffness: 450, damping: 35` for shared `layoutId` nav indicators; `stiffness: 380, damping: 32` for mobile bottom sheets.
- Reduced motion: `<MotionConfig reducedMotion="user">` + `@media (prefers-reduced-motion: reduce)` CSS parity.
- Single-scroll shell: `100dvh` outer container, pinned `52px` topbar, single `.overflow-y-auto` content region.
