# Layout Agent Instructions

## Sources of truth

Read these before planning or editing:

1. `PRODUCT.md` — users, purpose, positioning, scope, and accessibility.
2. `DESIGN.md` — visual direction and interface guardrails.
3. `docs/prompts/MASTER_BUILD_PROMPT.md` — complete MVP specification and architecture.
4. `docs/prompts/MILESTONE_PROMPTS.md` — staged implementation and verification gates.
5. `docs/adr/` and `docs/IMPLEMENTATION_STATUS.md` once they exist.

If documents conflict, stop and surface the conflict. Do not silently broaden the MVP.

## Engineering rules

- Use current official documentation for libraries, APIs, setup, authentication, and deployment.
- Keep solutions practical, clear, maintainable, reliable, and fault tolerant.
- Do not invent APIs, commands, configuration, file-format behavior, or credentials.
- Preserve a renderer-independent document model and deterministic layout engine.
- Never commit secrets, Google credentials, private design content, or licensed Apple/Figma source assets.
- Enforce authorization on the server and WebSocket layer; client hiding is not security.
- Keep Designer and Developer permissions covered by adversarial tests.
- Use migrations for database changes and versioned schemas for document/package changes.
- Prefer project-native search and tooling. Preserve unrelated user changes.
- Do not add AI, prototyping, code generation, CLI/MCP, iPad, landscape, or direct `.fig` writing to the MVP.

## Verification rules

- Work milestone by milestone. Keep the repository buildable.
- Use test-driven development for domain rules, layout, permissions, collaboration convergence, and DesignBridge.
- Before declaring UI work complete, run a real browser check with Playwright in Chromium and WebKit, capture screenshots, and inspect them.
- Before completing a milestone, run formatting, linting, strict type checking, relevant tests, production builds, and Docker validation.
- Record commands, results, risks, and the next gate in `docs/IMPLEMENTATION_STATUS.md`.
- Stop for logins/OAuth, secrets, licensed assets, cloud actions, destructive operations, or decisions that materially change scope.

## Design context

Layout is a precise, restrained, trustworthy professional editor. The application chrome is light, cool-neutral, dense, Figma-familiar, and uses blue only for interaction state. Avoid playful consumer styling, colorful AI aesthetics, marketing-dashboard composition, oversized rounded cards, decorative gradients, glassmorphism, and unnecessary motion. Meet WCAG 2.2 AA and preserve complete keyboard access to essential workflows.
