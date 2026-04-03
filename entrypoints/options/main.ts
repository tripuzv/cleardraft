import {
	DEFAULT_MODEL_ID,
	DEFAULT_REGION,
	defaultExtensionSettings,
} from "../../src/settings/schema";
import {
	loadExtensionSettings,
	saveExtensionSettings,
} from "../../src/settings/storage";
import "./options.css";

const form = document.querySelector<HTMLFormElement>("#settings-form");
const apiKey = document.querySelector<HTMLInputElement>("#api-key");
const region = document.querySelector<HTMLInputElement>("#region");
const modelId = document.querySelector<HTMLInputElement>("#model");
const status = document.querySelector<HTMLParagraphElement>("#status");

async function hydrate() {
	const s = await loadExtensionSettings();
	apiKey!.value = s.bedrock.apiKey;
	region!.value = s.bedrock.region || DEFAULT_REGION;
	modelId!.value = s.bedrock.modelId || DEFAULT_MODEL_ID;
}

void hydrate();

form?.addEventListener("submit", async (e) => {
	e.preventDefault();
	if (!apiKey || !region || !modelId) return;

	const next = defaultExtensionSettings();
	next.bedrock.apiKey = apiKey.value.trim();
	next.bedrock.region = region.value.trim() || DEFAULT_REGION;
	next.bedrock.modelId = modelId.value.trim() || DEFAULT_MODEL_ID;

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
