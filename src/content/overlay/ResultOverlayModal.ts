import type { MountOverlayOptions } from "../types/overlay.types";
import type { ResultOverlayModalDeps } from "../types/overlay-modal.types";
import { EditableField } from "../field/EditableField";
import { OverlayHtmlBuilder } from "./OverlayHtmlBuilder";
import { RESULT_OVERLAY_SHADOW_STYLES } from "./overlay-styles";

const MARGIN = 12;

export class ResultOverlayModal {
	private unmount: (() => void) | null = null;

	constructor(private readonly deps: ResultOverlayModalDeps) {}

	showReadOnlyResult(original: string, revised: string): void {
		this.mount(
			OverlayHtmlBuilder.buildResultHtml(original, revised, false),
			{ revisedText: revised, layout: "center" },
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
			layout: "anchor",
		});
	}

	showError(message: string): void {
		this.mount(OverlayHtmlBuilder.buildErrorHtml(message), {
			layout: "anchor",
		});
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
			pointerEvents: "none",
			zIndex: "2147483646",
		} satisfies Partial<CSSStyleDeclaration>);
		document.documentElement.appendChild(el);
		return el;
	}

	private mount(html: string, options: MountOverlayOptions): void {
		this.unmount?.();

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

		const popover = shadow.querySelector<HTMLElement>(".cd-popover");
		if (!popover) {
			this.deps.policy.setResultOverlayOpen(false);
			return;
		}

		const layout = options.layout ?? "anchor";

		const placePopover = (): void => {
			const vw = window.innerWidth;
			const vh = window.innerHeight;
			const rect = popover.getBoundingClientRect();
			const w = rect.width || 360;
			const h = rect.height || 240;

			let left: number;
			let top: number;

			if (layout === "center") {
				left = Math.max(MARGIN, (vw - w) / 2);
				top = Math.max(MARGIN, (vh - h) / 2);
			} else {
				const anchor = this.deps.getPopoverAnchor?.() ?? null;
				if (!anchor) {
					left = Math.max(MARGIN, (vw - w) / 2);
					top = Math.max(MARGIN, (vh - h) / 2);
				} else {
					left = anchor.right + MARGIN;
					top = anchor.top + anchor.height / 2 - h / 2;
					if (left + w > vw - MARGIN) {
						left = anchor.left - w - MARGIN;
					}
					if (left < MARGIN) left = MARGIN;
					if (top + h > vh - MARGIN) top = vh - h - MARGIN;
					if (top < MARGIN) top = MARGIN;
				}
			}

			popover.style.left = `${Math.round(left)}px`;
			popover.style.top = `${Math.round(top)}px`;
		};

		requestAnimationFrame(() => {
			placePopover();
			requestAnimationFrame(placePopover);
		});

		const onScrollResize = (): void => {
			placePopover();
		};
		window.addEventListener("scroll", onScrollResize, true);
		window.addEventListener("resize", onScrollResize);

		const close = (): void => {
			if (!this.unmount) return;
			this.unmount = null;

			window.removeEventListener("scroll", onScrollResize, true);
			window.removeEventListener("resize", onScrollResize);
			document.removeEventListener("pointerdown", onDocPointerDown, true);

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

		this.unmount = close;

		const onDocPointerDown = (ev: Event): void => {
			const path = ev.composedPath();
			if (path.includes(host)) return;
			close();
		};
		document.addEventListener("pointerdown", onDocPointerDown, true);

		for (const btn of Array.from(
			shadow.querySelectorAll<HTMLButtonElement>("[data-close]"),
		)) {
			btn.addEventListener("click", close);
		}

		const copyBtn = shadow.querySelector<HTMLButtonElement>("[data-copy-btn]");
		const revisedPlain = options.revisedText ?? "";
		if (copyBtn) {
			const btn = copyBtn;
			btn.addEventListener("click", async () => {
				if (!revisedPlain) return;
				const defaultLabel =
					btn.getAttribute("data-copy-label") ?? btn.textContent ?? "Copy";
				try {
					await navigator.clipboard.writeText(revisedPlain);
					btn.textContent = "Copied";
					setTimeout(() => {
						btn.textContent = defaultLabel;
					}, 1600);
				} catch {
					/* ignore */
				}
			});
		}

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
