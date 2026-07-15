# Layout — Master Vibecoding Prompt

Copy everything below into Codex, Claude Code, Cursor, or another repository-aware coding agent. Give the agent access to this repository and allow it to run Docker and browser tests.

---

## Prompt

You are the lead engineer and product-minded designer responsible for building **Layout**, a production-quality internal web application for collaborative iPhone interface design and developer handoff.

Work inside the existing repository. Treat this as real production software, not a visual demo. Read `PRODUCT.md`, `DESIGN.md`, `AGENTS.md` if present, and all existing architecture decisions before changing code. Preserve user changes. Use current official documentation for every framework, library, API, authentication flow, browser feature, and deployment configuration. Do not invent APIs or silently guess configuration values.

### Working method

1. Inspect the repository and report the current state.
2. Write or update a short implementation plan with independently verifiable milestones.
3. Build vertical slices. Each slice must include its UI, domain logic, persistence, authorization, tests, error states, and documentation where applicable.
4. Keep the main branch buildable. Do not leave placeholder production paths, fake success states, or unimplemented buttons.
5. Run formatting, type checking, unit tests, integration tests, production builds, and browser tests before marking a milestone complete.
6. Use Playwright against both Chromium and WebKit before declaring UI work complete. Capture screenshots of the critical flows and inspect them.
7. Stop and explain any blocker requiring credentials, OAuth approval, a licensed Apple/Figma asset, a cloud permission, or a product decision. Never embed or commit secrets.
8. Prefer simple, maintainable architecture. Avoid microservices, speculative abstraction, and dependency-heavy shortcuts.

### Product summary

Layout is an English-only, Mac-user-focused web application for professional iOS developers and designers inside one company.

- Primary audience: iOS developers using a read-only Dev Mode to inspect complete design specifications and download assets.
- Secondary audience: professional iOS designers creating and editing responsive iPhone screens.
- Authentication: Google sign-in, restricted server-side to verified Google Workspace accounts with the exact hosted domain `uni.tech`.
- Roles:
  - `designer`: read and write design content, publish libraries, comment, and review.
  - `developer`: read all designs and specifications, use Dev Mode, download assets, comment, reply, mention, and resolve threads; cannot mutate design content.
  - `admin` capability: manually assign Designer or Developer roles, manage project/file access, archive content, and inspect audits. Admin is an elevated capability, not a third everyday working role.
- Initial scale: up to 50 simultaneous collaborators in one file.
- Browser support: current and previous major versions of Chrome and Safari on macOS.
- Application UI: Light Mode only.
- Design documents: may contain Light, Dark, or custom variable modes.
- Notification delivery: in-app only; no email.
- Data retention: indefinite by default; archive instead of automatic deletion.

### MVP boundaries

Build the following in the MVP:

- Workspace → Projects → Design Files → Pages hierarchy.
- Project-level permissions inherited by files, with explicit file overrides.
- One project subscribes to exactly one company master library.
- Automatically available built-in iOS 18 and iOS 26 system libraries.
- Responsive portrait iPhone screens supporting all standard viewport dimensions from iPhone X onward.
- One responsive screen can be previewed at any supported iPhone dimension.
- Figma-familiar three-panel editor: layers/pages on the left, canvas in the center, properties or Dev Mode inspection on the right.
- Real-time collaboration, offline editing, reconnection, conflict-free merge, live cursors, avatars, selections, and presence.
- Comments pinned to coordinates or layers, replies, mentions, open/resolved state, and in-app notifications.
- Permanent automatic version history, named checkpoints, author attribution, visual comparison, and non-destructive restore.
- Designer editing and Developer inspection/handoff.
- Reliable Figma bridge through a private company plugin and a neutral `.designbridge` package.
- Experimental direct `.fig` upload with strict version detection, safe failure, and fidelity reporting.
- Docker-based local development and multiplayer testing through a Cloudflare Quick Tunnel.

Explicitly exclude from the MVP:

- Interactive prototyping, transitions, playable flows, or hotspot connections.
- iPad, landscape, Android, Windows, or mobile-browser editing.
- Arbitrary vector Pen-tool creation and anchor-point editing. Imported vectors must remain preserved, movable, resizable, stylable, inspectable, and exportable, but node editing can wait.
- Built-in AI generation or AI editing.
- CLI, MCP, Codex, Claude, or Xcode connectors. Preserve a clean domain API so these can be added later.
- SwiftUI/UIKit code generation or reverse synchronization from source code.
- Public plugin marketplace.
- Direct writing of Figma’s private `.fig` format.
- Figma URL/API import for the first version.
- Dark application chrome.
- Email notifications.

