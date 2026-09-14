# src/hooks

Cross-cutting hooks. Domain-specific data hooks live in `src/features/<domain>/hooks/`, and
hooks used by exactly one component folder live next to that folder.

| File | Purpose |
| --- | --- |
| `useRealTimeData.ts` | Subscribes to `services/websocket.ts` (with polling fallback) and yields live records |
| `useThreatStatistics.ts` | Single source of truth for threat/incident/vulnerability counts by severity and type; feeds both charts and dashboard stat cards |
| `useKibanaData.ts` | Loads dashboards/visualizations via `services/kibana/kibanaService.ts` |
| `use-toast.ts` | shadcn toast controller — `const { toast } = useToast()` |
| `use-mobile.tsx` | `useIsMobile()` breakpoint check for responsive layout branches |

Related hooks elsewhere:

- `src/components/notifications/hooks/useNotifications.ts` — notification store, unread count,
  mark-as-read, filtering; the notification bar is empty until test mode or a real event fills it.
- `src/components/vulnerabilities/hooks/useVulnerabilityNotifications.ts` — bridges vulnerability
  events into the notification system.

## Rules

- Name `use<Thing>.ts`; `.tsx` only if the hook returns JSX.
- Return an object, not a tuple, once there are more than two values.
- Clean up timers, listeners and sockets in the `useEffect` return.
- Hooks may import services; components may not.
- If two or more features need the same derived numbers, compute them here — not in a component.
