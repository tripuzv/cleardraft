import type { PopupProofreadResponse } from "../../messaging/protocol";
import type { ContentProofreadResult } from "../types/proofread.types";

export class ContentProofreadClient {
	async proofread(text: string): Promise<ContentProofreadResult> {
		const response = (await chrome.runtime.sendMessage({
			type: "CLEARDRAFT_PROOFREAD_POPUP",
			text,
		})) as PopupProofreadResponse | undefined;

		if (response?.ok) {
			return {
				correctedText: response.revised,
				original: response.original,
			};
		}

		const message = response?.message ?? "Proofread failed.";
		throw new Error(message);
	}
}
