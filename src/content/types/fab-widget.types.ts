import type { ContentHostConfiguration } from "./content-hosts.types";
import type { ContentProofreadClient } from "../proofread/ContentProofreadClient";
import type { InputEligibilityEvaluator } from "../eligibility/InputEligibilityEvaluator";
import type { FloatingActionPolicy } from "../visibility/FloatingActionPolicy";

export interface FloatingActionButtonWidgetDeps {
	readonly hostConfig: ContentHostConfiguration;
	readonly policy: FloatingActionPolicy;
	readonly eligibility: InputEligibilityEvaluator;
	readonly proofreadClient: ContentProofreadClient;
	readonly onShowResultWithApply: (
		original: string,
		revised: string,
		applyTarget: HTMLElement,
	) => void;
	readonly onShowError: (message: string) => void;
}
