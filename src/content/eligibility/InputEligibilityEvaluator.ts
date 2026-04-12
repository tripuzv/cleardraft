import { EditableField } from "../field/EditableField";
import type { ContentHostConfiguration } from "../types/content-hosts.types";
import type { InputEligibilityEvaluatorOptions } from "../types/eligibility.types";
import {
	METADATA_BLOCKLIST,
	MIN_FIELD_HEIGHT_PX,
	MIN_FIELD_WIDTH_PX,
	MIN_TEXT_LENGTH,
	SEARCH_METADATA_TERMS,
	UNSUPPORTED_HOSTNAMES,
	UNSUPPORTED_INPUT_TYPES,
} from "./input-eligibility.constants";

function escapeRegExp(s: string): string {
	return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export class InputEligibilityEvaluator {
	private readonly unsupportedHostnames: ReadonlySet<string>;

	constructor(options?: InputEligibilityEvaluatorOptions) {
		this.unsupportedHostnames =
			options?.unsupportedHostnames ?? UNSUPPORTED_HOSTNAMES;
	}

	isDomainEnvironmentEligible(): boolean {
		if (typeof location === "undefined" || !location.hostname) return true;
		const h = location.hostname.toLowerCase();
		return !this.unsupportedHostnames.has(h);
	}

	passesTextContentHeuristics(text: string): boolean {
		const t = text.trim();
		if (t.length < MIN_TEXT_LENGTH) return false;
		if (!/\s/.test(t)) return false;
		const hasPunctuation = /[.!?;:,…]/.test(t);
		const words = t.split(/\s+/).filter(Boolean);
		if (words.length >= 8) return true;
		if (hasPunctuation) return true;
		return false;
	}

	resolveTarget(
		target: EventTarget | null,
		hosts: ContentHostConfiguration,
	): HTMLElement | null {
		if (!(target instanceof HTMLElement)) return null;
		if (
			target.closest(`#${hosts.fabHostId}`) ||
			target.closest(`#${hosts.overlayHostId}`)
		) {
			return null;
		}

		if (target instanceof HTMLTextAreaElement) {
			return target;
		}

		if (target instanceof HTMLInputElement) {
			return this.isSupportedTextInput(target) ? target : null;
		}

		const root = this.contentEditableRoot(target);
		if (root && !root.closest(`#${hosts.overlayHostId}`)) {
			return root;
		}

		return null;
	}

	isEligible(element: HTMLElement): boolean {
		if (!this.isDomainEnvironmentEligible()) return false;
		if (this.isFormControlReadonlyOrDisabled(element)) return false;
		if (!this.isElementVisible(element)) return false;
		if (!this.hasLayoutSize(element)) return false;
		if (!this.passesSizeConstraints(element)) return false;

		const haystack = this.collectMetadataHaystack(element);
		if (this.metadataMatchesBlocklist(haystack)) return false;
		if (this.metadataIndicatesSearchPurpose(haystack)) return false;
		if (this.hasTokenizedOrStructuredChildren(element)) return false;
		if (this.behavesLikeComboboxOrStructured(element)) return false;

		const text = EditableField.extractText(element);
		if (!this.passesTextContentHeuristics(text)) return false;

		return true;
	}

	private isSupportedTextInput(input: HTMLInputElement): boolean {
		const raw = input.getAttribute("type");
		const t = (raw ?? "text").toLowerCase();
		if (UNSUPPORTED_INPUT_TYPES.has(t)) return false;
		return t === "text";
	}

	private contentEditableRoot(element: HTMLElement): HTMLElement | null {
		let n: HTMLElement | null = element;
		while (n) {
			if (n.getAttribute("contenteditable") === "true") return n;
			n = n.parentElement;
		}
		return null;
	}

	private hasLayoutSize(element: HTMLElement): boolean {
		const r = element.getBoundingClientRect();
		return r.width > 0 && r.height > 0;
	}

	private passesSizeConstraints(element: HTMLElement): boolean {
		const r = element.getBoundingClientRect();
		return (
			r.width >= MIN_FIELD_WIDTH_PX && r.height >= MIN_FIELD_HEIGHT_PX
		);
	}

	private isElementVisible(element: HTMLElement): boolean {
		if (typeof element.checkVisibility === "function") {
			return element.checkVisibility({
				checkOpacity: true,
				checkVisibilityCSS: true,
			});
		}
		return this.hasLayoutSize(element);
	}

	private collectMetadataHaystack(element: HTMLElement): string {
		const parts: string[] = [];
		for (const attr of [
			"name",
			"id",
			"placeholder",
			"aria-label",
			"role",
		] as const) {
			const v = element.getAttribute(attr);
			if (v) parts.push(v);
		}
		return parts.join(" ").toLowerCase();
	}

	private metadataMatchesBlocklist(haystack: string): boolean {
		const normalized = ` ${haystack.replace(/[_\-./]+/g, " ")} `;
		for (const term of METADATA_BLOCKLIST) {
			const re = new RegExp(
				`(^|[^a-z0-9])${escapeRegExp(term)}([^a-z0-9]|$)`,
				"i",
			);
			if (re.test(normalized)) return true;
		}
		return false;
	}

	private metadataIndicatesSearchPurpose(haystack: string): boolean {
		const padded = ` ${haystack.replace(/[_\-./]+/g, " ")} `;
		for (const term of SEARCH_METADATA_TERMS) {
			const re = new RegExp(
				`(^|[^a-z0-9])${escapeRegExp(term)}([^a-z0-9]|$)`,
				"i",
			);
			if (re.test(padded)) return true;
		}
		return false;
	}

	private hasTokenizedOrStructuredChildren(element: HTMLElement): boolean {
		if (element.querySelector('[role="option"]')) return true;
		if (element.querySelector("[data-value]")) return true;
		if (
			element.querySelector(
				'[class*="chip"], [class*="Chip"], [class*="token"], [class*="Token"], [class*="mention"], [class*="Mention"]',
			)
		) {
			return true;
		}
		if (
			element.querySelector("[data-mention], [data-chip], [data-token]")
		) {
			return true;
		}
		return false;
	}

	private behavesLikeComboboxOrStructured(element: HTMLElement): boolean {
		if (element.getAttribute("role") === "combobox") return true;
		const popup = element.getAttribute("aria-haspopup");
		if (popup === "listbox" || popup === "menu") return true;
		if (element.closest('[role="combobox"]')) return true;
		if (element.getAttribute("aria-autocomplete") === "list") return true;
		return false;
	}

	private isFormControlReadonlyOrDisabled(element: HTMLElement): boolean {
		if (
			element instanceof HTMLInputElement ||
			element instanceof HTMLTextAreaElement ||
			element instanceof HTMLSelectElement ||
			element instanceof HTMLButtonElement
		) {
			if (element.disabled) return true;
			if (
				(element instanceof HTMLInputElement ||
					element instanceof HTMLTextAreaElement) &&
				element.readOnly
			) {
				return true;
			}
		}
		if (element.getAttribute("aria-readonly") === "true") return true;
		return false;
	}
}
