import {
	BEDROCK_NOVA_MODEL_OPTIONS,
	fillModelSelect,
	OPENAI_ECONOMY_MODEL_OPTIONS,
} from "../../src/settings/model-options";
import { providers, type ProviderId } from "../../src/settings/providers";
import {
	DEFAULT_BEDROCK_MODEL_ID,
	DEFAULT_OPENAI_MODEL,
	DEFAULT_REGION,
	defaultExtensionSettings,
} from "../../src/settings/schema";
import {
	loadExtensionSettings,
	saveExtensionSettings,
} from "../../src/settings/storage";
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

const status = document.querySelector<HTMLParagraphElement>("#status");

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

form?.querySelectorAll('input[name="activeProvider"]').forEach((el) => {
	el.addEventListener("change", syncPanels);
});

async function hydrate() {
	const s = await loadExtensionSettings();
	setProviderRadios(s.activeProvider);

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

void hydrate();

form?.addEventListener("submit", async (e) => {
	e.preventDefault();

	const next = defaultExtensionSettings();
	next.activeProvider = getSelectedProvider();

	next[providers.bedrock].apiKey = bedrockApiKey?.value.trim() ?? "";
	next[providers.bedrock].region = region?.value.trim() || DEFAULT_REGION;
	next[providers.bedrock].modelId =
		bedrockModelId?.value.trim() || DEFAULT_BEDROCK_MODEL_ID;

	next[providers.openai].apiKey = openaiApiKey?.value.trim() ?? "";
	next[providers.openai].model =
		openaiModel?.value.trim() || DEFAULT_OPENAI_MODEL;

	try {
		await saveExtensionSettings(next);
		if (status) {
			status.textContent = "Saved.";
			status.dataset.ok = "1";
		}
	} catch (err) {
		if (status) {
			status.textContent =
				err instanceof Error ? err.message : "Could not save settings.";
			status.dataset.ok = "0";
		}
	}
});
