export interface MountOverlayOptions {
	readonly applyTarget?: HTMLElement;
	readonly revisedText?: string;
	/** Popover next to the field/FAB vs centered (e.g. context-menu result). */
	readonly layout?: "anchor" | "center";
}
