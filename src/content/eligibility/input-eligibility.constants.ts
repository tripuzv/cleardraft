export const UNSUPPORTED_HOSTNAMES: ReadonlySet<string> = new Set<string>([]);

export const METADATA_BLOCKLIST = [
	"to",
	"cc",
	"bcc",
	"recipient",
	"address",
	"email",
	"search",
	"query",
	"filter",
	"tag",
	"label",
	"chip",
	"token",
	"username",
	"login",
	"slug",
	"id",
	"code",
	"coupon",
	"promo",
] as const;

/**
 * Inside a `<form>`, only `<textarea>` is considered for the FAB.
 * If `maxlength` is set on that textarea and is **below** this value, the field is skipped
 * (short fields like notes under 100 chars are not treated as long-form drafting).
 */
export const MIN_FORM_TEXTAREA_MAXLENGTH = 100;

export const MIN_FIELD_WIDTH_PX = 100;
export const MIN_FIELD_HEIGHT_PX = 30;
/** Minimum trimmed length before proofread runs. */
export const MIN_TEXT_LENGTH = 10;
/** Min word count (split on whitespace) if there is no sentence punctuation. */
export const MIN_PROOFREAD_WORDS_WITHOUT_PUNCT = 3;

export const UNSUPPORTED_INPUT_TYPES = new Set([
	"password",
	"email",
	"number",
	"hidden",
	"checkbox",
	"radio",
	"file",
	"search",
]);

export const SEARCH_METADATA_TERMS = [
	"search",
	"query",
	"lookup",
	"find",
	"filter",
] as const;
