import { ProofreadError } from "../core/providers/types";
import { proofreadWithBedrock } from "../providers/bedrock/proofread";
import { loadExtensionSettings } from "../settings/storage";

/**
 * Dispatches to the configured AI provider (Bedrock only for now).
 */
export async function runProofread(text: string) {
	const settings = await loadExtensionSettings();

	if (settings.activeProvider === "bedrock") {
		return proofreadWithBedrock(text, {
			region: settings.bedrock.region,
			apiKey: settings.bedrock.apiKey,
			modelId: settings.bedrock.modelId,
		});
	}

	throw new ProofreadError("Unsupported provider", "UNKNOWN");
}
