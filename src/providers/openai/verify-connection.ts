import { ProofreadError } from "../../core/providers/types";

const DEFAULT_BASE = "https://api.openai.com/v1";

export type OpenAiVerifyConfig = {
	apiKey: string;
	baseUrl?: string;
};

/**
 * Lightweight auth check: list models (does not run chat / incur completion cost).
 */
export async function verifyOpenAiConnection(
	cfg: OpenAiVerifyConfig,
): Promise<void> {
	if (!cfg.apiKey.trim()) {
		throw new ProofreadError(
			"Add your OpenAI API key in ClearDraft settings.",
			"MISSING_SETTINGS",
		);
	}

	const base = (cfg.baseUrl ?? DEFAULT_BASE).replace(/\/$/, "");
	const url = `${base}/models?limit=1`;

	let res: Response;
	try {
		res = await fetch(url, {
			method: "GET",
			headers: { Authorization: `Bearer ${cfg.apiKey}` },
		});
	} catch (e) {
		const msg = e instanceof Error ? e.message : String(e);
		throw new ProofreadError(`OpenAI request failed: ${msg}`, "NETWORK", {
			cause: e,
		});
	}

	let body: { error?: { message?: string } };
	try {
		body = (await res.json()) as { error?: { message?: string } };
	} catch {
		throw new ProofreadError(
			"OpenAI returned a non-JSON response.",
			"NETWORK",
		);
	}

	if (!res.ok) {
		const errMsg =
			body.error?.message ?? res.statusText ?? `HTTP ${res.status}`;
		throw new ProofreadError(`OpenAI: ${errMsg}`, "NETWORK");
	}
}
