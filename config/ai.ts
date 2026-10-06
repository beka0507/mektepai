export const aiProviders = ["demo", "openai_compatible", "other"] as const;
export type AIProviderKind = (typeof aiProviders)[number];

export type AIConfig = {
  provider: AIProviderKind;
  apiKey: string | null;
  baseUrl: string | null;
  model: string | null;
};

function normalizeProvider(value: string | undefined): AIProviderKind {
  const normalized = (value ?? "").trim().toLowerCase();
  if (normalized === "mock" || normalized === "demo" || normalized === "") return "demo";
  if (normalized === "openai_compatible" || normalized === "openai") return "openai_compatible";
  return "other";
}

/** Central AI provider config. Never expose apiKey/baseUrl to the client — server-only module. */
export function getAIConfig(): AIConfig {
  const apiKey = process.env.AI_API_KEY?.trim() || null;
  const provider = normalizeProvider(process.env.AI_PROVIDER);
  // Without credentials we can never call a real provider — always fall back to the demo provider.
  const effectiveProvider: AIProviderKind = apiKey ? provider : "demo";
  return {
    provider: effectiveProvider,
    apiKey,
    baseUrl: process.env.AI_BASE_URL?.trim() || null,
    model: process.env.AI_MODEL?.trim() || null,
  };
}
