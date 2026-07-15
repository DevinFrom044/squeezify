# Squeezify V1 Spec

## Goal

Squeezify is a Figma/FigJam development plugin for designers who import many mobile screenshots into research boards. It compresses screenshots locally, inserts them into the current Figma or FigJam document, and updates simple global usage counters.

The core promise:

> Drop screenshots, choose a compression preset, and place a clean compressed screenshot section into Figma/FigJam without uploading screenshot content anywhere.

## Distribution

- V1 is shared internally as a development plugin.
- Coworkers install it by importing the plugin folder through `manifest.json`.
- No marketplace submission in V1.

## Privacy And Data Boundaries

- Screenshots are compressed locally.
- Screenshots are never uploaded to Supabase or any other backend.
- Filenames are not sent to Supabase.
- Figma file names, page names, section names, layer names, and user account data are not sent to Supabase.
- Supabase stores only global counters.
- The plugin stores local-only preferences and pending analytics events.

## Supported Inputs

- PNG
- JPG
- JPEG

Unsupported files block the operation before processing.

V1 limit:

- Maximum 50 screenshots per operation.
- If more than 50 files are selected, disable the primary action and ask the user to reduce the batch.

## Compression

- Output format: JPEG.
- Compression runs in the plugin UI using browser APIs.
- Images are flattened to JPEG output.
- Preserve image aspect ratio.
- Use quality presets instead of a raw compression percentage.

Presets:

- Sharp: high visual quality.
- Balanced: default preset.
- Tiny: smaller output, more compression.

The last selected preset is remembered locally and reused on the next launch.

## Placement

The plugin inserts the compressed JPEGs into the current Figma/FigJam document.

Default layout:

- Create a separate section/container per operation.
- Section name: `Compressed screenshots - Jul 9, 2026` using the current date.
- Place screenshots left to right, top to bottom.
- Sort files by natural filename order before processing, so numbered iPhone batches import in sequence.
- Display width: 375 px.
- Preserve each screenshot's aspect ratio.
- Columns: 25 screenshots per row.
- Gap between screenshots: 80 px.
- Inner section padding: 100 px on each side.
- Maximum 50 screenshots creates at most 2 rows.
- First generated section is placed near the current viewport or current selection.
- Subsequent generated sections are placed below the previous generated section with 200 px vertical spacing.
- Select the created section/container after import.

Layer naming:

- Inserted image layers may use original filenames locally in Figma/FigJam.
- Filenames are never sent to Supabase.

## Failure Behavior

- If unsupported files are selected, block before processing.
- If more than 50 files are selected, block before processing.
- If any image cannot be decoded, block or fail the operation and show the filename locally.
- If compression or insertion fails mid-batch, fail the whole operation.
- Do not send analytics for failed or partial operations.

## Plugin UI

V1 should be a small dashboard plus utility controls.

Main UI sections:

- Global stats strip:
  - Images processed
  - Users
  - Time saved
- Drop zone / file picker:
  - Up to 50 screenshots
  - After files are selected, show overlapping thumbnail previews and the total selected count.
  - Show `Add more` and `Clear all` actions below the selected-batch preview.
- Compression presets:
  - Sharp
  - Balanced
  - Tiny
- Current batch summary:
  - selected file count
  - original total size
  - completed compressed size after processing
- Primary action:
  - `Squeeze`
- Result state:
  - screenshots placed
  - before/after size

No local history in V1. Show only the current batch and current result.

During the offline-core phase, the stats strip uses local counters stored in the plugin. Supabase will replace these with global counters in the analytics phase.

## Global Stats

Every user sees shared global counters:

- total processed images
- total users
- total saved time

Definitions:

- `total processed images`: count of successfully placed screenshots.
- `total users`: anonymous first launches, effectively unique plugin installations that opened at least once.
- `total saved time`: `total processed images * 30 seconds`.

The time-saved formula is intentionally simple and can be changed later after real workflow measurement.

## Analytics Events

Only two event types exist in V1:

- `install_registered`
- `batch_processed`

Payloads:

```json
{ "event": "install_registered" }
```

```json
{ "event": "batch_processed", "imageCount": 20 }
```

Rules:

- Send `install_registered` once per local plugin installation.
- Store a local flag after successful or queued registration.
- Send `batch_processed` only after all images are successfully placed.
- `imageCount` must be between 1 and 50.
- Do not send image bytes, filenames, document metadata, or user identity.

## Offline Behavior

Compression and placement should work offline.

Analytics behavior:

- If Supabase is reachable, send events immediately.
- If Supabase is unavailable, queue only the two tiny event types locally.
- Flush pending events on the next plugin open.
- Cap the local queue at 100 events.

## Supabase

Use Supabase for global counters only.

No user auth in V1.

Protect writes through Supabase Edge Functions:

- The plugin must not write directly to database tables.
- The plugin must not contain privileged Supabase keys.
- Public plugin code calls Edge Function endpoints.

Required endpoints:

- `GET /stats`
- `POST /events`

`GET /stats` returns:

```json
{
  "totalUsers": 0,
  "totalImagesProcessed": 0,
  "totalBatchesProcessed": 0,
  "totalTimeSavedSeconds": 0
}
```

`POST /events` accepts:

- `install_registered`
- `batch_processed` with `imageCount` from 1 to 50

Manual reset:

- V1 includes no reset UI.
- Counters can be reset manually through Supabase SQL/admin tooling during testing.

## Acceptance Criteria

- A user can import the plugin through `manifest.json`.
- The plugin works in Figma Design and FigJam.
- A user can select or drop up to 50 PNG/JPEG screenshots.
- Selected screenshots show thumbnail previews and the total batch count before processing.
- Selected batches can be appended to with `Add more` or reset with `Clear all`.
- Numbered screenshot filenames are placed in natural filename order.
- Unsupported files block the action before processing.
- More than 50 files block the action before processing.
- The plugin compresses images locally to JPEG.
- The plugin inserts all screenshots into a new named section/container.
- Screenshots are displayed at 375 px wide, aspect ratio preserved.
- Images are arranged in a 25-column grid with 80 px gaps.
- Generated sections have 100 px inner padding.
- The created section/container is selected after placement.
- A successful batch increments global processed image stats.
- A first launch increments global user count once per local installation.
- Offline placement still works.
- Offline analytics events queue and later flush.
- No screenshot content or filenames are sent to Supabase.
