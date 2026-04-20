import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import {
	ProofreadError,
	type ProofreadResult,
} from "../../core/providers/types";
import {
	buildProofreadSystemPrompt,
	buildProofreadUserMessage,
} from "../../prompts/proofread";
import type { EnglishVariant } from "../../settings/english-variant";
import { createBedrockClient } from "../bedrock.client";

export type BedrockProofreadConfig = {
	englishVariant: EnglishVariant;
	region: string;
	apiKey: string;
	modelId: string;
};

const LOG_PREFIX = "[ClearDraft Bedrock]";

function debugPreview(text: string, max = 120): string {
	if (text.length <= max) return text;
	return `${text.slice(0, max)}…`;
}

export async function proofreadWithBedrock(
	text: string,
	cfg: BedrockProofreadConfig,
): Promise<ProofreadResult> {
	const trimmed = text.trim();
	if (!trimmed) {
		return { text: "" };
	}

	if (!cfg.apiKey.trim()) {
		throw new ProofreadError(
			"Add your Bedrock API key in ClearDraft settings.",
			"MISSING_SETTINGS",
		);
	}

	const client = createBedrockClient({
		region: cfg.region,
		auth: { type: "apiKey", apiKey: cfg.apiKey },
	});

	const system = buildProofreadSystemPrompt(cfg.englishVariant);
	const userContent = buildProofreadUserMessage(trimmed);

	let response;
	try {
		const startedAt = performance.now();
		console.log(`${LOG_PREFIX} Converse request`, {
			region: cfg.region,
			modelId: cfg.modelId,
			inputChars: trimmed.length,
			inputPreview: debugPreview(trimmed),
		});

		try {
			response = await client.send(
				new ConverseCommand({
					modelId: cfg.modelId,
					system: [{ text: system }],
					messages: [
						{
							role: "user",
							content: [{ text: userContent }],
						},
					],
					inferenceConfig: {
						maxTokens: 4096,
						temperature: 0.1,
					},
				}),
			);
		} catch (e) {
			const elapsedMs = Math.round(performance.now() - startedAt);
			const msg = e instanceof Error ? e.message : String(e);
			console.warn(`${LOG_PREFIX} Converse error`, {
				elapsedMs,
				region: cfg.region,
				modelId: cfg.modelId,
				message: msg,
			});
			throw new ProofreadError(
				`Bedrock request failed: ${msg}`,
				"NETWORK",
				{ cause: e },
			);
		}

		const elapsedMs = Math.round(performance.now() - startedAt);
		const out = response.output?.message?.content ?? [];
		const piece = out.find(
			(c): c is { text: string } => "text" in c && !!c.text,
		);
		const revised = piece?.text?.trim();

		console.log(`${LOG_PREFIX} Converse response`, {
			elapsedMs,
			region: cfg.region,
			modelId: cfg.modelId,
			stopReason: response.stopReason,
			outputChars: revised?.length ?? 0,
			contentBlocks: out.length,
			revisedPreview: revised ? debugPreview(revised) : null,
		});

		if (!revised) {
			throw new ProofreadError(
				"No text returned from the model. Check model ID and account access.",
				"MODEL",
			);
		}

		return { text: revised };
	} finally {
		client.destroy();
	}
}
