import type { BedrockRuntimeClientConfig } from "@aws-sdk/client-bedrock-runtime";

/** SigV4 IAM; set `sessionToken` for STS / assumed-role / SSO credentials. */
export type BedrockIamAuth = {
	type: "iam";
	accessKeyId: string;
	secretAccessKey: string;
	sessionToken?: string;
};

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
