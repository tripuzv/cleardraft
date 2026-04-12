/**
 * Read/write plain text on supported editable targets (input, textarea, contenteditable root).
 *
 * Uses tagName + property reads instead of `instanceof HTMLTextAreaElement` so reading `.value`
 * still works when DOM nodes come from another JS realm (e.g. some iframe / embedding cases).
 */
export class EditableField {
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
		if (
			element.isContentEditable ||
			element.getAttribute("contenteditable") === "true"
		) {
			return (
				element.innerText ??
				element.textContent ??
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
