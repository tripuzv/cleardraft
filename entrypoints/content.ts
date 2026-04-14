import { ClearDraftContentApp } from "../src/content/ClearDraftContentApp";
import type { ToContentMessage } from "../src/messaging/protocol";
import { defineContentScript } from "wxt/utils/define-content-script";

export default defineContentScript({
	matches: ["http://*/*", "https://*/*"],
	allFrames: true,
	matchAboutBlank: true,
	main() {
		const app = new ClearDraftContentApp();
		app.start();

		chrome.runtime.onMessage.addListener((raw: ToContentMessage) => {
			app.handleRuntimeMessage(raw);
		});
	},
});