Do not expand these boundaries without explicit approval.

## Required user experience

### 1. Authentication and onboarding

- Present a restrained sign-in page with the official Google sign-in button.
- Use Google Identity Services and enable the supported FedCM path where appropriate.
- Send the Google credential to the backend and validate CSRF according to Google’s documented double-submit-cookie flow.
- Verify signature, `aud`, `iss`, `exp`, `email_verified`, and the `hd` claim. Require `hd === "uni.tech"` and an email ending in `@uni.tech`. Use the stable Google `sub` claim as the external identity key; never use email as the database primary key.
- Reject personal Google accounts with a clear error.
- Bootstrap the first local administrator only through `BOOTSTRAP_ADMIN_EMAIL`, which must also belong to `uni.tech`.
- New valid users enter a pending-access state until an administrator assigns Designer or Developer.
- Create secure, HttpOnly, SameSite session cookies. Rotate sessions at authentication and role changes. Implement logout and session revocation.

### 2. Workspace and project browser

- Display one internal workspace with projects, files, thumbnails, recent editors, updated timestamps, and library status.
- Admins can create/archive projects and assign members.
- Designers can create, duplicate, rename, move, and archive design files where authorized.
- Developers can browse and open authorized files but cannot mutate project structure.
- Support search by project, file, page, and component name.
- Archived content remains recoverable and is excluded from default lists.
- Provide meaningful loading skeletons, empty states, access-denied states, offline states, and retry behavior.

### 3. Editor shell

Follow Figma’s familiar spatial model without copying branding:

- Top toolbar: selection/hand/frame/shape/text/image/component tools, undo/redo, zoom, responsive device picker, mode switch, collaborator presence, comments, and file status.
- Left panel: Pages and Layers with nesting, selection, visibility, lock, rename, drag reorder, grouping, component identity, and search/filter.
- Center: GPU-accelerated infinite canvas with pan, zoom, multi-select, marquee, rulers/guides where useful, snapping, smart guides, selection outlines, resize handles, rotation, distance measurement, and context menus.
- Right panel in Design Mode: position, size, constraints, Auto Layout, typography, fills, strokes, effects, corner radii, opacity, blend, component properties, variables, and export settings.
- Right panel in Dev Mode: all computed specifications, measurements, resolved tokens, component/variant identity, asset metadata, original asset download, and distances between selected/hovered layers.
- Preserve familiar Figma keyboard shortcuts where browsers allow. Detect browser-reserved conflicts and provide discoverable alternatives. Include a searchable shortcuts dialog.
- Use concise English labels and complete keyboard navigation.

### 4. Canvas and editing primitives

Support these node types in a versioned, renderer-independent document model:

- Document, page, section, responsive screen/frame, group, rectangle, ellipse, line, text, image, vector, component, component set, instance, and comment anchor.
- Stable UUID for every node. Never use array indexes as identity.
- Parent/child hierarchy, z-order, visibility, lock, opacity, transforms, constraints, clip behavior, masks, export metadata, semantic name, timestamps, and author metadata.
- Geometry uses floating-point design coordinates and explicit affine transforms. Never round model values to screen pixels.
- Support move, resize, rotate, duplicate, delete/archive, group/ungroup, reorder, align, distribute, copy/paste, multi-select, lock/unlock, hide/show, crop/fit/fill image behavior, masks, and clipping.
- Support solid fills, linear/radial/angular gradients, image fills, strokes, independent corner radii, shadows, layer blur, opacity, and supported blend modes.
- Imported unsupported effects must be preserved as opaque extension data and listed in a fidelity report; never silently discard them.
- All mutations go through typed domain commands so authorization, undo/redo, CRDT transactions, audit metadata, and future CLI/MCP integration share one path.

### 5. Typography and symbols

