import DiffMatchPatch from "diff-match-patch";

const DIFF_DELETE = -1;
const DIFF_INSERT = 1;

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

export function buildProofreadDiffHtml(original: string, revised: string): string {
	let diffs: Array<[number, string]> | null = null;
	try {
		const dmp = new DiffMatchPatch();
		diffs = dmp.diff_main(original, revised);
		dmp.diff_cleanupSemantic(diffs);
	} catch {
		// Fallback: still show the revised text as "no changes" style.
		return `<span class="diff-eq">${escapeHtml(revised)}</span>`;
	}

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
