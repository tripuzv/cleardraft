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

export const MIN_FIELD_WIDTH_PX = 100;
export const MIN_FIELD_HEIGHT_PX = 30;
/** Hard minimum; MVP also prefers drafts in the ~15–20+ character range. */
export const MIN_TEXT_LENGTH = 10;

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
