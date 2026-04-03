import { BedrockRuntimeClient } from "@aws-sdk/client-bedrock-runtime";
import type { CreateBedrockClientOptions } from "./types/bedrock.types";

export function createBedrockClient(
  options: CreateBedrockClientOptions,
): BedrockRuntimeClient {
  const { region, auth, ...rest } = options;

  if (auth.type === "apiKey") {
    return new BedrockRuntimeClient({
      region,
      token: { token: auth.apiKey },
      authSchemePreference: ["httpBearerAuth"],
      ...rest,
    });
  }

  return new BedrockRuntimeClient({
    region,
    credentials: {
      accessKeyId: auth.accessKeyId,
      secretAccessKey: auth.secretAccessKey,
      ...(auth.sessionToken != null ? { sessionToken: auth.sessionToken } : {}),
    },
    authSchemePreference: ["sigv4"],
    ...rest,
  });
}
