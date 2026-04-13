import {
	BEDROCK_NOVA_MODEL_OPTIONS,
	fillModelSelect,
	OPENAI_ECONOMY_MODEL_OPTIONS,
} from "../../src/settings/model-options";
import { providers, type ProviderId } from "../../src/settings/providers";
import {
	isEnglishVariant,
	DEFAULT_ENGLISH_VARIANT,
} from "../../src/settings/english-variant";
import {
	type ExtensionSettings,
	DEFAULT_BEDROCK_MODEL_ID,
	DEFAULT_OPENAI_MODEL,
	DEFAULT_REGION,
	defaultExtensionSettings,
} from "../../src/settings/schema";
import type { VerifySettingsResponse } from "../../src/messaging/protocol";
import { loadExtensionSettings } from "../../src/settings/storage";
import "./options.css";

function bindProviderRadioValues() {
	const b = document.querySelector<HTMLInputElement>("#provider-radio-bedrock");
	const o = document.querySelector<HTMLInputElement>("#provider-radio-openai");
	if (b) b.value = providers.bedrock;
	if (o) o.value = providers.openai;
}

bindProviderRadioValues();

const form = document.querySelector<HTMLFormElement>("#settings-form");
const bedrockPanel = document.querySelector<HTMLElement>("#bedrock-fields");
const openaiPanel = document.querySelector<HTMLElement>("#openai-fields");

const bedrockApiKey = document.querySelector<HTMLInputElement>("#bedrock-api-key");
const region = document.querySelector<HTMLInputElement>("#region");
const bedrockModelId = document.querySelector<HTMLSelectElement>("#bedrock-model");

const openaiApiKey = document.querySelector<HTMLInputElement>("#openai-api-key");
const openaiModel = document.querySelector<HTMLSelectElement>("#openai-model");
const englishVariantSelect =
	document.querySelector<HTMLSelectElement>("#english-variant");

const status = document.querySelector<HTMLParagraphElement>("#status");
const submitBtn = form?.querySelector<HTMLButtonElement>('button[type="submit"]');

function getSelectedProvider(): ProviderId {
	const checked = form?.querySelector<HTMLInputElement>(
		'input[name="activeProvider"]:checked',
	);
	return checked?.value === providers.openai
		? providers.openai
		: providers.bedrock;
}

function setProviderRadios(provider: ProviderId) {
	const input = form?.querySelector<HTMLInputElement>(
		`input[name="activeProvider"][value="${provider}"]`,
	);
	if (input) input.checked = true;
}

function syncPanels() {
	const p = getSelectedProvider();
	if (bedrockPanel) bedrockPanel.hidden = p !== providers.bedrock;
	if (openaiPanel) openaiPanel.hidden = p !== providers.openai;
}

/** Clear save / verify feedback when switching provider tabs (stale errors are misleading). */
function clearStatusMessage() {
	if (!status) return;
	status.textContent = "";
	status.removeAttribute("data-ok");
}

form?.querySelectorAll('input[name="activeProvider"]').forEach((el) => {
	el.addEventListener("change", () => {
		clearStatusMessage();
		syncPanels();
	});
});

function applySettingsToForm(s: ExtensionSettings) {
	setProviderRadios(s.activeProvider);

	if (englishVariantSelect) {
		englishVariantSelect.value = isEnglishVariant(s.englishVariant)
			? s.englishVariant
			: DEFAULT_ENGLISH_VARIANT;
	}

	if (bedrockApiKey) bedrockApiKey.value = s[providers.bedrock].apiKey;
	if (region) region.value = s[providers.bedrock].region || DEFAULT_REGION;
	if (bedrockModelId) {
		fillModelSelect(
			bedrockModelId,
			BEDROCK_NOVA_MODEL_OPTIONS,
			s[providers.bedrock].modelId || DEFAULT_BEDROCK_MODEL_ID,
		);
	}

	if (openaiApiKey) openaiApiKey.value = s[providers.openai].apiKey;
	if (openaiModel) {
		fillModelSelect(
			openaiModel,
			OPENAI_ECONOMY_MODEL_OPTIONS,
			s[providers.openai].model || DEFAULT_OPENAI_MODEL,
		);
	}

	syncPanels();
}

async function hydrate() {
	const s = await loadExtensionSettings();
	applySettingsToForm(s);
}

void hydrate();

form?.addEventListener("submit", async (e) => {
	e.preventDefault();

	const next = defaultExtensionSettings();
	next.activeProvider = getSelectedProvider();

	const variantRaw = englishVariantSelect?.value ?? "";
	next.englishVariant = isEnglishVariant(variantRaw)
		? variantRaw
		: DEFAULT_ENGLISH_VARIANT;

	next[providers.bedrock].apiKey = bedrockApiKey?.value.trim() ?? "";
	next[providers.bedrock].region = region?.value.trim() || DEFAULT_REGION;
	next[providers.bedrock].modelId =
		bedrockModelId?.value.trim() || DEFAULT_BEDROCK_MODEL_ID;

	next[providers.openai].apiKey = openaiApiKey?.value.trim() ?? "";
	next[providers.openai].model =
		openaiModel?.value.trim() || DEFAULT_OPENAI_MODEL;

	if (submitBtn) submitBtn.disabled = true;
	if (status) {
		status.textContent = "Checking connection…";
		status.dataset.ok = "pending";
	}

	try {
		const response = (await chrome.runtime.sendMessage({
			type: "CLEARDRAFT_VERIFY_SETTINGS",
			settings: next,
		})) as VerifySettingsResponse | undefined;

		if (status) {
			if (!response) {
				status.textContent = "No response from extension.";
				status.dataset.ok = "0";
			} else if (response.ok) {
				status.textContent = "Saved. Connection OK.";
				status.dataset.ok = "1";
				const stored = await loadExtensionSettings();
				applySettingsToForm(stored);
			} else {
				status.textContent = response.message;
				status.dataset.ok = "0";
			}
		}
	} catch (err) {
		if (status) {
			status.textContent =
				err instanceof Error ? err.message : "Could not save settings.";
			status.dataset.ok = "0";
		}
	} finally {
		if (submitBtn) submitBtn.disabled = false;
	}
});
