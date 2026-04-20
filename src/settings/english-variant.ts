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

export function isEnglishVariant(value: unknown): value is EnglishVariant {
	return englishVariantSchema.safeParse(value).success;
}
