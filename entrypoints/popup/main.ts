import type { PopupProofreadResponse } from "../../src/messaging/protocol";
import "./popup.css";

const draftInput = document.querySelector<HTMLTextAreaElement>("#draft-input");
const proofreadBtn = document.querySelector<HTMLButtonElement>("#proofread-btn");
const statusEl = document.querySelector<HTMLParagraphElement>("#popup-status");
const resultBlock = document.querySelector<HTMLDivElement>("#result-block");
const draftOutput = document.querySelector<HTMLTextAreaElement>("#draft-output");
const copyRevised = document.querySelector<HTMLButtonElement>("#copy-revised");
const openSettings = document.querySelector<HTMLButtonElement>("#open-settings");

function setStatus(text: string, kind: "idle" | "loading" | "error" | "ok") {
	if (!statusEl) return;
	statusEl.textContent = text;
	statusEl.dataset.kind = kind;
}

openSettings?.addEventListener("click", () => {
	chrome.runtime.openOptionsPage();
});

proofreadBtn?.addEventListener("click", async () => {
	const text = draftInput?.value?.trim() ?? "";
	resultBlock?.setAttribute("hidden", "");
	if (draftOutput) draftOutput.value = "";

	if (!text) {
		setStatus("Enter some text first.", "error");
		return;
	}

	proofreadBtn.disabled = true;
	setStatus("Proofreading…", "loading");

	try {
		const response = (await chrome.runtime.sendMessage({
			type: "CLEARDRAFT_PROOFREAD_POPUP",
			text,
		})) as PopupProofreadResponse | undefined;

		if (!response) {
			setStatus("No response from extension.", "error");
			return;
		}

		if (response.ok) {
			setStatus("Done.", "ok");
			if (draftOutput) draftOutput.value = response.revised;
			resultBlock?.removeAttribute("hidden");
		} else {
			setStatus(response.message, "error");
		}
	} catch {
		setStatus("Could not run proofread.", "error");
	} finally {
		proofreadBtn.disabled = false;
	}
});

copyRevised?.addEventListener("click", async () => {
	const t = draftOutput?.value ?? "";
	if (!t) return;
	try {
		await navigator.clipboard.writeText(t);
		setStatus("Copied.", "ok");
	} catch {
		setStatus("Copy failed.", "error");
	}
});
