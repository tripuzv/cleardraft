import DiffMatchPatch from "diff-match-patch";

/** diff-match-patch op codes */
const DIFF_DELETE = -1;
const DIFF_INSERT = 1;

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

/**
 * Inline diff HTML: deleted spans (strikethrough) + inserted spans (bold), Grammarly-style.
 */
export function buildProofreadDiffHtml(original: string, revised: string): string {
	const dmp = new DiffMatchPatch();
	const diffs = dmp.diff_main(original, revised);
	dmp.diff_cleanupSemantic(diffs);

	let html = "";
	for (const [op, text] of diffs) {
		const esc = escapeHtml(text);
		if (op === DIFF_DELETE) {
			html += `<del class="diff-del">${esc}</del>`;
		} else if (op === DIFF_INSERT) {
			html += `<ins class="diff-ins">${esc}</ins>`;
		} else {
			html += `<span class="diff-eq">${esc}</span>`;
		}
	}
	return html;
}
