import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "wxt";
import {
	EXTENSION_TOOLBAR_ICONS,
	FAB_LOGO_FILENAME,
} from "./src/content/constants/fab-assets";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	dev: {
		server: {
		  port: 5174,
		  origin: "http://localhost:5174",
		},
	  },
	vite: () => ({
		resolve: {
			alias: {
				"@": path.resolve(rootDir, "src"),
			},
		},
	}),
	manifest: {
		name: "ClearDraft - AI Writing Assistant",
		description: "Proofread selected text with Amazon Bedrock or OpenAI",
		permissions: ["storage", "contextMenus"],
		host_permissions: ["https://*/*"],
		icons: { ...EXTENSION_TOOLBAR_ICONS },
		action: {
			default_title: "ClearDraft",
			default_icon: { ...EXTENSION_TOOLBAR_ICONS },
		},
		web_accessible_resources: [
			{
				resources: [FAB_LOGO_FILENAME],
				matches: ["<all_urls>"],
			},
		],
	},
});
