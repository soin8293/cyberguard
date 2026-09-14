# src/features

Domain modules. Each feature owns its hooks and services so it can be added or removed without
touching unrelated code.

| Feature | Contents | Purpose |
| --- | --- | --- |
| `threats/` | `hooks/useThreatData.ts` | Fetch, poll and update threat records |
| `incidents/` | `hooks/useIncidentData.ts` | Incident list + status transitions (`detected → investigating → mitigating → resolved`) |
| `vulnerabilities/` | `hooks/useVulnerabilityData.ts` | Vulnerability inventory and patch actions |
| `ai/` | `services/aiChatService.ts` | Security assistant conversation + plain-language explanations |
| `automation/` | `services/automatedResponseService.ts` | Response playbooks and automated mitigation |
| `compliance/` | `services/complianceReportingService.ts` | Report templates (ISO 27001, SOC 2, NIST), generation, export, scheduling |

## Structure of a feature

```
src/features/<domain>/
  hooks/       use<Domain>Data.ts   — React state, polling, optimistic updates
  services/    <domain>Service.ts   — pure logic + API calls, no React
  types.ts     (optional)           — types local to the feature
```

## Rules

- Hooks are the only thing pages/components import from here.
- Services must handle `IS_DEMO_MODE` (from `@/config/environment`) and return realistic demo data
  instead of throwing when no backend is configured.
- Shared backend shapes belong in `src/types/backend.ts`; conversion to UI models belongs in
  `src/utils/dataTransformers.ts`.
- Guard optional capabilities behind a flag in `src/config/features.ts`.
- Hooks expose a consistent shape: `{ data, loading, error, refetch, ...actions }`.
