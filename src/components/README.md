# src/components

Feature-scoped UI, grouped one folder per product domain. Generic design-system primitives live
in [`ui/`](./ui/README.md) and are never modified for a single feature.

## Folders

| Folder | Purpose |
| --- | --- |
| `awareness/` | Security awareness content: `AwarenessCard`, `TipCarousel`, `NewsletterSignup` |
| `charts/` | Recharts wrappers: `ThreatDistributionChart`, `ThreatTrendsChart` — fed by `useThreatStatistics` |
| `chat/` | AI assistant UI: `ChatInterface` (composer + list), `ChatMessage` (single bubble) |
| `dashboard/` | Dashboard-only widgets, e.g. `SecurityTip` |
| `incidents/` | Incident lifecycle: `IncidentHeader`, `IncidentContent`, `IncidentTimeline`, `IncidentDetailPanel`, `IncidentResponseHandler`, `SimulationHandler` |
| `kibana/` | Embedded analytics: `KibanaEmbedded` (iframe shell), `KibanaVisualization` (single panel) |
| `layout/` | App shell: `DashboardLayout`, `Sidebar`, `TopBar`, `UserDropdown`, `TestModeToggle`, `DemoModeBanner` |
| `login/` | `LoginForm` and auth-screen pieces |
| `notifications/` | Notification bar: `NotificationDropdown`, `NotificationItem`, `hooks/useNotifications`, `types.ts` |
| `threats/` | `ThreatCard` (list item), `ThreatDetailCard` (expanded view) |
| `ui/` | shadcn/ui primitives + `Logo`, `dashboard/StatCard` |
| `vulnerabilities/` | `VulnerabilityTable`, `VulnerabilityDetail`, `hooks/useVulnerabilityNotifications` |

## Rules

- One component per file, **default export**, `PascalCase.tsx`.
- Props typed with an exported `interface <Name>Props` above the component.
- Components are presentational: they take data and callbacks (`onSelect`, `onUpdateIncident`,
  `onClose`) as props. Data fetching belongs in `src/features/<domain>/hooks/`.
- Never import from `src/services/*` inside a component.
- Compose from `ui/` primitives (`Card`, `Badge`, `Button`, `Dialog`, `Progress`, `Table`) rather
  than raw `div`s with bespoke styling.
- Colors come from tokens only (`bg-primary`, `text-danger`, `bg-success-subtle`, …). No hex,
  no `text-white`/`bg-black`.
- Merge classes with `cn()` from `@/lib/utils`.
- Icons: `lucide-react`, `h-4 w-4` inline / `h-5 w-5` in headers.
- Entrance animation: framer-motion, `opacity 0→1` with a small `y` offset over `0.3s`.

## Shared patterns to copy

- **Severity badge:** map severity → token class in a local `getSeverityColor()` helper
  (see `incidents/IncidentDetailPanel.tsx`) — keep the same mappings across domains.
- **Detail view:** `Dialog` with `sm:max-w-[700px] max-h-[80vh] overflow-y-auto`, header badges,
  labelled sections (`h4.text-sm.font-medium`), `DialogFooter` actions.
- **Empty state:** centered `text-sm text-muted-foreground italic`.
