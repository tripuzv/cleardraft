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
		const applyBtn = showApply
			? `<button type="button" class="btn btn--primary" data-apply>Apply to field</button>`
			: "";
		return `
          <div class="backdrop">
            <div class="card" role="dialog" aria-modal="true" aria-labelledby="cd-overlay-title">
              <header class="card-head">
                <p class="eyebrow">ClearDraft</p>
                <h2 id="cd-overlay-title">Review changes</h2>
              </header>
              <div class="label">Original</div>
              <div class="mono">${OverlayHtmlBuilder.escapeHtml(original)}</div>
              <div class="label">Revised</div>
              <div class="mono mono--revised" data-copy>${OverlayHtmlBuilder.escapeHtml(revised)}</div>
              <div class="actions">
                <button type="button" class="btn btn--secondary" data-close>Close</button>
                <button type="button" class="btn btn--secondary" data-copy-btn>Copy revised</button>
                ${applyBtn}
              </div>
            </div>
          </div>`;
	}

	static buildErrorHtml(message: string): string {
		return `
          <div class="backdrop">
            <div class="card" role="dialog" aria-modal="true" aria-labelledby="cd-overlay-err-title">
              <header class="card-head">
                <p class="eyebrow">ClearDraft</p>
                <h2 id="cd-overlay-err-title">Could not proofread</h2>
              </header>
              <p class="message message--error">${OverlayHtmlBuilder.escapeHtml(message)}</p>
              <div class="actions">
                <button type="button" class="btn btn--primary" data-close>OK</button>
              </div>
            </div>
          </div>`;
	}
}
