import { ProofreadError } from "../core/providers/types";
import { proofreadWithBedrock } from "../providers/bedrock/proofread";
import { proofreadWithOpenAi } from "../providers/openai/proofread";
import { providers } from "../settings/providers";
import { loadExtensionSettings } from "../settings/storage";

export async function runProofread(text: string) {
	const settings = await loadExtensionSettings();

	if (settings.activeProvider === providers.bedrock) {
		return proofreadWithBedrock(text, {
			englishVariant: settings.englishVariant,
			region: settings[providers.bedrock].region,
			apiKey: settings[providers.bedrock].apiKey,
			modelId: settings[providers.bedrock].modelId,
		});
	}

	if (settings.activeProvider === providers.openai) {
		return proofreadWithOpenAi(text, {
			englishVariant: settings.englishVariant,
			apiKey: settings[providers.openai].apiKey,
			model: settings[providers.openai].model,
		});
	}

	throw new ProofreadError("Unsupported provider", "UNKNOWN");
}
