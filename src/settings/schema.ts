import { z } from "zod";

/** Persisted in `chrome.storage.local`. */
export const extensionSettingsSchema = z.object({
  activeProvider: z.literal("bedrock"),
  bedrock: z.object({
    apiKey: z.string(),
    region: z.string().min(1),
    modelId: z.string().min(1),
  }),
});

export type ExtensionSettings = z.infer<typeof extensionSettingsSchema>;

export const DEFAULT_MODEL_ID = "amazon.nova-lite-v1:0";

export const DEFAULT_REGION = "us-east-1";

export function defaultExtensionSettings(): ExtensionSettings {
  return {
    activeProvider: "bedrock",
    bedrock: {
      apiKey: "",
      region: DEFAULT_REGION,
      modelId: DEFAULT_MODEL_ID,
    },
  };
}
