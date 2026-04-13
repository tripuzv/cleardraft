import { buildProofreadDiffHtml } from "./buildProofreadDiffHtml";

const NO_CHANGE_MESSAGES: readonly string[] = [
	"You're amazing — this already reads great. We didn't change a thing.",
	"Nothing to fix here. Your text is in solid shape — keep going!",
	"All clear! The wording looks good as-is. Nice work.",
	"No edits needed. You nailed the tone and clarity.",
];

function isNoProofreadChange(original: string, revised: string): boolean {
	return original.trim() === revised.trim();
}

function pickNoChangeMessage(seed: string): string {
	const i =
		(seed.length + seed.charCodeAt(0) + seed.charCodeAt(seed.length - 1)) %
		NO_CHANGE_MESSAGES.length;
	return NO_CHANGE_MESSAGES[i]!;
}

export class OverlayHtmlBuilder {
	static escapeHtml(s: string): string {
		return s
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	static buildResultHtml(
		original: string,
		revised: string,
		showApply: boolean,
	): string {
		const noChange = isNoProofreadChange(original, revised);
		const diffHtml = noChange ? "" : buildProofreadDiffHtml(original, revised);
		const applyBtn =
			showApply && !noChange
				? `<button type="button" class="btn btn-accept" data-apply>Accept</button>`
				: "";
		const title = noChange ? "Looking good!" : "Review suggestion";
		const category = noChange
			? "Proofreading · No changes needed"
			: "Proofreading · Suggested changes";
		const body = noChange
			? `<div class="cd-no-changes">
              <p class="cd-no-changes-lead">${OverlayHtmlBuilder.escapeHtml(pickNoChangeMessage(original))}</p>
              <p class="cd-no-changes-hint">Your original text is unchanged — close when you're ready.</p>
            </div>`
			: `<div class="cd-diff-scroll">
                <div class="cd-diff">${diffHtml}</div>
              </div>`;
		const copyRevisedLabel = "Copy revised";
		const copyButtonMarkup = noChange
			? ""
			: `<button type="button" class="btn btn-secondary" data-copy-btn data-copy-label="${copyRevisedLabel}">${copyRevisedLabel}</button>`;
		return `
          <div class="cd-root">
            <div class="cd-popover" role="dialog" aria-modal="true" aria-labelledby="cd-popover-title">
              <div class="cd-popover-head">
                <div class="cd-popover-titles">
                  <p class="cd-eyebrow">ClearDraft</p>
                  <h2 class="cd-title" id="cd-popover-title">${title}</h2>
                </div>
                <button type="button" class="cd-x" data-close aria-label="Close">×</button>
              </div>
              <div class="cd-category">${category}</div>
              ${body}
              <div class="cd-actions">
                <button type="button" class="btn btn-dismiss" data-close>Dismiss</button>
                ${copyButtonMarkup}
                ${applyBtn}
              </div>
            </div>
          </div>`;
	}

	static buildErrorHtml(message: string): string {
		return `
          <div class="cd-root">
            <div class="cd-popover" role="dialog" aria-modal="true" aria-labelledby="cd-err-title">
              <div class="cd-popover-head">
                <div class="cd-popover-titles">
                  <p class="cd-eyebrow">ClearDraft</p>
                  <h2 class="cd-title" id="cd-err-title">Could not proofread</h2>
                </div>
                <button type="button" class="cd-x" data-close aria-label="Close">×</button>
              </div>
              <div class="cd-msg-wrap">
                <div class="cd-msg-box">
                  <p class="cd-msg">${OverlayHtmlBuilder.escapeHtml(message)}</p>
                </div>
              </div>
              <div class="cd-actions">
                <button type="button" class="btn btn-primary" data-close>OK</button>
              </div>
            </div>
          </div>`;
	}
}
