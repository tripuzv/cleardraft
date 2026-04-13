import { ProofreadError } from "../src/core/providers/types";
import type {
	PopupProofreadRequest,
	PopupProofreadResponse,
	VerifySettingsRequest,
	VerifySettingsResponse,
} from "../src/messaging/protocol";
import { extensionSettingsSchema } from "../src/settings/schema";
import {
	loadExtensionSettings,
	mergePersistedWithVerifiedActiveProvider,
	saveExtensionSettings,
} from "../src/settings/storage";
import { runProofread } from "../src/services/proofread";
import { verifyExtensionSettings } from "../src/services/verify-settings";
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
			message: PopupProofreadRequest | VerifySettingsRequest,
			_sender,
			sendResponse: (r: PopupProofreadResponse | VerifySettingsResponse) => void,
		) => {
			if (message?.type === "CLEARDRAFT_VERIFY_SETTINGS") {
				const parsed = extensionSettingsSchema.safeParse(message.settings);
				if (!parsed.success) {
					sendResponse({ ok: false, message: "Invalid settings." });
					return true;
				}

				void loadExtensionSettings()
					.then(async (previous) => {
						await verifyExtensionSettings(parsed.data);
						const merged = mergePersistedWithVerifiedActiveProvider(
							previous,
							parsed.data,
						);
						await saveExtensionSettings(merged);
						sendResponse({ ok: true });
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
			}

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
