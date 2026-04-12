import type { MountOverlayOptions } from "../types/overlay.types";
import type { ResultOverlayModalDeps } from "../types/overlay-modal.types";
import { EditableField } from "../field/EditableField";
import { OverlayHtmlBuilder } from "./OverlayHtmlBuilder";
import { RESULT_OVERLAY_SHADOW_STYLES } from "./overlay-styles";

export class ResultOverlayModal {
	constructor(private readonly deps: ResultOverlayModalDeps) {}

	showReadOnlyResult(original: string, revised: string): void {
		this.mount(
			OverlayHtmlBuilder.buildResultHtml(original, revised, false),
			{},
		);
	}

	showResultWithApply(
		original: string,
		revised: string,
		applyTarget: HTMLElement,
	): void {
		this.mount(OverlayHtmlBuilder.buildResultHtml(original, revised, true), {
			applyTarget,
			revisedText: revised,
		});
	}

	showError(message: string): void {
		this.mount(OverlayHtmlBuilder.buildErrorHtml(message), {});
	}

	private ensureHost(): HTMLElement {
		const { overlayHostId } = this.deps.hostConfig;
		let el = document.getElementById(overlayHostId);
		if (el) return el;
		el = document.createElement("div");
		el.id = overlayHostId;
		Object.assign(el.style, {
			position: "fixed",
			inset: "0",
			pointerEvents: "auto",
			zIndex: "2147483646",
		} satisfies Partial<CSSStyleDeclaration>);
		document.documentElement.appendChild(el);
		return el;
	}

	private mount(html: string, options: MountOverlayOptions): void {
		this.deps.policy.setResultOverlayOpen(true);
		this.hideFabHostVisual();

		const host = this.ensureHost();
		host.innerHTML = "";
		const shadow = host.attachShadow({ mode: "open" });
		const wrap = document.createElement("div");
		wrap.innerHTML = html;
		shadow.appendChild(wrap);

		const style = document.createElement("style");
		style.textContent = RESULT_OVERLAY_SHADOW_STYLES;
		shadow.appendChild(style);

		const close = () => {
			host.innerHTML = "";
			host.remove();
			this.deps.policy.setResultOverlayOpen(false);
			const tracked = this.deps.getTrackedEditable();
			if (
				tracked &&
				document.contains(tracked) &&
				this.deps.policy.shouldShowFloatingButton()
			) {
				this.deps.restoreFabLayout();
			}
		};

		shadow.querySelector<HTMLButtonElement>("[data-close]")?.addEventListener(
			"click",
			close,
		);
		shadow
			.querySelector<HTMLElement>(".backdrop")
			?.addEventListener("click", (ev) => {
				if (ev.target === ev.currentTarget) close();
			});

		const revisedEl = shadow.querySelector<HTMLElement>("[data-copy]");
		const copyBtn = shadow.querySelector<HTMLButtonElement>("[data-copy-btn]");
		copyBtn?.addEventListener("click", async () => {
			const t = revisedEl?.textContent ?? "";
			if (!t) return;
			try {
				await navigator.clipboard.writeText(t);
				copyBtn.textContent = "Copied";
				setTimeout(() => {
					copyBtn.textContent = "Copy revised";
				}, 1600);
			} catch {
				/* ignore */
			}
		});

		const applyBtn = shadow.querySelector<HTMLButtonElement>("[data-apply]");
		const applyTarget = options.applyTarget;
		const revisedText = options.revisedText;
		if (applyBtn && applyTarget && revisedText !== undefined) {
			applyBtn.addEventListener("click", () => {
				EditableField.applyText(applyTarget, revisedText);
				close();
			});
		}
	}

	private hideFabHostVisual(): void {
		const el = document.getElementById(this.deps.hostConfig.fabHostId);
		if (el) el.style.display = "none";
	}
}
