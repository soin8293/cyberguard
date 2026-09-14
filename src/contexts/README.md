# src/contexts

React context providers for app-wide state. Mounted in `src/App.tsx` (`TestModeProvider`) and in
`components/layout/DashboardLayout.tsx` (`SidebarProvider`).

| File | Exports | Purpose |
| --- | --- | --- |
| `TestModeContext.tsx` | `TestModeProvider`, `useTestMode()` | Simulation engine: toggles test mode, generates synthetic threats, `simulateAttack()`, `convertThreatToIncident()`. Lets the whole UI be exercised with no backend. |
| `SidebarContext.tsx` | `SidebarProvider`, `useSidebar()` | Sidebar open/collapsed state shared by `Sidebar` and `TopBar` |

## Notes

- `simulateAttack` is also reachable via a `document` event: `new CustomEvent('simulate-attack')`
  — `App.tsx` listens for it. Use this only for UI-triggered demos.
- Test-mode activity is what populates the notification bar, the threat/incident lists and the
  charts in demo mode; keep new demo features flowing through this context so everything stays
  consistent.
- Keep contexts small. Server data belongs in feature hooks / TanStack Query, not in context.
- Always export a `useX()` accessor that throws a clear error when used outside its provider.
