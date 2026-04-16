import { RICH_TEXTAREA_SELECTOR } from "../eligibility/input-eligibility.constants";

export class EditableField {
	private static isSupportedContentEditable(element: HTMLElement): boolean {
		return element.matches(RICH_TEXTAREA_SELECTOR);
	}

	private static isQuillEditor(element: HTMLElement): boolean {
		return (
			element.matches(".ql-editor") ||
			element.getAttribute("data-test-ql-editor-contenteditable") ===
				"true"
		);
	}

	private static escapeHtml(s: string): string {
		return s
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#039;");
	}

	private static preferredRichNode(element: HTMLElement): HTMLElement {
		const inner =
			element.querySelector<HTMLElement>(
				"[contenteditable='true'], [contenteditable='plaintext-only'], [contenteditable]:not([contenteditable='false']), [role='textbox'][aria-multiline='true']",
			) ?? element;
		return inner;
	}

	static extractText(element: HTMLElement): string {
		const tag = element.tagName;
		if (tag === "TEXTAREA") {
			const v = (element as HTMLTextAreaElement).value;
			if (typeof v === "string") return v;
			return "";
		}
		if (tag === "INPUT") {
			const input = element as HTMLInputElement;
			const type = (input.getAttribute("type") ?? "text").toLowerCase();
			if (
				type === "hidden" ||
				type === "checkbox" ||
				type === "radio" ||
				type === "button" ||
				type === "submit" ||
				type === "reset" ||
				type === "image" ||
				type === "file"
			) {
				return "";
			}
			const v = input.value;
			return typeof v === "string" ? v : "";
		}

		if (this.isQuillEditor(element)) {
			return element.innerText ?? element.textContent ?? "";
		}

		if (
			element.isContentEditable ||
			this.isSupportedContentEditable(element)
		) {
			const richNode = this.preferredRichNode(element);
			return (
				richNode.innerText ??
				richNode.textContent ??
				""
			);
		}
		return "";
	}

	static applyText(element: HTMLElement, text: string): void {
		const tag = element.tagName;
		if (tag === "TEXTAREA") {
			const ta = element as HTMLTextAreaElement;
			ta.value = text;
			ta.dispatchEvent(new Event("input", { bubbles: true }));
			return;
		}
		if (tag === "INPUT") {
			const input = element as HTMLInputElement;
			const type = (input.getAttribute("type") ?? "text").toLowerCase();
			if (
				type === "hidden" ||
				type === "checkbox" ||
				type === "radio" ||
				type === "button" ||
				type === "submit" ||
				type === "reset" ||
				type === "image" ||
				type === "file"
			) {
				return;
			}
			input.value = text;
			input.dispatchEvent(new Event("input", { bubbles: true }));
			return;
		}

		if (this.isQuillEditor(element)) {
			element.focus();
			const trimmed = text.trim();
			const safe = this.escapeHtml(text);
			// Quill stores content as HTML inside `.ql-editor` (usually <p>...</p>).
			// Setting `innerText` tends to break structure; use minimal HTML instead.
			element.innerHTML =
				trimmed === ""
					? "<p><br/></p>"
					: `<p>${safe.replace(/\n/g, "<br/>")}</p>`;
			element.dispatchEvent(new Event("input", { bubbles: true }));
			element.dispatchEvent(new Event("change", { bubbles: true }));
			return;
		}

		if (
			element.isContentEditable ||
			this.isSupportedContentEditable(element)
		) {
			const richNode = this.preferredRichNode(element);
			richNode.focus();
			richNode.innerText = text;
			richNode.dispatchEvent(new Event("input", { bubbles: true }));
		}
	}
}
