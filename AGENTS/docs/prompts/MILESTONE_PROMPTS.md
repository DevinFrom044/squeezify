# Layout — Milestone Vibecoding Prompt Package

This is the recommended way to build Layout. Run one prompt at a time, review the evidence, and only then continue. Every prompt assumes the coding agent has access to this repository.

## Common operating contract

Prepend this contract to a milestone if the coding agent cannot read the whole file:

```text
Work in the existing Layout repository. Read PRODUCT.md, DESIGN.md, docs/prompts/MASTER_BUILD_PROMPT.md, all ADRs, and current implementation status before editing. Treat the master prompt as the product specification and this milestone as the only authorized implementation scope.

Use current official documentation. Preserve user changes. Never commit credentials or licensed Apple/Figma source assets. Keep the solution simple, typed, tested, and production-oriented. Build a complete vertical slice; do not create fake success states or dead controls.

Before coding, inspect the repository and state what already exists. After coding, run formatting, linting, strict type checking, relevant unit/integration tests, production builds, and Playwright in Chromium and WebKit for changed UI flows. Inspect browser screenshots before claiming completion. Update docs/IMPLEMENTATION_STATUS.md with evidence, remaining risks, and the exact next milestone. Stop if credentials, OAuth, licensed assets, cloud permissions, or a product decision are required.
```

---

## Milestone 0 — Repository and local platform foundation

```text
Implement Milestone 0 only: create Layout’s reproducible repository and local runtime foundation.

Required outcomes:

1. Create a pnpm TypeScript workspace with apps/web, apps/server, apps/figma-plugin and packages/document-model, layout-engine, canvas-engine, collaboration, ui, and shared. Empty packages must have a documented immediate purpose; avoid speculative packages beyond this list.
2. Use React 19.2 with the current stable Vite release for apps/web. Use strict TypeScript and one shared tsconfig strategy.
3. Create a minimal Fastify server with /health/live, /health/ready, structured logs, correlation IDs, graceful shutdown, and an error envelope.
4. Add PostgreSQL 18, Redis, and a local object-storage emulator to Docker Compose with health checks and named volumes.
5. Add database tooling, the first migration, migration locking, seed infrastructure, and isolated test database commands.
6. Add .env.example with documented placeholders. Ensure all local secret files are ignored.
7. Add formatting, linting, typecheck, unit-test, integration-test, build, and dev scripts at the repository root.
8. Add Vitest and Playwright configured for Chromium and WebKit. Create one real smoke test through the web app to the server readiness endpoint.
9. Create README.md, AGENTS.md, docs/ARCHITECTURE.md, docs/DOMAIN_MODEL.md, docs/SECURITY.md, docs/LOCAL_MULTIPLAYER.md, docs/IMPLEMENTATION_STATUS.md, and initial ADRs for the monorepo, PixiJS, Automerge, PostgreSQL, Google auth, and the Figma bridge. ADRs may be proposed if implementation details remain open, but decisions must be explicit.
10. Add GitHub Actions CI for install with frozen lockfile, format/lint/typecheck/test/build, Playwright Chromium/WebKit, dependency review where available, and Docker image build validation. Do not deploy yet.

Acceptance evidence:

- A clean clone can run one documented command to start dependencies and one documented command to run the app.
- docker compose ps shows healthy PostgreSQL, Redis, and object storage.
- Migration from an empty database succeeds twice safely.
- Root validation commands pass.
- Playwright screenshots show the minimal light Layout shell in both Chromium and WebKit.
- No secrets, generated local volumes, or licensed design assets are tracked.

Do not implement authentication, editor features, or collaboration yet. Finish with the exact commands and results.
```

---

## Milestone 1 — Google Workspace authentication, roles, and project access

