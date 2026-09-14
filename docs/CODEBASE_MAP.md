# Codebase Map

Annotated file-by-file map of the AmirahCo CyberSec Platform frontend.
Start at [`AGENTS.md`](../AGENTS.md) for the rules; this file is the atlas.

## Runtime flow

```text
main.tsx
  └── App.tsx ................ QueryClient + Tooltip + TestMode providers, Router, Toasters
        └── pages/*.tsx ...... route screens
              └── components/layout/DashboardLayout ... Sidebar + TopBar shell
                    └── components/<domain>/* ......... feature UI
                          └── components/ui/* ........ shadcn primitives
```

## Data flow

```text
Firebase / FastAPI / ELK
        │
   services/api/apiClient.ts ── endpoints.ts ── kibanaEndpoints.ts
        │                         │
   services/api/firebaseHandler.ts│  services/api/demoHandler.ts (IS_DEMO_MODE)
        │                         │
   services/enhancedApi.ts  ──────┘
        │
   utils/dataTransformers.ts  (backend payload → UI model)
        │
   features/<domain>/hooks/use<Domain>Data.ts
        │
   pages → components → ui
```

Real-time: `services/websocket.ts` → `hooks/useRealTimeData.ts` → domain hooks.
Simulation: `contexts/TestModeContext.tsx` injects synthetic threats/incidents so the whole
UI can be exercised without a backend.

## Routes

| Path | Page | Notes |
| --- | --- | --- |
| `/` | `pages/Login.tsx` | Entry screen, uses `components/login/LoginForm` |
| `/dashboard` | `pages/Dashboard.tsx` | Stat cards, threat charts, security tip |
| `/threats` | `pages/Threats.tsx` | Threat cards + detail view |
| `/incidents` | `pages/Incidents.tsx` | Incident timeline, detail panel, simulation |
| `/vulnerabilities` | `pages/Vulnerabilities.tsx` | Table + detail, patching flow |
| `/awareness` | `pages/Awareness.tsx` | Tips carousel, newsletter signup |
| `/chat` | `pages/Chat.tsx` | AI security assistant |
| `/settings` | `pages/Settings.tsx` | Preferences and integration config |
| `*` | `pages/NotFound.tsx` | Fallback |

`pages/Analytics.tsx` hosts the Kibana dashboards; register a `/analytics` route in `App.tsx`
when enabling it.

## Cross-system wiring

- **Threats → Incidents:** `TestModeContext.convertThreatToIncident`.
- **Threats/Incidents/Vulnerabilities → Notifications:** each domain pushes into
  `components/notifications/hooks/useNotifications`; `NotificationItem` marks read on click
  and routes to the originating page.
- **Everything → Charts:** `hooks/useThreatStatistics.ts` is the single source of counts for
  `components/charts/ThreatDistributionChart` and `ThreatTrendsChart`.

## Design tokens

Defined in `src/index.css` (`:root` and `.dark`) and exposed through `tailwind.config.ts`.

| Token group | Names | Use for |
| --- | --- | --- |
| Base | `background`, `foreground`, `card`, `popover`, `muted`, `border`, `input`, `ring` | Surfaces and text |
| Brand | `primary` (green 142 70% 45%), `accent`, `secondary` | Actions, emphasis |
| Sidebar | `sidebar`, `sidebar-primary`, `sidebar-accent`, `sidebar-border` | Navigation shell |
| Security | `danger`, `warning`, `success`, `info` (+`-muted`, `-subtle`) | Severity and status |
| Cyber | `cyber.blue/navy/darkBlue/lightBlue/gray/lightGray/darkGray` | Illustrative accents |

Utilities in `index.css`: `.glass`, `.glass-card`, `.text-balance`, `.scrollbar-hide`.

## Severity & status vocabulary

- Threat / incident severity: `low` | `medium` | `high` | `critical`
- Incident status: `detected` | `investigating` | `mitigating` | `resolved`
- Priority: `low` | `medium` | `high` | `urgent`
- Notification type: `threat` | `system` | `success`

Reuse these unions — do not invent parallel strings.

## Backend / infrastructure

`config/` holds the ELK stack configuration (`docker-compose.elk.yml`, `setup-elk.sh` at root).
`services/kibana/kibanaService.ts` + `hooks/useKibanaData.ts` + `components/kibana/*` surface
Kibana dashboards inside the app. See [`config/README.md`](../config/README.md) and `README.elk.md`.

## Conventions checklist for new code

1. Types first — extend `src/types/backend.ts`.
2. Transformer second — `src/utils/dataTransformers.ts`.
3. Service third — demo-safe, no React.
4. Hook fourth — `src/features/<domain>/hooks/`.
5. Component fifth — tokens only, composed from `ui/`.
6. Page last — route + sidebar entry.
7. Update the folder README you touched.