- Use the Mac system San Francisco stack for application chrome.
- Design text supports SF Pro/system text styles, available weights, alignment, line height, letter spacing, paragraph spacing, truncation, auto width, auto height, and fixed box modes.
- Support Apple emoji as Unicode text.
- Support approved SF Symbols and their metadata. Preserve symbol name, weight, scale, rendering mode, and variable value when applicable.
- Do not bundle Apple fonts in the repository. Use system fonts in the browser.
- Unsupported imported fonts are substituted with the closest SF Pro style and included in a visible import report.
- Typography measurement must use one shared service so layout, rendering, selection bounds, and Dev Mode agree. Test Chrome and Safari metric differences.

### 6. Responsive iPhone screens

- Maintain a data-driven device catalog for every standard iPhone viewport from iPhone X onward, including logical width/height, scale, safe-area insets, status-bar/Dynamic Island class, and home indicator.
- Portrait only in the MVP.
- Do not hardcode device values throughout UI components. Keep a validated catalog with provenance and tests.
- A responsive screen owns one layout tree. Switching device dimensions recomputes layout rather than duplicating the screen.
- Visualize safe areas, device bounds, status bar, Dynamic Island class, and home indicator as optional non-exporting overlays.
- Let designers compare at least two device previews side by side without duplicating document state.

### 7. Auto Layout and constraints

Auto Layout is a core product feature. Implement a deterministic, pure, renderer-independent two-pass measurement/arrangement engine with extensive fixtures and property tests.

Support:

- Horizontal, vertical, wrap, and grid flows.
- Nested Auto Layout.
- Fixed, Hug Contents, and Fill Container sizing on each axis.
- Minimum and maximum width/height.
- Independent top/right/bottom/left padding.
- Fixed gap and auto/space-between distribution where applicable.
- Primary/cross-axis alignment.
- “Ignore Auto Layout” children with constraints.
- Child ordering and drag reordering.
- Grid rows/columns with fixed, content, and fractional tracks; row/column gaps; spans; cell alignment; and predictable overflow behavior.
- Standard constraints for non-flow children: left, right, center, scale, top, bottom, and stretch semantics.
- Variable bindings for numeric layout properties.

The solver must:

- Produce identical results for the same document and viewport.
- Detect cycles and invalid hug/fill combinations without hanging.
- Return structured warnings and fallbacks.
- Avoid DOM layout as the source of truth. DOM may be used in tests for comparison, but the saved model and solver must remain portable to future CLI/server tooling.
- Expose computed frames for rendering and Dev Mode.

### 8. Components, variables, and libraries

- Create local components, component sets, variants, instances, overrides, detach, reset override, and swap instance.
- Support boolean, text, instance-swap, and variant properties.
- Preserve stable relationships between main components and instances.
- Support variable collections, modes, aliases, and bindings for color, number, string, and boolean values.
- Detect alias cycles and show actionable errors.
- Each project connects to exactly one company master library design file.
- Designers with permission can publish a library version with release notes.
- Subscriber files receive an update notification and can review, accept, or defer updates. Never silently mutate subscriber files.
- Record which library version each instance/token resolves against.
- Built-in iOS 18 and iOS 26 libraries are read-only system libraries automatically available in every project and do not count as the project’s one company master library.
- Do not commit licensed Apple UI-kit assets to a public or private source repository without confirmed redistribution rights. Provide an admin-only provisioning/import process that loads company-approved official Apple Design Resources into object storage, then makes them automatically available to users. Include source/version/license metadata and integrity hashes.

### 9. Collaboration and offline behavior

Use Automerge and `automerge-repo` for conflict-free document state.

- Browser storage: official IndexedDB storage adapter.
- Same-browser-tab coordination: BroadcastChannel network adapter.
- Remote synchronization: authenticated WebSocket adapter to the company sync server.
- Run a private sync server; never use Automerge’s public experimental sync service.
- Shard state to keep working sets bounded:
  - one small CRDT document for design-file metadata and page index;
  - one CRDT document per page;
  - separate CRDT documents for local components/variables and library manifests where useful;
  - comments, permissions, audit, and notifications remain normal PostgreSQL records unless conflict-free editing is genuinely required.
