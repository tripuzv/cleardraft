import { FAB_LOGO_FILENAME } from "../constants/fab-assets";
import { EditableField } from "../field/EditableField";
import type { FloatingActionButtonWidgetDeps } from "../types/fab-widget.types";
import {
	recordFabHintShown,
	shouldOfferFabHint,
} from "./fab-hint-cooldown";
import { FAB_HINT_TEXT, FLOATING_ACTION_SHADOW_STYLES } from "./floating-action.styles";

export class FloatingActionButtonWidget {
	private static readonly FAB_TYPING_IDLE_MS = 500;

	private trackedEditable: HTMLElement | null = null;

	private fabHost: HTMLElement | null = null;

	private hideFabTimeout: ReturnType<typeof setTimeout> | undefined;

	private fabAfterTypingTimeout: ReturnType<typeof setTimeout> | undefined;

	private repositionBound = false;

	constructor(private readonly deps: FloatingActionButtonWidgetDeps) {}

	getTrackedElement(): HTMLElement | null {
		return this.trackedEditable;
	}

	getPopoverAnchorRect(): DOMRect | null {
		return this.trackedEditable?.getBoundingClientRect() ?? null;
	}

	attachListeners(root: Document | HTMLElement = document): void {
		root.addEventListener("focusin", this.onFocusIn, true);
		root.addEventListener("focusout", this.onFocusOut, true);
		root.addEventListener("input", this.onInput, true);
	}

	restoreAfterOverlayClosed(): void {
		if (!this.trackedEditable || !document.contains(this.trackedEditable)) {
			return;
		}
		if (!this.deps.policy.shouldShowFloatingButton()) return;
		this.ensureFabHost();
		this.bindReposition();
		this.updateFabForEligibilityAndLayout();
	}

	private onFocusIn = (ev: Event): void => {
		const resolved = this.deps.eligibility.resolveTarget(
			ev.target,
			this.deps.hostConfig,
		);
		if (!resolved) return;
		if (!this.deps.policy.shouldActivateOnEditableFocus()) {
			if (!this.deps.policy.isGloballyEnabled()) {
				this.clearTracked();
			}
			return;
		}
		this.trackStructuralEditable(resolved);
	};

	private onFocusOut = (ev: Event): void => {
		const fe = ev as FocusEvent;
		const t = fe.target;
		if (!(t instanceof HTMLElement)) return;
		if (t !== this.trackedEditable && !this.trackedEditable?.contains(t)) {
			return;
		}

		const related = fe.relatedTarget;
		if (related instanceof Node && this.trackedEditable?.contains(related)) {
			return;
		}
		const host = this.fabHost ?? this.queryFabHost();
		if (related instanceof Node && host?.shadowRoot?.contains(related)) {
			return;
		}

		const overlayHost = document.getElementById(this.deps.hostConfig.overlayHostId);
		if (related instanceof Node && overlayHost?.shadowRoot?.contains(related)) {
			return;
		}

		this.scheduleHideFloatingButton();
	};

	private onInput = (ev: Event): void => {
		if (!this.trackedEditable) return;
		const tgt = ev.target;
		if (!(tgt instanceof Node)) return;
		if (
			tgt !== this.trackedEditable &&
			!this.trackedEditable.contains(tgt)
		) {
			return;
		}

		clearTimeout(this.fabAfterTypingTimeout);
		this.hideFabHostVisual();
		this.syncFabHostGeometry();

		this.fabAfterTypingTimeout = setTimeout(() => {
			this.fabAfterTypingTimeout = undefined;
			this.updateFabForEligibilityAndLayout();
		}, FloatingActionButtonWidget.FAB_TYPING_IDLE_MS);
	};

	private trackStructuralEditable(element: HTMLElement): void {
		clearTimeout(this.hideFabTimeout);
		clearTimeout(this.fabAfterTypingTimeout);
		this.fabAfterTypingTimeout = undefined;
		this.trackedEditable = element;
		this.ensureFabHost();
		this.bindReposition();
		this.updateFabForEligibilityAndLayout();
	}

	private clearTracked(): void {
		clearTimeout(this.hideFabTimeout);
		clearTimeout(this.fabAfterTypingTimeout);
		this.fabAfterTypingTimeout = undefined;
		this.trackedEditable = null;
		this.unbindReposition();
		this.hideFabHostVisual();
	}

	private scheduleHideFloatingButton(): void {
		clearTimeout(this.hideFabTimeout);
		clearTimeout(this.fabAfterTypingTimeout);
		this.fabAfterTypingTimeout = undefined;
		this.hideFabTimeout = setTimeout(() => {
			const host = this.fabHost ?? this.queryFabHost();
			const ae = document.activeElement;
			if (ae && host?.shadowRoot?.contains(ae)) return;
			if (ae === this.trackedEditable) return;
			this.clearTracked();
		}, 120);
	}

	private onRepositionFab = (): void => {
		if (
			!this.trackedEditable ||
			!document.contains(this.trackedEditable)
		) {
			return;
		}
		this.syncFabHostGeometry();
		if (this.fabAfterTypingTimeout !== undefined) {
			return;
		}
		this.updateFabForEligibilityAndLayout();
	};

	private bindReposition(): void {
		if (this.repositionBound) return;
		this.repositionBound = true;
		window.addEventListener("scroll", this.onRepositionFab, true);
		window.addEventListener("resize", this.onRepositionFab);
	}

