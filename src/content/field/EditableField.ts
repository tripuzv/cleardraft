import { RICH_TEXTAREA_SELECTOR } from "../eligibility/input-eligibility.constants";

/**
 * Uses tagName + `.value` reads instead of `instanceof` so text still reads when nodes
 * come from another JS realm (e.g. some iframe embedding setups).
 */
export class EditableField {
	private static isSupportedContentEditable(element: HTMLElement): boolean {
		return element.matches(RICH_TEXTAREA_SELECTOR);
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
