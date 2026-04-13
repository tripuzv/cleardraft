import {
	ProofreadError,
	type ProofreadResult,
} from "../../core/providers/types";
import {
	buildProofreadSystemPrompt,
	buildProofreadUserMessage,
	type EnglishVariant,
} from "../../settings/english-variant";

export type OpenAiProofreadConfig = {
	englishVariant: EnglishVariant;
	apiKey: string;
	model: string;
	/** Override for Azure OpenAI or proxies; default OpenAI API. */
	baseUrl?: string;
};

const LOG_PREFIX = "[ClearDraft OpenAI]";

const DEFAULT_BASE = "https://api.openai.com/v1";

function debugPreview(text: string, max = 120): string {
	if (text.length <= max) return text;
	return `${text.slice(0, max)}…`;
}

type ChatCompletionJson = {
	choices?: Array<{ message?: { content?: string | null } }>;
	error?: { message?: string };
};

/**
 * Proofreading via OpenAI Chat Completions (Bearer API key).
 */
export async function proofreadWithOpenAi(
	text: string,
	cfg: OpenAiProofreadConfig,
): Promise<ProofreadResult> {
	const trimmed = text.trim();
	if (!trimmed) {
		return { text: "" };
	}

	if (!cfg.apiKey.trim()) {
		throw new ProofreadError(
			"Add your OpenAI API key in ClearDraft settings.",
			"MISSING_SETTINGS",
		);
	}

	const base = (cfg.baseUrl ?? DEFAULT_BASE).replace(/\/$/, "");
	const url = `${base}/chat/completions`;
	const system = buildProofreadSystemPrompt(cfg.englishVariant);
	const userContent = buildProofreadUserMessage(trimmed);

	const startedAt = performance.now();
	console.log(`${LOG_PREFIX} chat/completions request`, {
		model: cfg.model,
		baseUrl: base,
		inputChars: trimmed.length,
		inputPreview: debugPreview(trimmed),
	});

	let res: Response;
	try {
		res = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${cfg.apiKey}`,
			},
			body: JSON.stringify({
				model: cfg.model,
				messages: [
					{ role: "system", content: system },
					{ role: "user", content: userContent },
				],
				max_tokens: 4096,
				temperature: 0.1,
			}),
		});
	} catch (e) {
		const elapsedMs = Math.round(performance.now() - startedAt);
		const msg = e instanceof Error ? e.message : String(e);
		console.warn(`${LOG_PREFIX} fetch error`, { elapsedMs, message: msg });
		throw new ProofreadError(`OpenAI request failed: ${msg}`, "NETWORK", {
			cause: e,
		});
	}

	const elapsedMs = Math.round(performance.now() - startedAt);
	let body: ChatCompletionJson;
	try {
		body = (await res.json()) as ChatCompletionJson;
	} catch {
		console.warn(`${LOG_PREFIX} invalid JSON`, { elapsedMs, status: res.status });
		throw new ProofreadError(
			"OpenAI returned a non-JSON response.",
			"NETWORK",
		);
	}

	if (!res.ok) {
		const errMsg = body.error?.message ?? res.statusText ?? `HTTP ${res.status}`;
		console.warn(`${LOG_PREFIX} API error`, {
			elapsedMs,
			status: res.status,
			message: errMsg,
		});
		throw new ProofreadError(`OpenAI: ${errMsg}`, "NETWORK");
	}

	const revised = body.choices?.[0]?.message?.content?.trim();

	console.log(`${LOG_PREFIX} chat/completions response`, {
		elapsedMs,
		model: cfg.model,
		outputChars: revised?.length ?? 0,
		choices: body.choices?.length ?? 0,
		revisedPreview: revised ? debugPreview(revised) : null,
	});

	if (!revised) {
		throw new ProofreadError(
			"No text returned from the model. Check model name and API access.",
			"MODEL",
		);
	}

	return { text: revised };
}