- Load only the active page and small indexes by default.
- Optimistically apply local operations immediately.
- Persist changes locally before acknowledging them as safe.
- Reconnect with jittered exponential backoff and automatically synchronize pending changes.
- Display explicit states: saved locally, syncing, synced, offline, reconnecting, and sync error.
- Presence is ephemeral and must not enter permanent CRDT history. Broadcast cursor, selection, active page, and viewport at a throttled rate through Redis-backed rooms.
- Coalesce pointer-move mutations; commit semantic design changes rather than every raw mouse event.
- Enforce backpressure, message-size limits, heartbeat, reconnect, and stale-presence cleanup.
- Authorize every WebSocket connection and every document subscription. Knowing a document ID is never sufficient authorization.
- Test concurrent edits, delete-versus-edit, reorder conflicts, simultaneous text edits, offline edits from two clients, server restart, and reconnect convergence.

### 10. Comments, notifications, audit, and history

- Comments may anchor to a screen coordinate and optionally a stable layer ID.
- Support threads, replies, mentions, resolved/open, timestamps, edits, and soft deletion.
- Designers and Developers can comment and resolve threads where they can view the file.
- Mentions create in-app notifications only.
- Show unread counts and deep-link to the file/page/anchor.
- Audit security and administrative actions plus design-affecting automated/import actions. Avoid logging high-volume cursor noise.
- Automatic history records author, timestamp, affected page, semantic summary, and Automerge heads/checkpoint references.
- Named checkpoints add a name and optional note without destroying automatic history.
- Restoring creates a new current revision; it never deletes newer history.
- Generate page/screen thumbnails asynchronously for history comparison.
- Retain history indefinitely by default. Add storage observability and compaction; do not add automatic purge.

### 11. Dev Mode and asset handoff

Developer role opens files in Dev Mode by default.

- Hover/select layers to inspect computed x/y, width/height, rotation, constraints, Auto Layout rules, padding/gaps, typography, fills, strokes, gradients, opacity, radii, effects, variables, resolved mode values, component identity, variant properties, and accessibility notes.
- Holding the measurement modifier shows distances to sibling/parent/selected nodes.
- Distinguish authored values from computed values.
- Provide copy buttons for individual values and structured JSON snippets, but no SwiftUI generation in the MVP.
- Allow original image/vector asset downloads and iOS-ready scale variants where source resolution permits.
- Every downloaded asset includes a deterministic safe filename and provenance metadata.
- Developer sessions cannot mutate design CRDT documents. Enforce this on both client and server, including WebSocket messages.

### 12. Figma bridge

Figma’s `.fig` format is proprietary. The supported, reliable bridge is a private company Figma plugin plus a neutral package.

Implement a versioned ZIP-based `.designbridge` format containing:

```text
manifest.json
document.json
variables.json
components.json
assets/
previews/
fidelity-report.json
```

Requirements:

- JSON schemas, semantic package version, checksums, source application/version, timestamps, stable IDs, and extension fields for unknown data.
- Zip-slip protection, decompression limits, file-count limits, MIME validation, checksum verification, and virus-scanning hook.
- Import is transactional: validate first, then create a new independent Layout file. Never leave a partial visible file.
- Preserve supported pages, frames, hierarchy, text, vectors, images, Auto Layout, components, variants, instances, variables, styles, effects, and bindings.
- Report every substitution, preserved-opaque property, unsupported feature, and visual mismatch.
- Generate reference previews and compare imported rendering within a defined tolerance.

Private Figma plugin workflows:

1. **Figma → Layout:** plugin reads the open Figma document using the official Plugin API, exports `.designbridge`, and the user uploads it to Layout.
2. **Layout → Figma:** Layout exports `.designbridge`; the plugin imports it into an empty Figma Design file, creating variables/styles first, then component masters/variants, pages/tree, instances/overrides, bindings, and finally validation previews. Figma itself can then save a genuine `.fig` file.

The plugin must never claim support for properties it cannot reconstruct. It must show progress, cancellation, and a final fidelity report.

Experimental direct `.fig` upload:

- Keep behind a feature flag and admin-visible warning.
- Detect known format/schema versions before parsing.
- Run parsing in an isolated worker/process with strict resource limits.
- Never reverse-engineer live user credentials or call undocumented private Figma services.
- If unsupported, fail safely and direct the user to the plugin workflow.
- Maintain fixture files only when the company has the right to store them.

## Visual and accessibility requirements

Use `PRODUCT.md` and `DESIGN.md` as normative design context.

