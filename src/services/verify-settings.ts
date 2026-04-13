import { ProofreadError } from "../core/providers/types";
import { verifyBedrockConnection } from "../providers/bedrock/verify-connection";
import { verifyOpenAiConnection } from "../providers/openai/verify-connection";
import { providers } from "../settings/providers";
import type { ExtensionSettings } from "../settings/schema";

/**
 * Throws {@link ProofreadError} if the active provider cannot be reached with current credentials.
 */
export async function verifyExtensionSettings(
	settings: ExtensionSettings,
): Promise<void> {
	if (settings.activeProvider === providers.bedrock) {
		await verifyBedrockConnection({
			region: settings[providers.bedrock].region,
			apiKey: settings[providers.bedrock].apiKey,
			modelId: settings[providers.bedrock].modelId,
		});
		return;
	}

	if (settings.activeProvider === providers.openai) {
		await verifyOpenAiConnection({
			apiKey: settings[providers.openai].apiKey,
		});
		return;
	}

	throw new ProofreadError("Unsupported provider", "UNKNOWN");
}
