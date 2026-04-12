/**
 * Read/write plain text on supported editable targets (input, textarea, contenteditable root).
 */
export class EditableField {
	static extractText(element: HTMLElement): string {
		if (
			element instanceof HTMLTextAreaElement ||
			element instanceof HTMLInputElement
		) {
			return element.value;
		}
		if (
			element.isContentEditable ||
			element.getAttribute("contenteditable") === "true"
		) {
			return element.innerText;
		}
		return "";
	}

	static applyText(element: HTMLElement, text: string): void {
		if (
			element instanceof HTMLTextAreaElement ||
			element instanceof HTMLInputElement
		) {
			element.value = text;
			element.dispatchEvent(new Event("input", { bubbles: true }));
			return;
		}
		if (
			element.isContentEditable ||
			element.getAttribute("contenteditable") === "true"
		) {
			element.focus();
			element.innerText = text;
			element.dispatchEvent(new Event("input", { bubbles: true }));
		}
	}
}