```text
Implement Milestone 1 only: secure identity, manual roles, workspace/project/file access, and the project browser.

Required outcomes:

1. Implement Google Identity Services sign-in using the current documented browser flow, including FedCM-compatible behavior for Chrome and a tested Safari path.
2. Backend verifies CSRF, signature, aud, iss, exp, email_verified, and hd. Require exact hosted domain uni.tech and email suffix @uni.tech. Use Google sub as identity key.
3. Create secure HttpOnly cookie sessions, rotation, revocation, logout, expiry, and audit events.
4. Add pending access, Designer, Developer, and admin capability. Bootstrap one admin through BOOTSTRAP_ADMIN_EMAIL. Admin manually assigns the two working roles.
5. Implement the permission matrix in one domain service with exhaustive table-driven tests. Project permissions inherit to files; file overrides can narrow or extend explicit access according to a documented rule.
6. Build the Workspace → Projects → Design Files browser with real PostgreSQL persistence, search, archive/restore, loading/empty/error/offline states, and role-appropriate actions.
7. Developers cannot mutate project/file structure. Enforce in UI and server.
8. Provide a local test-auth adapter available only in test mode so Playwright does not require real Google credentials. It must exercise the same session and authorization code paths after identity verification.
9. Document how the user creates a Google web OAuth client for localhost and a temporary Cloudflare URL. Never commit client secrets.

Acceptance evidence:

- Unit/integration tests prove personal Google accounts, missing hd, unverified email, wrong aud, expired tokens, and forged tokens are rejected.
- Playwright in Chromium/WebKit covers pending user, admin role assignment, Designer access, Developer read-only access, and denied file access.
- Direct API attempts by a Developer to create/rename/archive content return the correct stable authorization error.
- Session cookies and CSRF behavior are inspected in both browsers.

Do not build the design editor yet beyond a file-opening placeholder that accurately enforces permissions.
```

---

## Milestone 2 — Document model, commands, undo/redo, and editor shell

```text
Implement Milestone 2 only: the renderer-independent document model and a functional local editor shell.

Required outcomes:

1. Define versioned runtime-validated schemas for document/file index, page, node tree, transforms, geometry, paints, effects, typography, constraints, export metadata, and extension data.
2. Implement stable UUID identity, tree invariants, schema migrations, serializer round trips, and a deterministic synthetic fixture generator.
3. Implement typed domain commands for create, update properties, move, resize, rotate, reorder, group, ungroup, duplicate, hide, lock, and delete/archive nodes.
4. Implement command authorization hooks, semantic transaction metadata, inverse commands or equivalent undo/redo, and bounded local history.
5. Build the Figma-familiar editor shell: top toolbar, Pages/Layers left panel, central canvas region, Design properties right panel, status indicator, shortcuts dialog, and Design/Dev mode switch.
6. The Layers panel must select, rename, nest, reorder, lock, hide, and keyboard-navigate real model nodes even before full canvas rendering exists.
7. Apply PRODUCT.md and DESIGN.md: cool light surfaces, crisp system typography, thin dividers, compact 8–12px controls, restrained blue state color, visible focus, reduced motion.
8. Add a semantic accessibility tree mirroring model selection and hierarchy.

Acceptance evidence:

- Property tests cover tree integrity, IDs, migrations, round trips, undo/redo, and command determinism.
- A Designer can build and reorganize a small node tree entirely through the Layers panel.
- A Developer can open the shell and inspect the tree but every mutation command is rejected.
- Chromium/WebKit screenshots and keyboard-flow tests show the real three-panel shell, focus order, panel resizing, empty states, and narrow-window minimum behavior.

Do not add Automerge or multiplayer yet. Keep model APIs ready for a CRDT adapter without coupling commands to React.
```

---

## Milestone 3 — GPU canvas, primitives, transforms, snapping, and text