- Light, cool near-white chrome; crisp black SF/system typography; thin neutral dividers; compact controls; restrained blue interaction accent.
- Blue is limited to focus, selection, active tools, links, and progress. It must not tint the canvas or user designs.
- Avoid playful consumer styling, colorful AI aesthetics, oversized rounded cards, decorative gradients, glassmorphism, marketing dashboards, and excessive motion.
- Use 8–12px radii for normal panels/controls; pills only when semantically appropriate.
- Use flat tonal hierarchy by default. Shadows only for floating menus, drag previews, popovers, and dialogs.
- Motion is 150–250ms and state-driven. Respect `prefers-reduced-motion`.
- Meet WCAG 2.2 AA, including keyboard access, visible focus, contrast, non-color status communication, accessible names, dialog focus management, and screen-reader alternatives for canvas actions.
- Because the canvas itself is not naturally accessible, expose a synchronized semantic layer tree and property editor that can perform all essential selection/editing actions without pointer input.

## Performance requirements

Target a typical company Mac running supported Chrome or Safari:

- Up to 100 responsive iPhone screens per design file.
- Up to 25,000 total layers per design file.
- Up to 2,000 layers on one page.
- Up to 50 simultaneous collaborators in one file.
- Only active page content is fully loaded/rendered by default.
- Pan, zoom, selection, and transforms target 60 FPS under the reference page load.
- Input-to-local-render latency below 50ms for ordinary edits.
- Presence updates remain smooth without generating durable history.
- Initial project browser interactive within 2 seconds on a warm local environment.
- Active page usable within 3 seconds after metadata is available on the reference dataset.

Use PixiJS 8 directly for the canvas renderer. Prefer WebGL for consistent Chrome/Safari behavior; treat WebGPU as an optional future optimization. Use render groups judiciously, viewport culling, texture atlases/caching, dirty-region or change-driven updates where practical, and profiling rather than speculative optimization. Keep DOM overlays for text editing, accessibility, menus, and inspectors synchronized with the renderer.

Create deterministic performance fixtures and a benchmark command. CI may use generous regression thresholds, while local profiling records FPS, long tasks, memory, draw calls, loaded CRDT size, and sync message rates.

## Technical architecture

Use a TypeScript monorepo with `pnpm` workspaces. Start simple:

```text
apps/
  web/               React + Vite application
  server/            Fastify REST API + WebSocket sync/presence server
  figma-plugin/      private Figma plugin and UI
packages/
  document-model/    schemas, IDs, migrations, domain commands
  layout-engine/     deterministic Auto Layout and constraints
  canvas-engine/     renderer-independent scene adapter + Pixi implementation
  collaboration/     Automerge schemas/adapters/protocol
  ui/                shared application UI primitives
  shared/            contracts, errors, validation, logging helpers
infra/
  docker/
docs/
```

Use:

- React 19.2 and current stable Vite, with strict TypeScript.
- PixiJS 8 for canvas rendering.
- Automerge/Automerge Repo for design CRDTs, IndexedDB storage, BroadcastChannel, and WebSocket sync.
- Fastify for the modular backend application and authenticated WebSocket upgrade handling.
- PostgreSQL 18 for identity, sessions, workspace/project/file metadata, ACLs, comments, notifications, audits, Automerge server storage keys/blobs, checkpoints, jobs, and import/export records.
- A schema-first migration tool suitable for PostgreSQL; Drizzle is acceptable after verifying current official docs. Migrations must be committed, ordered, reversible where safe, and tested against an empty and upgraded database.
- Redis for presence, room fan-out, short-lived rate-limit state, and job coordination. Redis is not the source of truth.
- Google Cloud Storage in production and a local test-compatible object storage adapter. Keep storage behind an interface.
- Zod or another mature runtime validator at all untrusted boundaries.
- Structured JSON logs with request/user/file correlation IDs and secret/PII redaction.
- OpenTelemetry-compatible instrumentation boundaries, even if external collection is deferred.
- Background jobs in the same codebase and image initially; run them as a separate process mode, not a new service/repository.

Do not couple the document model to React, PixiJS, PostgreSQL, or Figma. The domain model and layout engine must run in browser, Node tests, future CLI/MCP tools, and import/export workers.

### Suggested PostgreSQL domains

Create normalized tables for:

