# src/services

All outbound I/O. Nothing here imports React.

| File | Purpose |
| --- | --- |
| `api.ts` | Legacy/simple API surface kept for existing callers |
| `enhancedApi.ts` | `EnhancedAPIClient` — the client features should use; composes the modules below |
| `api/apiClient.ts` | Base HTTP client: base URL, headers, retries, error normalisation, public `request()` |
| `api/endpoints.ts` | Endpoint path constants for threats, incidents, vulnerabilities, compliance |
| `api/kibanaEndpoints.ts` | Kibana/Elasticsearch endpoint paths |
| `api/demoHandler.ts` | Serves `demoData.ts` when `IS_DEMO_MODE` is true |
| `api/firebaseHandler.ts` | Firestore reads/writes and real-time listeners |
| `firebase.ts` | Firebase app/auth/firestore initialisation from env vars |
| `demoData.ts` | Realistic fixtures for every domain — keep in sync with `types/backend.ts` |
| `websocket.ts` | Live event socket with reconnect/backoff |
| `kibana/kibanaService.ts` | Dashboard/visualization lookup and embed URL construction |

## Request path

```
feature hook → enhancedApi → apiClient (+ endpoints)
                   ├── firebaseHandler   when Firebase is configured
                   └── demoHandler       when IS_DEMO_MODE
```

## Rules

- **Demo-safe:** every method must return usable data in demo mode and never throw at the UI.
- **Typed:** parameters and return values use `src/types/backend.ts`; raw payloads are converted by
  `src/utils/dataTransformers.ts`, not inside components.
- **No secrets in code:** read keys from `src/config/environment.ts` (which reads `import.meta.env`).
  Only publishable/client keys belong in env.
- **Errors:** catch, `console.error` with context, and fall back to demo data where sensible.
- **Adding an integration:** new folder `services/<system>/`, an endpoints file, a demo path, then
  expose it through `enhancedApi.ts`.
