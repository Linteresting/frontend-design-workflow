# Extend a product without drifting

1. Find the nearest sibling that solves a similar job. Inspect the route, shell, theme, locale, component source and any project design decisions. Follow the current repository instructions. Read an existing DESIGN.md if available.
2. Separate **inherited** patterns from **incidental** differences and **necessary exceptions**. Repeated hard-coded colors may be legacy debt. Compare rendered typography and alignment as well as source tokens.
3. Map each new element to the closest semantic role, component and behavior. Check the local package version. Use the same icon family, copy tone, keyboard behavior, loading surface and spacing scale. Prefer the existing public component API. Change a shared primitive only for a shared issue, with a neighboring-page regression check.
4. For an approved mockup or screenshot, identify exact artboard, viewport, state and crop. If a design tool is available, use structural information alongside the rendered reference. Compare container edges, line breaks, image crop and contrast at matching dimensions. A screenshot alone cannot establish hidden interactions. Preserve required behavior and disclose deviations.
5. For a durable new decision, update the project's existing source of truth only if the task warrants it. Keep runtime values in the existing theme and record why, where, and when an exception applies. Do not introduce duplicate token systems. A draft is not a human-approved baseline.

## Repairs

Reproduce first. Check intrinsic content size, parent flex/grid limits, line breaking, fixed heights, overlays and zoom. A document can have zero horizontal scroll while an inner label is cut off. Avoid hiding overflow, removing content or making all text smaller to silence a check. Compare desktop before/after for a mobile-only fix. Keep the interaction contract, routing, analytics and data handling intact.