```text
Implement Milestone 3 only: a production-grade local canvas editing loop using PixiJS 8.

Required outcomes:

1. Implement a renderer-independent scene adapter and a PixiJS WebGL renderer. WebGPU is not required.
2. Add infinite pan/zoom, fit selection/page, selection/multiselect/marquee, hover, transform handles, rotation, smart guides, snapping, alignment, distribution, distance overlays, and context menus.
3. Render/edit responsive frame, group, rectangle, ellipse, line, text, image, and preserved vector nodes.
4. Support solid/gradient/image fills, strokes, independent radii, opacity, masks/clipping, shadows, layer blur, and an explicitly tested subset of blend modes.
5. Add DOM text-edit overlay synchronized with canvas transforms. Centralize system-font text measurement and verify Chrome/Safari differences.
6. Add copy/paste, duplicate, delete, group/ungroup, reorder, lock/hide, crop/fit/fill images, and asset upload through the storage interface.
7. Implement viewport culling and change-driven rendering. Instrument FPS, draw calls, long tasks, and visible node count.
8. Essential actions must remain available through Layers/properties for keyboard and assistive use.

Acceptance evidence:

- Visual fixtures render consistently in Chromium and WebKit within reviewed tolerances.
- Coordinate/transform/snapping tests cover zoom, nested transforms, rotation, negative positions, and fractional values.
- A Designer creates and edits a representative iPhone screen without page reload.
- A generated 2,000-layer page can pan, zoom, select, and transform while reporting measured performance; do not claim 60 FPS without captured data.
- A Developer remains unable to mutate through pointer, keyboard, API, or command dispatch.

Do not implement Auto Layout, components, or multiplayer in this milestone.
```

---

## Milestone 4 — Responsive iPhone screens, Auto Layout, and constraints

```text
Implement Milestone 4 only: responsive portrait iPhone previews and the complete MVP Auto Layout engine.

Required outcomes:

1. Add a data-driven, provenance-documented portrait iPhone catalog from iPhone X onward: logical dimensions, scale, safe areas, status/Dynamic Island class, and home indicator.
2. Create one responsive screen node that recomputes at selected device dimensions. Add optional safe-area and system-overlay visualization plus side-by-side comparison.
3. Implement a pure deterministic two-pass layout engine independent of DOM/Pixi/React.
4. Support horizontal, vertical, wrap, and grid flows; nesting; fixed/hug/fill; min/max; four-side padding; fixed/auto gaps; alignment/distribution; Ignore Auto Layout; constraints; grid fixed/content/fractional tracks, gaps, spans, and cell alignment.
5. Detect invalid cycles and impossible combinations with structured warnings and safe fallback. Never hang or emit NaN/Infinity.
6. Bind computed frames into canvas rendering and expose authored versus computed values in properties.
7. Match supported Figma Auto Layout semantics using current official docs, but record deliberate differences in an ADR and import fidelity rules.

Acceptance evidence:

- Test-first fixtures cover buttons, lists, tab bars, nested cards, wrap chips, grid content, min/max, ignored children, safe areas, and multiple iPhone widths.
- Property tests cover determinism, bounds, cycle safety, stable ordering, and no invalid numbers.
- A representative responsive screen switches across every catalog size without duplicated document state.
- Playwright Chromium/WebKit covers editing Auto Layout controls and responsive previews.
- Performance benchmarks measure recomputation for the reference page.

Do not implement components/libraries until the solver and fixtures are stable.
```

---

## Milestone 5 — Components, variables, master libraries, and iOS system kits

