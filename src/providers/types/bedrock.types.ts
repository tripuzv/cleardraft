import type { BedrockRuntimeClientConfig } from "@aws-sdk/client-bedrock-runtime";

/**
 * IAM access key (SigV4). Use without `sessionToken` for long-lived access keys;
 * include `sessionToken` for short-lived credentials (STS, assumed roles, SSO, etc.).
 */
export type BedrockIamAuth = {
	type: "iam";
	accessKeyId: string;
	secretAccessKey: string;
	sessionToken?: string;
};

/**
 * Bedrock console API key (`Authorization: Bearer`). Lifetime is defined when the key is created.
 */
export type BedrockApiKeyAuth = {
	type: "apiKey";
	apiKey: string;
};

export type BedrockAuth = BedrockIamAuth | BedrockApiKeyAuth;

export type CreateBedrockClientOptions = {
	region: string;
	auth: BedrockAuth;
} & Omit<
	BedrockRuntimeClientConfig,
	"region" | "credentials" | "token" | "authSchemePreference"
>;
