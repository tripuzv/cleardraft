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
			? `<button type="button" data-apply>Apply to field</button>`
			: "";
		return `
          <div class="backdrop">
            <div class="card">
              <h2>ClearDraft</h2>
              <div class="label">Original</div>
              <div class="mono">${OverlayHtmlBuilder.escapeHtml(original)}</div>
              <div class="label">Revised</div>
              <div class="mono" data-copy>${OverlayHtmlBuilder.escapeHtml(revised)}</div>
              <div class="actions">
                <button type="button" class="secondary" data-close>Close</button>
                ${applyBtn}
                <button type="button" data-copy-btn>Copy revised</button>
              </div>
            </div>
          </div>`;
	}

	static buildErrorHtml(message: string): string {
		return `
          <div class="backdrop">
            <div class="card">
              <h2>ClearDraft</h2>
              <p class="mono err">${OverlayHtmlBuilder.escapeHtml(message)}</p>
              <div class="actions">
                <button type="button" data-close>Close</button>
              </div>
            </div>
          </div>`;
	}
}
