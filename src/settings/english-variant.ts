import { z } from "zod";

export const ENGLISH_VARIANT_IDS = ["us", "uk", "au"] as const;

export type EnglishVariant = (typeof ENGLISH_VARIANT_IDS)[number];

export const englishVariantSchema = z.enum(ENGLISH_VARIANT_IDS);

export const DEFAULT_ENGLISH_VARIANT: EnglishVariant = "us";

export const ENGLISH_VARIANT_LABELS: Record<EnglishVariant, string> = {
	us: "American English (US)",
	uk: "British English (UK)",
	au: "Australian English (AU)",
};

const LOCALE_INSTRUCTION: Record<EnglishVariant, string> = {
	us: "Use American English: US spelling, vocabulary, and punctuation (e.g. color, center, analyze).",
	uk: "Use British English: UK spelling, vocabulary, and punctuation (e.g. colour, centre, analyse).",
	au: "Use Australian English: spelling and punctuation typical for Australia (often British-aligned, with Australian vocabulary and usage where relevant).",
};

/** System prompt fragment shared by all AI providers. */
export function buildProofreadSystemPrompt(
	englishVariant: EnglishVariant,
): string {
	return `You are a proofreading assistant. ${LOCALE_INSTRUCTION[englishVariant]} Fix grammar, spelling, punctuation, and clarity to match this English variant. Prefer minimal edits: change only what is necessary and keep unchanged sentences and phrasing where they are already correct, so differences from the original are easy to see. Preserve meaning and tone. Respond with ONLY the revised full text—no quotes, no preamble, no explanation, no labels.`;
}

export function isEnglishVariant(value: unknown): value is EnglishVariant {
	return englishVariantSchema.safeParse(value).success;
}
