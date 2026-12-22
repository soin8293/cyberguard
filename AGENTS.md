# AGENTS.md — AmirahCo CyberSec Platform

Read this first. It is the contract for any AI agent or developer adding code to this repo.

## Windows review entry

When the user asks to start, launch or run CyberGuard on Windows, run one read-only device check including installed apps and open its verified dashboard. Never open the viewer, a dev server or an earlier report first. Reading the repo, setup alone, development and saved-report requests do not authorize a new check.

Run .\CyberGuard.cmd once from the repository root. The bundled windows folder contains the runtime. Do not build the kit or start Vite for a normal launch. Check the exit status and new dashboard path. For a user-specified browser use Check once from windows and open the verified result there. Read [the agent guide](tools/agent-guide.md) for verification, saved reports and follow-ups.

The default workspace is [CyberGuard](START_HERE.md). Follow the [agent guide](tools/agent-guide.md). The review and its CLI never mount demo providers. Use src/main.tsx for the review entry, src/utils/deviceReview.ts, toolkitReview.ts and readHandoff.ts for local evidence, and the shared DeviceReview renderer. Do not send reports or summaries to services. The application rules for Firebase, routing, DashboardLayout and dataTransformers below apply to the archived simulation, which is not mounted.

## Stack

React 18 + Vite 5 + TypeScript 5 + Tailwind CSS 3 + shadcn/ui (Radix) + React Router 6 +
TanStack Query + framer-motion + recharts + lucide-react. Firebase is the (optional) backend;
the app falls back to demo mode when Firebase env vars are absent.

Commands: `npm run dev` (port 8080), `npm run build`, `npm run lint`.

## Directory map

| Path | Purpose | Details |
| --- | --- | --- |
| `src/pages/` | One file per route, registered in `src/App.tsx` | [README](src/pages/README.md) |
| `src/components/` | Feature-scoped UI, grouped by domain folder | [README](src/components/README.md) |
| `src/components/ui/` | shadcn/ui primitives — do not hand-edit | [README](src/components/ui/README.md) |
| `src/features/` | Domain modules: hooks + services per domain | [README](src/features/README.md) |
| `src/hooks/` | Cross-cutting hooks (real-time data, stats, toast, mobile) | [README](src/hooks/README.md) |
| `src/services/` | API clients, Firebase, demo data, WebSocket, Kibana | [README](src/services/README.md) |
| `src/contexts/` | React context providers (test mode, sidebar) | [README](src/contexts/README.md) |
| `src/config/` | Environment config + feature flags | [README](src/config/README.md) |
| `src/types/` | Shared TypeScript contracts (backend + component props) | [README](src/types/README.md) |
| `src/utils/` | Pure helpers, mainly backend→UI data transformers | [README](src/utils/README.md) |
| `config/` | ELK stack (Elasticsearch, Logstash, Kibana, Filebeat) configs | [README](config/README.md) |

Full annotated map with data flow: [`docs/CODEBASE_MAP.md`](docs/CODEBASE_MAP.md).

## Layering rules (do not violate)

```
pages  →  feature components  →  ui primitives
  ↓            ↓
features/hooks  →  services  →  config/types
```

- Pages own layout and route-level state; they must not call `fetch` directly.
- Components receive data via props or a hook; never import `services/*` from a component.
- Services never import React.
- `src/utils/dataTransformers.ts` is the only place backend payloads become UI models.
- Every service must behave correctly when `IS_DEMO_MODE` is true (return demo data, never throw).

## UI conventions

- **Colors are tokens only.** Use `bg-background`, `text-muted-foreground`, `border-border`,
  `bg-primary`, plus the security palette `danger` / `warning` / `success` / `info`
  (each with `-muted` / `-subtle` variants) and `cyber.*`. Never write `text-white`,
  `bg-black`, or `bg-[#hex]` in a component — it breaks dark mode.
- **Semantic meaning of the security palette:** `success` = low/resolved, `warning` = medium,
  `danger` = high/critical, `info` = informational/in-progress.
- **Typography:** Poppins when locally available, system fallback configured in `src/index.css`. Page title `text-3xl font-bold`,
  section heading `text-sm font-medium`, body `text-sm`, meta `text-xs text-muted-foreground`.
- **Radius:** driven by `--radius` (0.75rem) — use `rounded-lg` / `rounded-md`.
- **Surfaces:** `Card` from `ui/card`, or the `.glass` / `.glass-card` utilities from `index.css`.
- **Icons:** `lucide-react` only, `h-4 w-4` inline, `h-5 w-5` in headers.
- **Motion:** framer-motion; standard entrance is
  `initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}`,
  staggering siblings with `delay: index * 0.05`.
- **Class merging:** always `cn()` from `@/lib/utils`.
- **Imports:** absolute `@/` alias for anything outside the current folder.

## Adding things — recipes

**New page:** create `src/pages/Foo.tsx` → wrap in `DashboardLayout` → add `<Route>` in
`src/App.tsx` → add nav entry in `src/components/layout/Sidebar.tsx`.

**New feature component:** put it in `src/components/<domain>/`, default-export it, type its props
with an exported `interface FooProps`, and compose from `ui/` primitives.

**New domain (e.g. "assets"):** `src/features/assets/hooks/useAssetData.ts` +
`src/features/assets/services/`, backend type in `src/types/backend.ts`, transformer in
`src/utils/dataTransformers.ts`, endpoints in `src/services/api/endpoints.ts`,
demo fixtures in `src/services/demoData.ts`, feature flag in `src/config/features.ts`.

**New notification source:** emit through `useNotifications` (`src/components/notifications/hooks/`)
with `type`, `priority`, and enough text for `NotificationItem` to route the click.

## Naming

`PascalCase.tsx` for components, `useCamelCase.ts` for hooks, `camelCaseService.ts` for services,
`camelCase.ts` for utils/config. shadcn primitives stay `kebab-case.tsx`.

## When editing

Keep each folder's `README.md` current: if you add a file, add its row to that folder's table.


## Project planning workspace

For a saved Windows device review use [the local agent guide](tools/agent-guide.md). The portable entry is `agent-dist/cyberguard.cjs`. Keep raw reports outside the web project. Never infer device identity, approval, or current state from a saved report.

For project setup, the AI-agent defense direction, or staged feature work, read [project/AGENTS.md](project/AGENTS.md), then [project/CONTEXT.md](project/CONTEXT.md). Current status is [project/status.md](project/status.md). Existing code paths and the rules above remain authoritative. The project-local ICM copy and provenance are documented in [project/tools/README.md](project/tools/README.md).
