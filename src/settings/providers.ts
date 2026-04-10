export const providers = {
	bedrock: "bedrock",
	openai: "openai",
} as const;

export type ProviderId = (typeof providers)[keyof typeof providers];

/** Tuple for `z.enum()`. */
export const PROVIDER_IDS = [providers.bedrock, providers.openai] as [
	ProviderId,
	ProviderId,
];

export function isProviderId(value: unknown): value is ProviderId {
	return value === providers.bedrock || value === providers.openai;
}
