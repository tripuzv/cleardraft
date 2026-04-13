import { z } from "zod";
import { DEFAULT_ENGLISH_VARIANT, englishVariantSchema } from "./english-variant";
import { providers, PROVIDER_IDS, type ProviderId } from "./providers";

const bedrockSettingsSchema = z.object({
	apiKey: z.string(),
	region: z.string().min(1),
	modelId: z.string().min(1),
});

const openaiSettingsSchema = z.object({
	apiKey: z.string(),
	model: z.string().min(1),
});

/** Persisted in `chrome.storage.local`. */
export const extensionSettingsSchema = z.object({
	/** Spelling and usage conventions for proofreading (all providers). */
	englishVariant: englishVariantSchema,
	activeProvider: z.enum(PROVIDER_IDS),
	[providers.bedrock]: bedrockSettingsSchema,
	[providers.openai]: openaiSettingsSchema,
});

export type ExtensionSettings = z.infer<typeof extensionSettingsSchema>;

export type { EnglishVariant } from "./english-variant";

/** @deprecated Use `ProviderId` from `./providers` */
export type AiProviderId = ProviderId;

export const DEFAULT_BEDROCK_MODEL_ID = "amazon.nova-lite-v1:0";

export const DEFAULT_REGION = "us-east-1";

export const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

export function defaultExtensionSettings(): ExtensionSettings {
	return {
		englishVariant: DEFAULT_ENGLISH_VARIANT,
		activeProvider: providers.bedrock,
		[providers.bedrock]: {
			apiKey: "",
			region: DEFAULT_REGION,
			modelId: DEFAULT_BEDROCK_MODEL_ID,
		},
		[providers.openai]: {
			apiKey: "",
			model: DEFAULT_OPENAI_MODEL,
		},
	};
}