- users, sessions, role assignments, admin capabilities
- workspaces, projects, project memberships
- design files, pages/index metadata, file overrides
- master libraries, published library versions, subscriptions
- comments, comment anchors, comment mentions, notifications
- assets and object versions
- Automerge documents, storage keys/chunks/snapshots, checkpoint heads
- history entries and generated previews
- imports, exports, fidelity issues, background jobs
- audit events

Use UUIDs, UTC timestamps, explicit foreign keys, check constraints, unique constraints, and indexes driven by actual query paths. Apply authorization in the service/domain layer; PostgreSQL row-level security may be added only if it remains testable and does not duplicate unclear policy.

### API and protocol rules

- Version REST endpoints under `/api/v1`.
- Generate an OpenAPI document from route schemas and validate it in CI.
- Use consistent machine-readable error envelopes with stable codes, user-safe messages, correlation IDs, and optional field errors.
- Mutating HTTP requests require CSRF protection when authenticated by cookie.
- Support idempotency keys for import, export, checkpoint, and other retryable commands.
- WebSocket protocol is versioned and validates every message.
- Separate durable CRDT sync messages from ephemeral presence events.
- Enforce per-user/file rate limits, payload limits, decompression limits, and timeouts.

## Local development and Docker

Provide one repeatable command to start the complete local environment.

`docker compose up --build` must start at least:

- PostgreSQL 18 with a health check and persistent named volume.
- Redis with a health check.
- Local object storage/emulator with a persistent named volume.
- Server in development mode or a documented host-run alternative.
- Web app in development mode or a documented host-run alternative.

Also provide fast host commands for daily development where only dependencies run in Docker.

Requirements:

- `.env.example` with every variable documented and no real values.
- `.env.local` and secrets ignored by Git.
- Database migrate, seed, reset-test-only, backup, and restore commands.
- Seed approved development fixtures, including users/roles and synthetic design files, without bypassing production authorization.
- Google OAuth setup instructions for localhost and a Cloudflare Quick Tunnel URL.
- A script that starts `cloudflared tunnel --url ...`, prints the generated HTTPS URL, and reminds the developer to update the Google authorized origin/callback. Do not automate Google console changes with stored personal credentials.
- Never expose PostgreSQL, Redis, or object storage through the public tunnel. Tunnel only the web/API ingress.

## Cloud-ready deployment, not required for the first local demo

Keep containers deployable later to Google Cloud in `europe-central2` (Warsaw):

- Cloud Run for web/server/worker containers.
- Cloud SQL for PostgreSQL.
- Memorystore for Redis.
- Cloud Storage for assets/snapshots/packages.
- Secret Manager for secrets.
- Artifact Registry for images.
- Workload Identity Federation for GitHub Actions; no long-lived service-account JSON key.

Production deployments require manual approval. Because required reviewers for private-repository GitHub environments depend on the GitHub plan, implement a portable manual `workflow_dispatch` production workflow first, and document how to add protected-environment reviewers when the company plan supports it. CI on pull requests and pushes remains automatic.

## Security and reliability

- Apply OWASP web guidance and threat-model auth, ACL bypass, WebSocket document enumeration, malicious imports, stored XSS in names/comments, CSRF, SSRF, zip bombs, decompression bombs, oversized images, resource exhaustion, and dependency supply chain.
- Render user text as text, never unsanitized HTML.
- Use a strict Content Security Policy compatible with Google Identity Services and the Figma plugin where applicable.
- Use origin checks on WebSocket upgrades.
- Encrypt traffic; never log credentials, tokens, cookies, package contents, or private design text.
- Add dependency auditing, secret scanning, and pinned GitHub Action SHAs where practical.
- Add graceful shutdown, readiness/liveness endpoints, database connection limits, retry budgets, and migration locking.
- A server restart must not lose acknowledged design changes.
- A Redis outage may disable presence but must not corrupt documents.
- An object-storage outage must fail imports/asset uploads clearly without damaging existing designs.
- Backups and restore drills must be documented before cloud production.

## Testing strategy

Use test-driven development for the domain model, layout solver, permission matrix, CRDT convergence, and import/export schema.

Required layers:

