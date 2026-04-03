import {
	defaultExtensionSettings,
	extensionSettingsSchema,
	type ExtensionSettings,
} from "./schema";

const STORAGE_KEY = "cleardraft:settings:v1";

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}

export async function loadExtensionSettings(): Promise<ExtensionSettings> {
	const raw = await chrome.storage.local.get(STORAGE_KEY);
	const blob = raw[STORAGE_KEY];
	if (!isRecord(blob)) return defaultExtensionSettings();

	const parsed = extensionSettingsSchema.safeParse(blob);
	if (!parsed.success) return defaultExtensionSettings();
	return parsed.data;
}

export async function saveExtensionSettings(
	settings: ExtensionSettings,
): Promise<void> {
	const parsed = extensionSettingsSchema.parse(settings);
	await chrome.storage.local.set({ [STORAGE_KEY]: parsed });
}
