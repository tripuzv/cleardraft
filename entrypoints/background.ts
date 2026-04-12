import { ProofreadError } from "../src/core/providers/types";
import type {
	PopupProofreadRequest,
	PopupProofreadResponse,
} from "../src/messaging/protocol";
import { runProofread } from "../src/services/proofread";
import { defineBackground } from "wxt/utils/define-background";

const MENU_ID = "cleardraft-proofread";

function formatProofreadError(e: unknown): { message: string; code?: string } {
	if (e instanceof ProofreadError) {
		return { message: e.message, code: e.code };
	}
	if (e instanceof Error) {
		return { message: e.message };
	}
	return { message: "Something went wrong." };
}

export default defineBackground(() => {
	chrome.runtime.onInstalled.addListener(() => {
		chrome.contextMenus.removeAll(() => {
			chrome.contextMenus.create({
				id: MENU_ID,
				title: 'Proofread with ClearDraft',
				contexts: ["selection"],
			});
		});
	});

	chrome.runtime.onMessage.addListener(
		(
			message: PopupProofreadRequest,
			_sender,
			sendResponse: (r: PopupProofreadResponse) => void,
		) => {
			if (message?.type !== "CLEARDRAFT_PROOFREAD_POPUP") return;

			const text = message.text.trim();
			if (!text) {
				sendResponse({ ok: false, message: "Enter some text to proofread." });
				return;
			}

			void runProofread(text)
				.then((result) => {
					sendResponse({
						ok: true,
						original: text,
						revised: result.text,
					});
				})
				.catch((e) => {
					const { message: msg, code } = formatProofreadError(e);
					sendResponse({
						ok: false,
						message: code ? `${msg} (${code})` : msg,
						code,
					});
				});

			return true;
		},
	);

	chrome.contextMenus.onClicked.addListener(async (info, tab) => {
		if (info.menuItemId !== MENU_ID || !tab?.id) return;

		const text = info.selectionText?.trim() ?? "";
		if (!text) return;

		const frameId = info.frameId ?? 0;

		try {
			const result = await runProofread(text);
			await chrome.tabs.sendMessage(
				tab.id,
				{
					type: "CLEARDRAFT_SHOW_RESULT",
					original: text,
					revised: result.text,
				},
				{ frameId },
			);
		} catch (e) {
			const { message, code } = formatProofreadError(e);
			await chrome.tabs
				.sendMessage(
					tab.id,
					{
						type: "CLEARDRAFT_SHOW_ERROR",
						message: code ? `${message} (${code})` : message,
					},
					{ frameId },
				)
				.catch(() => {
					// Tab may not allow content script (e.g. chrome://)
				});
		}
	});
});
