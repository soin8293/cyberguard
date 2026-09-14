# src/config

Environment configuration and feature flags. The single place where `import.meta.env` is read.

| File | Purpose |
| --- | --- |
| `environment.ts` | API base URL, WebSocket URL, Firebase keys, Kibana/Elasticsearch URLs, and `IS_DEMO_MODE` (true when required backend env vars are missing) |
| `features.ts` | `FEATURES` flags plus `FEATURE_DESCRIPTIONS` for the admin/settings UI |

## Feature flags

Most flags derive from `IS_DEMO_MODE`: real-time threats/incidents/vulnerabilities, ML predictions,
auto-response, authentication, persistence and sync are on only with a live backend; `AI_CHAT` is
always available; `DEMO_MODE` / `SIMULATED_DATA` are the inverse.

Check flags at the call site:

```ts
import { FEATURES } from '@/config/features';
if (FEATURES.AUTO_RESPONSE) { /* … */ }
```

## Rules

- Only publishable/client-side keys go in env vars (`VITE_*`). Never commit private keys or service
  accounts; server-side secrets belong in the backend.
- Add a placeholder + comment for every new key so a fresh clone still runs in demo mode.
- When adding a capability that needs a backend, add a flag here and a demo fallback in the service.
- `DemoModeBanner` (in `components/layout/`) surfaces demo mode to the user — keep it accurate.
