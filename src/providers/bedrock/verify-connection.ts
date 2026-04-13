import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { ProofreadError } from "../../core/providers/types";
import { createBedrockClient } from "../bedrock.client";

export type BedrockVerifyConfig = {
	region: string;
	apiKey: string;
	modelId: string;
};

const PING_SYSTEM =
	"You must reply with exactly the single word ok and nothing else.";

/**
 * One minimal Converse call using the configured model (validates key, region, model access).
 */
export async function verifyBedrockConnection(
	cfg: BedrockVerifyConfig,
): Promise<void> {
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

	try {
		const response = await client.send(
			new ConverseCommand({
				modelId: cfg.modelId,
				system: [{ text: PING_SYSTEM }],
				messages: [
					{
						role: "user",
						content: [{ text: "." }],
					},
				],
				inferenceConfig: {
					maxTokens: 8,
					temperature: 0,
				},
			}),
		);

		const out = response.output?.message?.content ?? [];
		const piece = out.find(
			(c): c is { text: string } => "text" in c && !!c.text,
		);
		if (!piece?.text?.trim()) {
			throw new ProofreadError(
				"No reply from the model. Check model ID and account access.",
				"MODEL",
			);
		}
	} catch (e) {
		if (e instanceof ProofreadError) throw e;
		const msg = e instanceof Error ? e.message : String(e);
		throw new ProofreadError(`Bedrock request failed: ${msg}`, "NETWORK", {
			cause: e,
		});
	} finally {
		client.destroy();
	}
}
