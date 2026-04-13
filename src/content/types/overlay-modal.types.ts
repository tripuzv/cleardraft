import type { ContentHostConfiguration } from "./content-hosts.types";
import type { FloatingActionPolicy } from "../visibility/FloatingActionPolicy";

export interface ResultOverlayModalDeps {
	readonly hostConfig: ContentHostConfiguration;
	readonly policy: FloatingActionPolicy;
	readonly getTrackedEditable: () => HTMLElement | null;
	readonly restoreFabLayout: () => void;
	readonly getPopoverAnchor: () => DOMRect | null;
}
