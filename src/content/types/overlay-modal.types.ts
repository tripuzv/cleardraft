import type { ContentHostConfiguration } from "./content-hosts.types";
import type { FloatingActionPolicy } from "../visibility/FloatingActionPolicy";

export interface ResultOverlayModalDeps {
	readonly hostConfig: ContentHostConfiguration;
	readonly policy: FloatingActionPolicy;
	readonly getTrackedEditable: () => HTMLElement | null;
	readonly restoreFabLayout: () => void;
	/** Popover placement: field rect when FAB flow; null → caller uses centered layout. */
	readonly getPopoverAnchor: () => DOMRect | null;
}
