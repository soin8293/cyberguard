# src/pages

One file per route. Routes are registered in `src/App.tsx`; navigation entries live in
`src/components/layout/Sidebar.tsx`.

| File | Route | Purpose |
| --- | --- | --- |
| `Login.tsx` | `/` | Entry screen; renders `components/login/LoginForm` |
| `Index.tsx` | — | Legacy landing/redirect helper |
| `Dashboard.tsx` | `/dashboard` | Overview: stat cards, threat distribution + trends charts, security tip |
| `Threats.tsx` | `/threats` | Threat list and detail; can convert a threat into an incident |
| `Incidents.tsx` | `/incidents` | Incident timeline, detail panel, response/simulation handlers |
| `Vulnerabilities.tsx` | `/vulnerabilities` | Vulnerability table, detail view, patch flow |
| `Awareness.tsx` | `/awareness` | Awareness tips carousel and newsletter signup |
| `Chat.tsx` | `/chat` | AI security assistant |
| `Analytics.tsx` | (unregistered) | Kibana dashboards; add a `/analytics` route to enable |
| `Settings.tsx` | `/settings` | Preferences and integration configuration |
| `NotFound.tsx` | `*` | 404 fallback |

## Page contract

- Wrap content in `DashboardLayout` (except `Login` / `NotFound`).
- Get data from a domain hook (`src/features/<domain>/hooks/`) or a shared hook — never `fetch`
  directly and never import `src/services/*`.
- Own route-level state (selected item, open dialog, filters) and pass it down as props.
- Standard skeleton:

```tsx
<DashboardLayout>
  <div className="space-y-6">
    <header>
      <h1 className="text-3xl font-bold mb-2">Page Title</h1>
      <p className="text-muted-foreground">One-line description of the page.</p>
    </header>
    {/* sections */}
  </div>
</DashboardLayout>
```

- Exactly one `<h1>` per page; sections use `h2`/`h4` with `text-sm font-medium`.
- Loading uses `ui/skeleton`; errors use `ui/alert`; empty states use muted italic text.
