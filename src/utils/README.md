# src/utils

Pure, side-effect-free helpers. No React, no network calls, no module-level state.

| File | Purpose |
| --- | --- |
| `dataTransformers.ts` | The boundary layer: converts backend payloads (`types/backend.ts`) into the camelCase UI models the components render, including severity/status mapping and timestamp formatting |

Not here: `src/lib/utils.ts` holds `cn()` (clsx + tailwind-merge) — the class-merging helper every
component uses.

## Rules

- Every function is deterministic and unit-testable: same input, same output.
- All backend→UI conversion happens in `dataTransformers.ts`. If a component is reaching into a
  raw API field, add a transformer instead.
- Handle missing/partial backend fields with explicit defaults rather than `!` assertions.
- Keep severity/status mappings in one exported map so threats, incidents and vulnerabilities stay
  visually consistent.
- Export named functions (no default export) and type both parameters and return values.
