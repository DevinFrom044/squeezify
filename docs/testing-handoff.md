# Squeezify Tester Handoff

Use this document when testing Squeezify on another machine.

## What You Receive

You should receive a folder named `squeezify-test-package`.

It must contain:

- `manifest.json`
- `dist/main.js`
- `dist/ui.html`
- `README.md`

It may also include `dist/main.js.map` and `PACKAGE.txt` for debugging/build metadata.

Do not import the source repository unless you are developing the plugin. Testers only need the packaged folder.

## Install The Development Plugin

1. Unzip or copy `squeezify-test-package` to a stable local folder.
2. Open Figma or FigJam.
3. Go to `Plugins` -> `Development` -> `Import plugin from manifest...`.
4. Select `manifest.json` inside `squeezify-test-package`.
5. Run `Squeezify` from `Plugins` -> `Development`.

Keep the package folder in place after importing. Figma loads development plugins from that local path.

## Test Flow

1. Open any Figma or FigJam file.
2. Run `Squeezify`.
3. Drop or select 1 to 50 PNG/JPG/JPEG screenshots.
4. Confirm the preview count and thumbnail order.
5. Pick a quality level:
   - `High`: better visual quality
   - `Mid`: balanced
   - `Low`: smaller files
6. Press `Squeeze`.
7. Confirm the plugin creates a section on the canvas and selects it.

Expected placement:

- screenshots are placed at 375 px display width
- screenshots preserve incoming filename order
- screenshots flow left to right, then top to bottom
- section inner padding is 100 px
- spacing between screenshots is 80 px
- batch limit is 50 files

## Privacy

Screenshots and filenames stay on your computer.

If analytics are enabled for the build, Squeezify sends only:

- one anonymous first-launch event
- processed image count after successful placement

No screenshots, filenames, file sizes, or personal data are uploaded.

## What To Report

Please report:

- Figma or FigJam
- macOS version
- Figma app version, if available
- number of screenshots
- screenshot formats used
- selected quality level
- whether placement worked
- whether visual quality was acceptable
- original batch size and compressed batch size shown in the plugin
- screenshot or copy of any plugin error

Useful checks:

- Does the UI fit without clipped text?
- Does the preview match the selected files?
- Does `Add more` preserve order correctly?
- Does delete ask for approval before clearing?
- Does a batch over 50 files get blocked?
- Does the created section appear near the current viewport or selection?
- Does the same package work in both Figma and FigJam?

## Updating To A New Test Build

When receiving a new package:

1. Replace the old `squeezify-test-package` folder.
2. In Figma, run `Plugins` -> `Development` -> `Squeezify`.
3. If Figma still shows the previous version, remove the development plugin and import `manifest.json` again.
