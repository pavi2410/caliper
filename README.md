# Caliper

<p align="center">
  <img src="./assets/icon.svg" alt="Caliper icon" width="128" height="128" />
</p>

Caliper is a Chrome extension for designers and frontend developers that overlays layout tools directly on any webpage. It gives you a fast way to inspect spacing, rhythm, grid structure, and viewport behavior without opening DevTools panels or switching back to design files.

Built with WXT and React, Caliper runs as a browser extension with a popup control panel and a content-script overlay mounted in an isolated Shadow DOM.

## Features

- Column grid overlay with adjustable columns, max width, gutter, margin, opacity, and color
- Grid presets for Bootstrap, Material, Tailwind, and Fluid layouts
- Baseline grid with configurable spacing and 4pt / 8pt presets
- Draggable horizontal and vertical guides with per-domain persistence
- Inline guide renaming, double-click removal, and guide count tracking
- Element measurement mode with content, padding, and margin visualization
- Locked-element distance measurement while hovering other elements
- Pixel rulers rendered on canvas along the top and left edges
- Viewport info bar showing width, height, Tailwind-style breakpoint, and DPR
- Cursor coordinate display toggled with the keyboard
- Keyboard shortcuts for grid, guides, and measurement mode
- Toast notifications for feature actions

## Tech Stack

- WXT
- React
- TypeScript
- Bun
- Chrome Extension Manifest V3

## Project Structure

```text
entrypoints/
	background.ts            # Service worker for keyboard command routing
	content/
		index.tsx              # WXT content-script entrypoint
		App.tsx                # Overlay engine UI and interaction logic
		styles.css             # Overlay styling inside Shadow DOM
	popup/
		App.tsx                # Popup control panel
		components/            # Popup UI sections and controls
		index.html
		main.tsx
		style.css
lib/
	constants.ts             # Defaults, presets, colors, breakpoints
	messages.ts              # Popup/content messaging helpers
	storage.ts               # Chrome storage helpers for persisted guides
	types.ts                 # Shared types and message contracts
```

## How It Works

Caliper has two main pieces:

- Popup UI: the extension popup lets you toggle features and update settings.
- Content overlay: the overlay is injected into the active page via a WXT content script and mounted with `createShadowRootUi`, which keeps Caliper's styles isolated from the host page.

The popup sends commands to the active tab with `browser.tabs.sendMessage`. The content script updates its internal overlay state and responds with the current state so the popup stays in sync.

## Keyboard Shortcuts

- `Alt+G` toggles the column grid
- `Alt+H` toggles guide mode
- `Alt+M` toggles measure mode
- `C` toggles cursor coordinates when a main inspection mode is active
- `Escape` dismisses active modes in priority order

## Development

### Prerequisites

- Bun
- A Chromium-based browser such as Chrome or Arc

### Install dependencies

```bash
bun install
```

### Start development mode

```bash
bun dev
```

### Type-check the project

```bash
bun compile
```

### Build the extension

```bash
bun run build
```

### Create a distributable zip

```bash
bun run zip
```

## Loading the Extension in Chrome

1. Run `bun run build`.
2. Open `chrome://extensions`.
3. Enable Developer mode.
4. Click Load unpacked.
5. Select the generated `.output/chrome-mv3` directory.

## Using Caliper

1. Open any webpage.
2. Click the Caliper extension icon.
3. Toggle Grid, Guides, Measure, or Rulers from the popup.
4. Adjust overlay settings from the collapsible popup sections.
5. Use guide mode to place guides:
	 Shift-click places a vertical guide.
	 Regular click places a horizontal guide.
6. Drag guides to reposition them.
7. Double-click a guide to remove it.
8. Right-click a guide to rename it inline.
9. Enable measure mode and hover elements to inspect spacing and dimensions.
10. Click an element in measure mode to lock it, then hover other elements to see distances.

## Persistence

Guides are stored in `chrome.storage.local` and keyed by hostname, so each domain keeps its own saved guide set.

## Current Permissions

- `storage` for saving guides and preferences
- `activeTab` for popup-to-tab messaging against the current page

## Notes

- The overlay uses a Shadow DOM root so host page styles do not leak into Caliper.
- The content overlay is built in React, mounted through WXT's content-script UI helpers.
- The popup and content script communicate through typed message contracts in [lib/types.ts](./lib/types.ts) and [lib/messages.ts](./lib/messages.ts).

## Scripts

```bash
bun dev
bun dev:firefox
bun compile
bun run build
bun run build:firefox
bun run zip
bun run zip:firefox
```
