# src/types

Shared TypeScript contracts. Types used by one component stay in that component's file; anything
crossing a layer boundary lives here.

| File | Purpose |
| --- | --- |
| `backend.ts` | Wire formats from the backend: `BackendThreat`, `BackendIncident`, `BackendVulnerability`, API envelopes, ML/Zeek/ELK payload shapes |
| `components.ts` | Shared component prop contracts: `DashboardLayoutProps`, `SidebarProps`, `TopBarProps` |

Other type homes: `src/components/notifications/types.ts` (`Notification`, `FilterType`),
`src/components/incidents/IncidentTimeline.tsx` (`Incident` UI model).

## Shared unions — reuse, do not re-declare

```ts
severity: 'low' | 'medium' | 'high' | 'critical'
incidentStatus (UI): 'detected' | 'investigating' | 'mitigating' | 'resolved'
priority: 'low' | 'medium' | 'high' | 'urgent'
notificationType: 'threat' | 'system' | 'success'
```

Backend status values can differ from UI status values — map them in
`src/utils/dataTransformers.ts`, never by widening a union.

## Rules

- `interface` for object shapes, `type` for unions and mapped types.
- No `any`; use `unknown` plus a narrowing guard.
- Backend types mirror the API exactly (snake_case if that is what the API sends); UI models are
  camelCase and produced by transformers.
- Adding a domain: backend type here → transformer → service → hook → component.
