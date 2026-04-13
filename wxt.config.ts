import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "wxt";
import { FAB_LOGO_FILENAME } from "./src/content/constants/fab-assets";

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
		name: "ClearDraft",
		description: "Proofread selected text with Amazon Bedrock",
		permissions: ["storage", "contextMenus"],
		host_permissions: ["https://*/*"],
		action: {
			default_title: "ClearDraft",
		},
		web_accessible_resources: [
			{
				resources: [FAB_LOGO_FILENAME],
				matches: ["<all_urls>"],
			},
		],
	},
});
