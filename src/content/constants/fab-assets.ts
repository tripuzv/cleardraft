/**
 * Static file in repo root `public/` — copied to the extension package root on build.
 * Replace `public/cleardraft-fab.svg` with your logo (keep the name or update this constant).
 */
export const FAB_LOGO_FILENAME = "cleardraft-fab.svg";

/** PNGs for `manifest.icons` / `action.default_icon` only (Chrome toolbar). FAB stays on SVG above. */
export const EXTENSION_TOOLBAR_ICONS = {
	16: "cleardraft-icon-16.png",
	32: "cleardraft-icon-32.png",
	48: "cleardraft-icon-48.png",
	128: "cleardraft-icon-128.png",
} as const;
