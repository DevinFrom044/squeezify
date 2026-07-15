---
name: Layout
description: A precise, restrained, and trustworthy workspace for iPhone design and developer handoff.
---

<!-- SEED: re-run $impeccable document once there's code to capture the actual tokens and components. -->

# Design System: Layout

## Overview

**Creative North Star: "The Quiet Instrument"**

Layout should feel like a calibrated professional instrument used for hours at a time: dense without becoming cramped, familiar without becoming derivative, and quiet enough that the design canvas remains primary. Its structural references are Figma’s editor conventions, macOS productivity tools, Apple’s iOS design resources, and the supplied cool-white dashboard reference with crisp typography, subtle dividers, and restrained blue interaction color.

The interface is a light, task-focused product surface. Motion communicates state, hierarchy is carried by spacing and typography, and application chrome avoids competing with user-created designs.

**Key Characteristics:**

- Cool, near-white layered surfaces with crisp black typography
- Thin neutral dividers and compact controls
- Blue reserved for focus, selection, active tools, links, and progress
- Dense, consistent editor geometry optimized for long work sessions
- Familiar Figma and macOS interaction patterns

## Colors

The palette is restrained: neutral application chrome plus one blue interaction accent occupying no more than 10% of the interface. Exact color tokens are **[to be resolved during implementation and verified for WCAG 2.2 AA]**.

### Primary

- **Instrument Blue** — **[to be resolved during implementation]**: focus rings, selected layers, active tools, primary actions, links, and progress only.

### Neutral

- **Canvas White** — **[to be resolved during implementation]**: primary application and panel surface.
- **Cool Panel** — **[to be resolved during implementation]**: secondary toolbars, sidebars, controls, and hover states.
- **Precision Ink** — **[to be resolved during implementation]**: primary text and icons.
- **Quiet Graphite** — **[to be resolved during implementation]**: secondary text that still meets contrast requirements.
- **Hairline Divider** — **[to be resolved during implementation]**: structural separation at one CSS pixel.

**The One-Accent Rule.** Blue is functional, never decorative. User-created designs may contain any color; Layout’s own chrome must remain neutral.

**The Canvas Sovereignty Rule.** Application colors must never distort, tint, or visually compete with the design being edited.

## Typography

- **Display Font:** San Francisco system stack **[exact web stack to be resolved during implementation]**
- **Body Font:** San Francisco system stack **[exact web stack to be resolved during implementation]**
- **Label/Mono Font:** SF Mono where technical values require tabular alignment **[exact web stack to be resolved during implementation]**

**Character:** A single compact system family creates the neutral, technically precise voice expected from a professional Mac tool. Type hierarchy is narrow and functional; labels never imitate marketing typography.

### Hierarchy

- **Headline:** Compact semibold text for project and dialog titles.
- **Title:** Medium-weight text for panels, sections, and selected-object headings.
- **Body:** Regular system text for comments, explanations, and empty states.
- **Label:** Compact medium text for tools, fields, measurements, properties, and metadata.
- **Technical Value:** Tabular numerals for dimensions, positions, spacing, opacity, and token values.

**The Instrument Label Rule.** Interface labels are sentence case, concise, and immediately actionable. Display typography, decorative tracking, and oversized headings are forbidden.

## Elevation

Layout is flat by default. Depth comes from tonal surface changes and one-pixel dividers. Small ambient shadows may appear only on floating menus, popovers, drag previews, and dialogs; exact tokens are **[to be resolved during implementation]**.

**The Flat-at-Rest Rule.** Permanent panels and controls do not float. If every surface casts a shadow, the hierarchy has failed.

## Do's and Don'ts

### Do:

- **Do** keep the canvas and user-created work visually primary.
- **Do** use blue only for meaningful interactive state.
- **Do** use visible keyboard focus, reduced-motion alternatives, and non-color state indicators.
- **Do** preserve compact, predictable controls and Figma-familiar editor geometry.
- **Do** use thin dividers and tonal layering before introducing elevation.

### Don't:

- **Don't** resemble playful consumer software.
- **Don't** imitate colorful AI-generation tools or marketing-style dashboards.
- **Don't** fill the interface with oversized rounded cards.
- **Don't** use decorative gradients, glassmorphism, or excessive animation in application chrome.
- **Don't** use unfamiliar controls when a standard browser, macOS, or Figma convention already solves the interaction.
- **Don't** let secondary text, placeholders, dividers, or focus states fail WCAG 2.2 AA.