	private unbindReposition(): void {
		if (!this.repositionBound) return;
		this.repositionBound = false;
		window.removeEventListener("scroll", this.onRepositionFab, true);
		window.removeEventListener("resize", this.onRepositionFab);
	}

	private hideFabHostVisual(): void {
		this.clearFabEntranceAnimation();
		const host = this.fabHost ?? this.queryFabHost();
		if (host) host.style.display = "none";
	}

	private async showFabHostVisual(): Promise<void> {
		if (!this.deps.policy.shouldShowFloatingButton()) return;
		const host = this.fabHost ?? this.queryFabHost();
		if (!host) return;
		host.style.display = "block";
		await this.requestFabEntranceAnimation();
	}

	private getFabRow(): HTMLElement | null {
		return this.fabHost?.shadowRoot?.querySelector(".fab-row") ?? null;
	}

	private clearFabEntranceAnimation(): void {
		this.getFabRow()?.classList.remove("fab-row--playing");
	}

	private async requestFabEntranceAnimation(): Promise<void> {
		const row = this.getFabRow();
		if (!row) return;
		const showHint = await shouldOfferFabHint();
		row.classList.toggle("fab-row--no-hint", !showHint);
		row.classList.remove("fab-row--playing");
		void row.offsetWidth;
		if (showHint) {
			void recordFabHintShown();
		}
		requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				row.classList.add("fab-row--playing");
			});
		});
	}

	private queryFabHost(): HTMLElement | null {
		return document.getElementById(this.deps.hostConfig.fabHostId);
	}

	/** Position/size only (does not show the host). */
	private syncFabHostGeometry(): void {
		if (!this.trackedEditable || !this.fabHost) return;
		const rect = this.trackedEditable.getBoundingClientRect();
		const inset = 6;
		const size = 32;
		Object.assign(this.fabHost.style, {
			top: `${rect.bottom - size - inset}px`,
			left: `${rect.right - inset}px`,
			transform: "translateX(-100%)",
			width: "max-content",
			maxWidth: `min(280px, calc(100vw - ${inset * 2}px))`,
			height: "auto",
		});
	}

	private positionFabHost(): void {
		if (!this.trackedEditable || !this.fabHost) return;
		this.syncFabHostGeometry();
		this.fabHost.style.display = "block";
	}

	private updateFabForEligibilityAndLayout(): void {
		if (!this.trackedEditable) return;
		if (!this.deps.policy.shouldShowFloatingButton()) {
			this.hideFabHostVisual();
			return;
		}
		if (!this.deps.eligibility.isEligibleForProofreading(this.trackedEditable)) {
			this.hideFabHostVisual();
			return;
		}
		this.positionFabHost();
		void this.showFabHostVisual();
	}

	private ensureFabHost(): HTMLElement {
		if (this.fabHost) return this.fabHost;

		const host = document.createElement("div");
		host.id = this.deps.hostConfig.fabHostId;
		this.fabHost = host;
		Object.assign(host.style, {
			position: "fixed",
			zIndex: "2147483647",
			pointerEvents: "none",
			display: "none",
		} satisfies Partial<CSSStyleDeclaration>);
		document.body.appendChild(host);

		const shadow = host.attachShadow({ mode: "open" });
		const style = document.createElement("style");
		style.textContent = FLOATING_ACTION_SHADOW_STYLES;

		const row = document.createElement("div");
		row.className = "fab-row";

		const hint = document.createElement("span");
		hint.className = "fab-hint";
		hint.textContent = FAB_HINT_TEXT;

		const btn = document.createElement("button");
		btn.type = "button";
		btn.title = "ClearDraft — proofread this text";

		const img = document.createElement("img");
		img.alt = "";
		img.setAttribute("role", "presentation");
		img.src = chrome.runtime.getURL(FAB_LOGO_FILENAME);
		btn.appendChild(img);

		row.appendChild(hint);
		row.appendChild(btn);
		shadow.appendChild(style);
		shadow.appendChild(row);

		btn.addEventListener("mousedown", (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			clearTimeout(this.hideFabTimeout);
			clearTimeout(this.fabAfterTypingTimeout);
			this.fabAfterTypingTimeout = undefined;
		});

		btn.addEventListener("click", (ev) => {
			void this.handleFabClick(ev, btn);
		});

		return host;
	}

	private async handleFabClick(
		ev: MouseEvent,
		btn: HTMLButtonElement,
	): Promise<void> {
		ev.preventDefault();
		ev.stopPropagation();
		const target = this.trackedEditable;
		if (!target) return;
		if (!this.deps.eligibility.isEligibleForFloatingAction(target)) {
			this.deps.onShowError(
				"This field is not supported for proofreading on this page.",
			);
			return;
		}

		const text = EditableField.extractText(target).trim();
		if (!text) {
			this.deps.onShowError(
				"No text was read from this field. Click inside the editor and try again, or use a standard HTML textarea or text input.",
			);
			return;
		}

		if (!this.deps.eligibility.passesTextContentHeuristics(text)) {
			this.deps.onShowError(
				"Add a bit more text: at least 10 characters, more than one word (space), and either 3+ words or a sentence with punctuation (. ? ! , ; :).",
			);
			return;
		}

		btn.disabled = true;
		try {
			const { correctedText, original } =
				await this.deps.proofreadClient.proofread(text);
			this.deps.onShowResultWithApply(original, correctedText, target);
		} catch (e) {
			const message =
				e instanceof Error ? e.message : "Could not proofread.";
			this.deps.onShowError(message);
		} finally {
			btn.disabled = false;
		}
	}
}