```text
Implement Milestone 5 only: reusable design systems and automatically available iOS resources.

Required outcomes:

1. Implement local components, component sets, variants, instances, overrides, reset, detach, and instance swap.
2. Implement boolean, text, instance-swap, and variant component properties.
3. Implement variable collections, modes, aliases, and bindings for color, number, string, and boolean. Detect alias cycles.
4. Implement one company master library per project: publish version with release notes, subscriber update notification, review diff, accept/defer, and recorded resolved version. Never auto-apply.
5. Add read-only iOS 18 and iOS 26 system libraries automatically visible in every project and separate from the company library limit.
6. Do not commit Apple assets. Build an admin provisioning pipeline that validates a locally supplied, company-approved official Apple Design Resource package, records version/license/source/hash metadata, stores processed assets, and makes the installed system libraries automatic for users.
7. If approved source resources are unavailable, complete the pipeline and synthetic fixture kit, then stop with an exact asset-provisioning checklist. Do not fabricate Apple components.

Acceptance evidence:

- Tests cover instance inheritance, nested overrides, variant switching, library version pinning, update review, deferred update, alias resolution, and cycle errors.
- One master file publishes a change and one subscriber explicitly accepts it.
- System-kit availability requires no per-project install or subscription after admin provisioning.
- Developer Dev Mode can already read component identity and resolved variables, even though full Dev Mode arrives later.
- Browser tests cover component creation/instance editing/library update in Chromium and WebKit.
```

---

## Milestone 6 — Automerge collaboration, offline sync, and presence

```text
Implement Milestone 6 only: reliable 50-user collaboration and offline-first editing.

Required outcomes:

1. Adapt typed design commands into Automerge transactions without moving domain rules into CRDT-specific code.
2. Use one small CRDT for file/page index, one per page, and separate bounded documents for reusable design data where justified. Document the shard boundaries.
3. Browser uses official IndexedDB storage, BroadcastChannel, and authenticated WebSocket networking.
4. Build a private Node WebSocket sync server with a tested PostgreSQL Automerge StorageAdapter. Store acknowledged changes durably before reporting synced.
5. Authenticate upgrades, validate origins/messages, authorize every file/page subscription, enforce Designer write and Developer read-only, set limits/backpressure/heartbeat, and reconnect with jitter.
6. Use Redis-backed ephemeral rooms for cursors, avatars, selections, active page, and viewport. Presence never enters history.
7. Show saved locally, syncing, synced, offline, reconnecting, and error states.
8. Coalesce pointer movement and commit semantic operations. Add metrics for sync bytes, message rates, pending local changes, room size, and convergence time.

Acceptance evidence:

- Multi-client tests cover concurrent property edits, text edits, reorder, delete-versus-edit, component override, server restart, Redis outage, and rejected unauthorized subscription.
- Playwright opens at least two isolated contexts, makes simultaneous edits, takes one offline, edits both, reconnects, and proves convergence.
- Acknowledged work survives server restart.
- Redis failure removes presence but does not corrupt or block durable document sync beyond a clearly reported degraded state.
- A load harness exercises 50 simulated collaborators on one file and reports latency/error/backpressure metrics.

Do not add comments/history in this milestone except the minimum hooks needed for later semantic history.
```

---

## Milestone 7 — Comments, in-app notifications, history, and Dev Mode

```text
Implement Milestone 7 only: review, durable history, and developer handoff.

Required outcomes:

1. Add coordinate/layer-anchored comment threads, replies, mentions, edit, soft delete, open/resolved, and deep links.
2. Add in-app notifications and unread state only. No email.
3. Let Designers and Developers comment and resolve wherever they can view.
4. Build automatic semantic history from command/CRDT metadata, named checkpoints, author attribution, page thumbnails, comparison UI, and non-destructive restore.
5. Retain history indefinitely while adding storage/compaction metrics and admin visibility.
6. Complete Dev Mode: hover/select inspection of authored/computed geometry, constraints, Auto Layout, spacing, typography, paints, effects, variables/modes, components/variants, asset metadata, accessibility notes, and distance measurement.
7. Add deterministic copy-value and structured JSON actions without code generation.
8. Add original asset downloads and iOS-ready scale variants when source resolution allows.
9. Prove Developer cannot mutate design state through any client/server/CRDT path.

Acceptance evidence:

- Two users exchange mentions/replies, receive in-app notifications, resolve, and deep-link to the anchor.
- History shows meaningful entries, checkpoint, visual comparison, restore, and the restored state becomes a new revision.
- Developer role completes handoff tasks and comments, while adversarial mutation tests are rejected.
- Chromium/WebKit keyboard and accessibility checks cover comments, history, and Dev Mode.
```

