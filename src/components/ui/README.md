# src/components/ui

The design system: shadcn/ui primitives built on Radix UI, styled with Tailwind tokens and
`class-variance-authority`. Configured by `components.json` (style `default`, base color `slate`,
CSS variables on, no prefix).

## Do not

- Hand-edit a primitive to satisfy one screen. Pass `className` at the call site instead, or add a
  new `cva` variant if three or more screens need it.
- Add domain logic, data fetching, or app-specific copy here.
- Hardcode colors. Every primitive must read from CSS-variable tokens so dark mode works.

## Contents

- **Layout & surface:** `card`, `separator`, `aspect-ratio`, `scroll-area`, `resizable`, `sidebar`,
  `skeleton`
- **Overlay:** `dialog`, `alert-dialog`, `sheet`, `drawer`, `popover`, `hover-card`, `tooltip`,
  `context-menu`, `dropdown-menu`, `menubar`, `command`
- **Form:** `form`, `input`, `input-otp`, `textarea`, `label`, `checkbox`, `radio-group`, `select`,
  `switch`, `slider`, `toggle`, `toggle-group`, `calendar`
- **Display:** `badge`, `avatar`, `alert`, `progress`, `table`, `accordion`, `collapsible`, `tabs`,
  `breadcrumb`, `pagination`, `navigation-menu`, `carousel`, `chart`
- **Feedback:** `toast` + `toaster` + `use-toast`, `sonner`
- **Action:** `button`
- **App-specific extras:** `Logo.tsx` (brand mark used by Sidebar/Login), `dashboard/StatCard.tsx`
  (metric tile: label, value, delta, icon)

## Usage notes

- `Button` variants: `default | destructive | outline | secondary | ghost | link`;
  sizes `default | sm | lg | icon`.
- `Badge` variants: `default | secondary | destructive | outline`. For severity, use `outline` or
  `default` plus a token class, e.g. `className={cn("bg-danger-subtle text-danger border-danger")}`.
- Toasts: prefer `useToast()` from `@/hooks/use-toast` (the `ui/use-toast.ts` file re-exports it).
  `sonner` is mounted alongside for lightweight transient messages.
- Charts: `ui/chart.tsx` supplies the recharts container/tooltip theming — wrap new charts with it
  rather than styling recharts directly.

## Adding a primitive

Use the official shadcn/ui source for the component, drop it in as `kebab-case.tsx`, confirm it
only references token colors, then list it above.
