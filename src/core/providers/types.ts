/** Result of a proofread pass (provider-agnostic for future backends). */
export type ProofreadResult = {
	/** Corrected / improved text. */
	text: string;
};

export type ProofreadErrorCode =
	| "MISSING_SETTINGS"
	| "NETWORK"
	| "MODEL"
	| "UNKNOWN";

export class ProofreadError extends Error {
	constructor(
		message: string,
		public readonly code: ProofreadErrorCode,
		options?: ErrorOptions,
	) {
		super(message, options);
		this.name = "ProofreadError";
	}
}