---

## Milestone 8 — Neutral DesignBridge format and private Figma plugin

```text
Implement Milestone 8 only: reliable structured transfer between Figma and Layout.

Required outcomes:

1. Specify and version the .designbridge ZIP package and JSON schemas for manifest, document, components, variables, assets, previews, fidelity issues, checksums, source/version, and extensions.
2. Harden parsing against zip slip, decompression bombs, excessive files/sizes, MIME spoofing, invalid graphs, checksum mismatch, and unsupported versions.
3. Make Layout import transactional with progress, cancellation, safe rollback, structured substitutions, and visible fidelity report.
4. Make Layout export deterministic and round-trip tested.
5. Build a private Figma plugin using only the official Plugin API.
6. Figma → Layout: export supported pages, layers, text, vectors, images, Auto Layout, components, variants, instances, variables, styles, effects, and bindings into DesignBridge.
7. Layout → Figma: validate package; create variables/styles, component masters/variants, page hierarchy, instances/overrides, bindings, then preview comparisons and report.
8. Preserve unknown data when safe. Never silently flatten or drop content.
9. Document private plugin installation/distribution and supported mapping in docs/FIGMA_BRIDGE.md.

Acceptance evidence:

- Contract/golden fixtures prove schema compatibility and deterministic export.
- A representative supported Figma fixture becomes structured editable Layout content.
- The same Layout content reconstructs as structured editable Figma content.
- Visual comparison reports reviewed tolerances and every unsupported property.
- Malicious package fixtures fail safely without partial workspace data.

Do not implement direct .fig parsing yet.
```

---

## Milestone 9 — Experimental `.fig` upload boundary

```text
Implement Milestone 9 only: a safe experimental direct .fig upload boundary. This feature must not weaken the reliable plugin workflow.

Required outcomes:

1. Keep direct .fig upload behind an explicit server feature flag and admin-visible Experimental label.
2. Research only lawfully available, documented or company-approved format knowledge. Do not call undocumented Figma services or use user credentials outside official flows.
3. Detect format/schema versions before deep parsing. Maintain an allowlist of tested versions and fixture provenance.
4. Parse in an isolated worker/process with CPU, memory, time, file-size, decompression, and output limits.
5. Convert only verified supported structures through the same DesignBridge validation/import pipeline.
6. Unknown versions and unsupported content fail safely with a message directing users to the private plugin.
7. Produce a fidelity/security report and audit event for every attempt.

Acceptance evidence:

- Known approved fixtures import or produce an honest partial-support report.
- Unknown, corrupt, oversized, and adversarial files fail safely.
- No partial file becomes visible after failure.
- The feature is off by default and the normal UI still prioritizes DesignBridge.

If no lawful/testable parser exists, do not fabricate one. Deliver the isolated boundary, version detector, safe rejection path, tests, and documentation; mark parsing as blocked by proprietary format.
```

---

## Milestone 10 — Performance, accessibility, security, and operational hardening

