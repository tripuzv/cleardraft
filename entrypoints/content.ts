import { ClearDraftContentApp } from "../src/content/ClearDraftContentApp";
import type { ToContentMessage } from "../src/messaging/protocol";
import { defineContentScript } from "wxt/utils/define-content-script";

export default defineContentScript({
	matches: ["http://*/*", "https://*/*"],
	/** Inject into iframes (same-origin and matching URL); pair with matchAboutBlank for srcDoc. */
	allFrames: true,
	/** Required for <iframe srcDoc> / about:srcdoc when the parent page matches `matches`. */
	matchAboutBlank: true,
	main() {
		const app = new ClearDraftContentApp();
		app.start();

		chrome.runtime.onMessage.addListener((raw: ToContentMessage) => {
			app.handleRuntimeMessage(raw);
		});
	},
});
