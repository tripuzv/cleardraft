import type { ToContentMessage } from "../messaging/protocol";
import { DEFAULT_CONTENT_HOST_IDS } from "./constants/content-hosts";
import { ContentProofreadClient } from "./proofread/ContentProofreadClient";
import { FloatingActionButtonWidget } from "./fab/FloatingActionButtonWidget";
import { InputEligibilityEvaluator } from "./eligibility/InputEligibilityEvaluator";
import { ResultOverlayModal } from "./overlay/ResultOverlayModal";
import type { ContentHostConfiguration } from "./types/content-hosts.types";
import { FloatingActionPolicy } from "./visibility/FloatingActionPolicy";

/**
 * Wires floating action, eligibility, proofread messaging, and result overlay for the content script.
 */
export class ClearDraftContentApp {
	readonly policy: FloatingActionPolicy;

	private readonly eligibility: InputEligibilityEvaluator;

	private readonly proofreadClient: ContentProofreadClient;

	private readonly hostConfig: ContentHostConfiguration;

	private readonly floatingHandle: {
		widget: FloatingActionButtonWidget | null;
	} = { widget: null };

	private readonly overlay: ResultOverlayModal;

	constructor(hostConfig: ContentHostConfiguration = DEFAULT_CONTENT_HOST_IDS) {
		this.hostConfig = hostConfig;
		this.policy = new FloatingActionPolicy();
		this.eligibility = new InputEligibilityEvaluator();
		this.proofreadClient = new ContentProofreadClient();

		this.overlay = new ResultOverlayModal({
			hostConfig: this.hostConfig,
			policy: this.policy,
			getTrackedEditable: () =>
				this.floatingHandle.widget?.getTrackedElement() ?? null,
			restoreFabLayout: () =>
				this.floatingHandle.widget?.restoreAfterOverlayClosed(),
			getPopoverAnchor: () =>
				this.floatingHandle.widget?.getPopoverAnchorRect() ?? null,
		});

		this.floatingHandle.widget = new FloatingActionButtonWidget({
			hostConfig: this.hostConfig,
			policy: this.policy,
			eligibility: this.eligibility,
			proofreadClient: this.proofreadClient,
			onShowResultWithApply: (original, revised, target) =>
				this.overlay.showResultWithApply(original, revised, target),
			onShowError: (message) => this.overlay.showError(message),
		});
	}

	start(): void {
		this.floatingHandle.widget?.attachListeners();
	}

	handleRuntimeMessage(raw: ToContentMessage): void {
		if (raw.type === "CLEARDRAFT_SHOW_RESULT") {
			this.overlay.showReadOnlyResult(raw.original, raw.revised);
			return;
		}
		if (raw.type === "CLEARDRAFT_SHOW_ERROR") {
			this.overlay.showError(raw.message);
		}
	}
}
