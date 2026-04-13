import type { ProofreadResult } from "../core/providers/types";
import type { ExtensionSettings } from "../settings/schema";

export type ProofreadRequestMessage = {
	type: "CLEARDRAFT_PROOFREAD";
	text: string;
};

export type ProofreadResponseMessage =
	| { type: "CLEARDRAFT_PROOFREAD_OK"; result: ProofreadResult }
	| { type: "CLEARDRAFT_PROOFREAD_ERR"; message: string; code?: string };

export type ToContentMessage =
	| {
			type: "CLEARDRAFT_SHOW_RESULT";
			original: string;
			revised: string;
	  }
	| { type: "CLEARDRAFT_SHOW_ERROR"; message: string };

export type PopupProofreadRequest = {
	type: "CLEARDRAFT_PROOFREAD_POPUP";
	text: string;
};

export type PopupProofreadResponse =
	| { ok: true; original: string; revised: string }
	| { ok: false; message: string; code?: string };

export type VerifySettingsRequest = {
	type: "CLEARDRAFT_VERIFY_SETTINGS";
	settings: ExtensionSettings;
};

export type VerifySettingsResponse =
	| { ok: true }
	| { ok: false; message: string; code?: string };