- Unit tests for geometry, transforms, snapping, layout, variables, component overrides, validation, permissions, and migrations.
- Property tests for layout invariants, tree integrity, ID uniqueness, serializer round trips, and conflict convergence.
- PostgreSQL integration tests using isolated test databases/containers.
- WebSocket integration tests with multiple authenticated clients.
- Offline/convergence tests using two or more browser contexts.
- Contract tests for `.designbridge` and the Figma plugin mapping.
- Golden/visual tests for representative iOS screens and imports, with intentional baseline review.
- Playwright E2E in Chromium and WebKit for sign-in stubs, role enforcement, project/file navigation, editing, collaboration, comments, history, Dev Mode, import/export, and offline recovery.
- Accessibility tests with axe plus manual keyboard and screen-reader-oriented checks.
- Performance benchmark fixtures at 2,000 layers/page and 25,000 layers/file.

Do not mock the core layout engine, permission service, or collaboration merge behavior in end-to-end tests.

## Required documentation

Create and maintain:

- `README.md`: setup, prerequisites, common commands, local URLs, and troubleshooting.
- `AGENTS.md`: project rules, source-of-truth docs, verification requirements, and scope boundaries.
- `docs/ARCHITECTURE.md`: components, data flow, CRDT sharding, auth, storage, and deployment.
- `docs/DOMAIN_MODEL.md`: entities, document node schema, commands, invariants, and terminology.
- `docs/SECURITY.md`: threat model, auth/domain enforcement, secrets, import hardening, incident basics.
- `docs/FIGMA_BRIDGE.md`: package schema, plugin workflows, supported mapping, and fidelity policy.
- `docs/LOCAL_MULTIPLAYER.md`: Docker, Google OAuth, Cloudflare Quick Tunnel, and testing steps.
- `docs/adr/`: short ADRs for PixiJS, Automerge sharding, PostgreSQL storage adapter, Google auth, and Figma bridge.

## Definition of done

The MVP is not done until all of the following are demonstrated with evidence:

1. Two verified `@uni.tech` users can sign in, receive manually assigned roles, and see only authorized projects/files.
2. A Designer can create a responsive portrait iPhone screen, switch dimensions, use nested horizontal/vertical/wrap/grid Auto Layout, create components/variables, and publish a master-library update.
3. A subscribing file can review and accept that library update.
4. Two Designers in Chrome/Safari can concurrently edit the same page, see cursors/selections, disconnect, make offline changes, reconnect, and converge without silent loss.
5. A Developer can inspect all specifications, measure distances, comment, resolve threads, and download assets, but every attempted design mutation is rejected by both client and server.
6. Named checkpoints, automatic history, comparison previews, and non-destructive restore work.
7. A supported `.designbridge` exported from the private Figma plugin imports as structured editable content with a visible fidelity report.
8. Layout exports `.designbridge`, and the private Figma plugin reconstructs a structured editable Figma file with an import report.
9. Experimental `.fig` upload rejects unknown versions safely and never corrupts a workspace.
10. The reference performance datasets meet the stated interaction targets or produce a documented, measured exception requiring approval.
11. WCAG 2.2 AA automated checks pass; all essential flows work by keyboard.
12. Formatting, linting, strict type checking, unit/integration/E2E tests, production builds, Docker startup, migration from empty DB, and browser visual review all pass.
13. No secrets or licensed Apple/Figma source assets are committed.

## Authoritative references to consult

Use current official documentation, not memory, especially:

- React: https://react.dev/versions
- Vite: https://vite.dev/guide/
- PixiJS 8: https://pixijs.com/8.x/guides/getting-started/intro
- Automerge Repo: https://automerge.org/docs/reference/repositories/
- Automerge storage: https://automerge.org/docs/reference/repositories/storage/
- Google ID-token verification: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
- Google supported browsers/FedCM: https://developers.google.com/identity/gsi/web/guides/supported-browsers
- PostgreSQL: https://www.postgresql.org/docs/current/
- Apple Design Resources: https://developer.apple.com/design/resources/
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
- SF Symbols: https://developer.apple.com/sf-symbols/
- Figma Plugin API: https://developers.figma.com/docs/plugins/api/api-reference/
- Figma `.fig` format warning: https://help.figma.com/hc/en-us/articles/8403626871063-Save-a-local-copy-of-files
- Cloudflare Quick Tunnels: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/do-more-with-tunnels/trycloudflare/
- GitHub deployment environments: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments

Begin by inspecting the repository, verifying tool versions against current official docs, and proposing the first vertical milestone. Do not attempt to generate the entire application in a single unverified pass.

---
