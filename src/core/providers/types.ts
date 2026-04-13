export type ProofreadResult = {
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
