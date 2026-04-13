import { isEnglishVariant } from "./english-variant";
import {
	defaultExtensionSettings,
	extensionSettingsSchema,
	type ExtensionSettings,
} from "./schema";
import { isProviderId, providers } from "./providers";

const STORAGE_KEY = "cleardraft:settings:v1";

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}

function mergeWithDefaults(
	raw: Record<string, unknown>,
): ExtensionSettings {
	const defaults = defaultExtensionSettings();
	const active = isProviderId(raw.activeProvider)
		? raw.activeProvider
		: defaults.activeProvider;

	const bedrockIn = (
		isRecord(raw[providers.bedrock]) ? raw[providers.bedrock] : {}
	) as Record<string, unknown>;
	const openaiIn = (
		isRecord(raw[providers.openai]) ? raw[providers.openai] : {}
	) as Record<string, unknown>;

	const englishVariant = isEnglishVariant(raw.englishVariant)
		? raw.englishVariant
		: defaults.englishVariant;

	const candidate: ExtensionSettings = {
		englishVariant,
		activeProvider: active,
		[providers.bedrock]: {
			apiKey:
				typeof bedrockIn.apiKey === "string"
					? bedrockIn.apiKey
					: defaults[providers.bedrock].apiKey,
			region:
				typeof bedrockIn.region === "string" && bedrockIn.region.length > 0
					? bedrockIn.region
					: defaults[providers.bedrock].region,
			modelId:
				typeof bedrockIn.modelId === "string" && bedrockIn.modelId.length > 0
					? bedrockIn.modelId
					: defaults[providers.bedrock].modelId,
		},
		[providers.openai]: {
			apiKey:
				typeof openaiIn.apiKey === "string"
					? openaiIn.apiKey
					: defaults[providers.openai].apiKey,
			model:
				typeof openaiIn.model === "string" && openaiIn.model.length > 0
					? openaiIn.model
					: defaults[providers.openai].model,
		},
	};

	return extensionSettingsSchema.parse(candidate);
}

/**
 * After a successful connection test, persist only the **active** provider’s
 * fields from the form. The inactive provider keeps whatever was already stored
 * so bad drafts in hidden fields are never written.
 */
export function mergePersistedWithVerifiedActiveProvider(
	previous: ExtensionSettings,
	verifiedForm: ExtensionSettings,
): ExtensionSettings {
	const active = verifiedForm.activeProvider;
	const merged: ExtensionSettings = {
		englishVariant: verifiedForm.englishVariant,
		activeProvider: active,
		[providers.bedrock]:
			active === providers.bedrock
				? verifiedForm[providers.bedrock]
				: previous[providers.bedrock],
		[providers.openai]:
			active === providers.openai
				? verifiedForm[providers.openai]
				: previous[providers.openai],
	};
	return extensionSettingsSchema.parse(merged);
}

export async function loadExtensionSettings(): Promise<ExtensionSettings> {
	const raw = await chrome.storage.local.get(STORAGE_KEY);
	const blob = raw[STORAGE_KEY];
	if (!isRecord(blob)) return defaultExtensionSettings();

	try {
		return mergeWithDefaults(blob);
	} catch {
		return defaultExtensionSettings();
	}
}

export async function saveExtensionSettings(
	settings: ExtensionSettings,
): Promise<void> {
	const parsed = extensionSettingsSchema.parse(settings);
	await chrome.storage.local.set({ [STORAGE_KEY]: parsed });
}
