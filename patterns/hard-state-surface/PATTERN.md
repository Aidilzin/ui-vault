---
id: hard-state-surface
name: Hard State Surface
group: resilience-and-states
tier: production
pairsWith: [monolith-dark, telemetry-fault, empty-glyph-frame, subtle-fault-thud]
clashesWith: [acid-y2k]
---

# Hard State Surface (`pattern-hard-state-surface`)

Coordinated state-machine container handling `loading` (skeleton shimmer), `empty`, `error` (with retry recovery), and hydrated `ready` views with `aria-live` announcements.