```text
Implement Milestone 10 only: make the completed local MVP demonstrably production-ready within its declared limits.

Required outcomes:

1. Profile and optimize reference fixtures: 100 screens/file, 25,000 layers/file, 2,000 layers/page, and 50 collaborator load simulation. Optimize measured bottlenecks only.
2. Verify active-page lazy loading, viewport culling, render groups, texture lifecycle, memory cleanup, text metrics caching, CRDT compaction, DB indexes, WebSocket backpressure, and thumbnail jobs.
3. Complete WCAG 2.2 AA audit, axe tests, keyboard-only essential flows, focus management, reduced motion, contrast, non-color state, and synchronized semantic layer tree.
4. Complete threat model and fixes for auth/ACL, CSRF, XSS, CSP, WebSocket enumeration/origin, malicious imports, object access, rate limits, session revocation, logs, and secrets.
5. Add readiness/liveness, structured telemetry, correlation, redaction, job retries/dead-letter visibility, graceful shutdown, backup/restore docs, and failure-mode tests.
6. Harden Docker images with non-root users, minimal runtime layers, health checks, pinned base versions, and reproducible builds.
7. Add Cloudflare Quick Tunnel helper and run a real multiplayer test from two external Mac browser sessions. Tunnel only ingress.
8. Ensure CI is comprehensive and production deployment remains manual through workflow_dispatch until protected private environments are available.

Acceptance evidence:

- Produce a concise benchmark report with hardware/browser, dataset, measurements, and remaining exceptions.
- Provide Chromium/WebKit screenshots and videos or trace artifacts for critical flows.
- All automated checks pass from a clean clone.
- Complete a local restore drill and server-restart/offline-reconnect drill.
- No P0/P1 accessibility or security findings remain.

Do not deploy to Google Cloud in this milestone.
```

---

## Milestone 11 — Optional Google Cloud staging and manually approved production

Run only after the local MVP is accepted and the company grants cloud permissions.

```text
Implement Milestone 11 only: deploy Layout safely to Google Cloud in Warsaw using existing company-owned projects and manual production approval.

First inspect docs/RAILWAY_WORKSPACES.md if Railway is mentioned anywhere, but do not use Railway for this Google Cloud deployment and never run railway up.

Required outcomes:

1. Confirm whether staging and production use separate Google Cloud projects. Do not create cloud resources without explicit authorization.
2. Provision or document Cloud Run, Cloud SQL PostgreSQL, Memorystore Redis, Cloud Storage, Secret Manager, Artifact Registry, networking, backups, and monitoring in europe-central2 where supported.
3. Use infrastructure as code and least-privilege service accounts.
4. Configure GitHub Actions → Google Cloud through Workload Identity Federation, never a long-lived JSON service-account key.
5. Deploy staging automatically only if explicitly approved. Production must remain a manual workflow_dispatch or protected-environment approval.
6. Run migrations as a controlled pre-deploy job with rollback/forward-fix procedure.
7. Configure the stable company HTTPS domain and Google OAuth origins/callbacks.
8. Run smoke, browser, authorization, collaboration, backup, and restore checks in staging before production is even available.

Acceptance evidence:

- Infrastructure plan reviewed before apply.
- Staging health, login, roles, editing, multiplayer, offline reconnect, asset access, comments, history, and DesignBridge pass.
- Production workflow cannot execute without manual action.
- Secrets exist only in Secret Manager/GitHub protected contexts and are absent from logs/repository/state output.

Stop before production deployment and request the explicit approval required by the user.
```

---

## Final acceptance prompt

```text
Perform a final acceptance review of Layout without adding new scope.

Read PRODUCT.md, DESIGN.md, docs/prompts/MASTER_BUILD_PROMPT.md, every ADR, and docs/IMPLEMENTATION_STATUS.md. Build a traceability table from every MVP requirement and definition-of-done item to code, automated tests, and manual evidence. Re-run the full clean-clone setup, migrations, formatting, linting, strict type checks, unit/integration/contract tests, Docker builds, Playwright Chromium/WebKit, accessibility checks, collaboration/offline drills, DesignBridge round trip, security checks, and performance benchmarks.

Use real browser inspection and screenshots. Report failures and gaps by severity. Fix only confirmed in-scope defects, re-run affected checks, and update the evidence. Do not declare the MVP complete with skipped required checks, fake fixtures standing in for core behavior, unreviewed visual regressions, missing role enforcement, or undocumented proprietary-format limitations.

End with one of two outcomes:

1. ACCEPTED — every required item has evidence and no required work remains.
2. NOT ACCEPTED — list exact blocking items, owners/required credentials, and the smallest next actions.
```
