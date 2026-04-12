import type {
	PopupProofreadResponse,
	ToContentMessage,
} from "../src/messaging/protocol";
import { defineContentScript } from "wxt/utils/define-content-script";

const HOST_ID = "cleardraft-overlay-host";
const FAB_HOST_ID = "cleardraft-floating-action";

/** Currently focused supported editable; spec name. */
let activeElement: HTMLElement | null = null;
let floatingButton: HTMLElement | null = null;

let hideFabTimeout: ReturnType<typeof setTimeout> | undefined;
let repositionBound = false;

function isVisible(el: HTMLElement): boolean {
	if (typeof el.checkVisibility === "function") {
		return el.checkVisibility({
			checkOpacity: true,
			checkVisibilityCSS: true,
		});
	}
	return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

function contentEditableRoot(el: HTMLElement): HTMLElement | null {
	let n: HTMLElement | null = el;
	while (n) {
		if (n.getAttribute("contenteditable") === "true") return n;
		n = n.parentElement;
	}
	return null;
}

function resolveActiveEditable(target: EventTarget | null): HTMLElement | null {
	if (!(target instanceof HTMLElement)) return null;
	if (target.closest(`#${FAB_HOST_ID}`) || target.closest(`#${HOST_ID}`)) {
		return null;
	}

	if (target instanceof HTMLTextAreaElement) {
		if (target.disabled || target.readOnly) return null;
		return isVisible(target) ? target : null;
	}

	if (target instanceof HTMLInputElement) {
		if (target.disabled || target.readOnly) return null;
		const t = (target.getAttribute("type") ?? "text").toLowerCase();
		if (t === "hidden" || t === "password") return null;
		if (t !== "text" && t !== "search" && t !== "email") return null;
		return isVisible(target) ? target : null;
	}

	const root = contentEditableRoot(target);
	if (root && !root.closest(`#${HOST_ID}`)) {
		return isVisible(root) ? root : null;
	}

	return null;
}

function extractEditableText(el: HTMLElement): string {
	if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
		return el.value;
	}
	if (el.isContentEditable || el.getAttribute("contenteditable") === "true") {
		return el.innerText;
	}
	return "";
}

function setEditableText(el: HTMLElement, text: string): void {
	if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
		el.value = text;
		el.dispatchEvent(new Event("input", { bubbles: true }));
		return;
	}
	if (el.isContentEditable || el.getAttribute("contenteditable") === "true") {
		el.focus();
		el.innerText = text;
		el.dispatchEvent(new Event("input", { bubbles: true }));
	}
}

async function proofread(text: string): Promise<{
	correctedText: string;
	original: string;
}> {
	const response = (await chrome.runtime.sendMessage({
		type: "CLEARDRAFT_PROOFREAD_POPUP",
		text,
	})) as PopupProofreadResponse | undefined;

	if (response?.ok) {
		return { correctedText: response.revised, original: response.original };
	}

	const message = response?.message ?? "Proofread failed.";
	throw new Error(message);
}

function onRepositionFab(): void {
	if (activeElement && document.contains(activeElement)) {
		positionFloatingButton();
	}
}

function bindFabReposition(): void {
	if (repositionBound) return;
	repositionBound = true;
	window.addEventListener("scroll", onRepositionFab, true);
	window.addEventListener("resize", onRepositionFab);
}

function unbindFabReposition(): void {
	if (!repositionBound) return;
	repositionBound = false;
	window.removeEventListener("scroll", onRepositionFab, true);
	window.removeEventListener("resize", onRepositionFab);
}

function hideFloatingButtonVisual(): void {
	const host = floatingButton ?? document.getElementById(FAB_HOST_ID);
	if (host) host.style.display = "none";
}

function showFloatingButtonVisual(): void {
	const host = floatingButton ?? document.getElementById(FAB_HOST_ID);
	if (host) host.style.display = "block";
}

function positionFloatingButton(): void {
	if (!activeElement || !floatingButton) return;
	const rect = activeElement.getBoundingClientRect();
	const inset = 6;
	const size = 32;
	Object.assign(floatingButton.style, {
		display: "block",
		top: `${rect.bottom - size - inset}px`,
		left: `${rect.right - size - inset}px`,
		width: `${size}px`,
		height: `${size}px`,
	});
}

function scheduleHideFloatingButton(): void {
	clearTimeout(hideFabTimeout);
	hideFabTimeout = setTimeout(() => {
		const host = floatingButton ?? document.getElementById(FAB_HOST_ID);
		const ae = document.activeElement;
		if (ae && host?.shadowRoot?.contains(ae)) return;
		if (ae === activeElement) return;
		clearActiveEditable();
	}, 120);
}

function clearActiveEditable(): void {
	clearTimeout(hideFabTimeout);
	activeElement = null;
	unbindFabReposition();
	hideFloatingButtonVisual();
}

function ensureFloatingButton(): HTMLElement {
	if (floatingButton) return floatingButton;

	const host = document.createElement("div");
	host.id = FAB_HOST_ID;
	floatingButton = host;
	Object.assign(host.style, {
		position: "fixed",
		zIndex: "2147483647",
		pointerEvents: "none",
		display: "none",
	} satisfies Partial<CSSStyleDeclaration>);
	document.body.appendChild(host);

	const shadow = host.attachShadow({ mode: "open" });
	const style = document.createElement("style");
	style.textContent = `
    * { box-sizing: border-box; }
    button {
      pointer-events: auto;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      font-family: system-ui, sans-serif;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: -0.02em;
      background: #3b5bfd;
      color: #fff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.28);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    button:hover { filter: brightness(1.07); }
    button:disabled { opacity: 0.65; cursor: wait; }
  `;
	const btn = document.createElement("button");
	btn.type = "button";
	btn.textContent = "CD";
	btn.title = "ClearDraft";
	shadow.appendChild(style);
	shadow.appendChild(btn);

	btn.addEventListener("mousedown", (ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		clearTimeout(hideFabTimeout);
	});

	btn.addEventListener("click", async (ev) => {
		ev.preventDefault();
		ev.stopPropagation();
		const target = activeElement;
		if (!target) return;
		const text = extractEditableText(target).trim();
		if (!text) return;

		btn.disabled = true;
		try {
			const { correctedText, original } = await proofread(text);
			mountOverlay(buildResultHtml(original, correctedText, true), () => {}, {
				applyTarget: target,
				revisedText: correctedText,
			});
		} catch (e) {
			const message = e instanceof Error ? e.message : "Could not proofread.";
			mountOverlay(buildErrorHtml(message), () => {});
		} finally {
			btn.disabled = false;
		}
	});

	return host;
}

function attachActiveEditable(el: HTMLElement): void {
	clearTimeout(hideFabTimeout);
	activeElement = el;
	ensureFloatingButton();
	positionFloatingButton();
	showFloatingButtonVisual();
	bindFabReposition();
}

function initFloatingActionListeners(): void {
	document.addEventListener(
		"focusin",
		(ev) => {
			const resolved = resolveActiveEditable(ev.target);
			if (!resolved) return;
			attachActiveEditable(resolved);
		},
		true,
	);

	document.addEventListener(
		"focusout",
		(ev) => {
			const t = ev.target;
			if (!(t instanceof HTMLElement)) return;
			if (t !== activeElement && !activeElement?.contains(t)) return;

			const related = ev.relatedTarget;
			if (related instanceof Node && activeElement?.contains(related)) {
				return;
			}
			const host = floatingButton ?? document.getElementById(FAB_HOST_ID);
			if (related instanceof Node && host?.shadowRoot?.contains(related)) {
				return;
			}

			scheduleHideFloatingButton();
		},
		true,
	);

	document.addEventListener(
		"input",
		(ev) => {
			if (!activeElement) return;
			const tgt = ev.target;
			if (!(tgt instanceof Node)) return;
			if (tgt === activeElement || activeElement.contains(tgt)) {
				positionFloatingButton();
			}
		},
		true,
	);
}

function ensureHost(): HTMLElement {
	let el = document.getElementById(HOST_ID);
	if (el) return el;
	el = document.createElement("div");
	el.id = HOST_ID;
	Object.assign(el.style, {
		position: "fixed",
		inset: "0",
		pointerEvents: "auto",
		zIndex: "2147483646",
	} satisfies Partial<CSSStyleDeclaration>);
	document.documentElement.appendChild(el);
	return el;
}

type MountOverlayOptions = {
	applyTarget?: HTMLElement;
	revisedText?: string;
};

function mountOverlay(
	html: string,
	onClose: () => void,
	options?: MountOverlayOptions,
): void {
	hideFloatingButtonVisual();

	const host = ensureHost();
	host.innerHTML = "";
	const shadow = host.attachShadow({ mode: "open" });
	const wrap = document.createElement("div");
	wrap.innerHTML = html;
	shadow.appendChild(wrap);

	const style = document.createElement("style");
	style.textContent = `
    * { box-sizing: border-box; font-family: system-ui, sans-serif; }
    .backdrop {
      pointer-events: auto;
      position: fixed;
      inset: 0;
      background: rgba(15, 18, 28, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: #111522;
      color: #e8eaf0;
      max-width: 720px;
      width: 100%;
      max-height: min(80vh, 640px);
      overflow: auto;
      border-radius: 12px;
      padding: 20px 20px 16px;
      box-shadow: 0 24px 48px rgba(0,0,0,0.35);
      border: 1px solid rgba(255,255,255,0.08);
    }
    h2 { margin: 0 0 12px; font-size: 16px; font-weight: 600; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #9aa2b5; margin: 16px 0 6px; }
    .mono {
      white-space: pre-wrap;
      font-size: 14px;
      line-height: 1.55;
      background: rgba(0,0,0,0.25);
      padding: 12px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.06);
    }
    .err { color: #ffb4b4; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
    button {
      pointer-events: auto;
      cursor: pointer;
      border: none;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      background: #3b5bfd;
      color: white;
    }
    button.secondary { background: rgba(255,255,255,0.12); color: #e8eaf0; }
  `;
	shadow.appendChild(style);

	const close = () => {
		host.innerHTML = "";
		host.remove();
		onClose();
		if (activeElement && document.contains(activeElement)) {
			showFloatingButtonVisual();
			positionFloatingButton();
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
	const applyTarget = options?.applyTarget;
	const revisedText = options?.revisedText;
	if (applyBtn && applyTarget && revisedText !== undefined) {
		applyBtn.addEventListener("click", () => {
			setEditableText(applyTarget, revisedText);
			close();
		});
	}
}

export default defineContentScript({
	matches: ["http://*/*", "https://*/*"],
	main() {
		initFloatingActionListeners();

		chrome.runtime.onMessage.addListener((raw: ToContentMessage) => {
			if (raw.type === "CLEARDRAFT_SHOW_RESULT") {
				mountOverlay(buildResultHtml(raw.original, raw.revised, false), () => {});
				return;
			}

			if (raw.type === "CLEARDRAFT_SHOW_ERROR") {
				mountOverlay(buildErrorHtml(raw.message), () => {});
			}
		});
	},
});

function escapeHtml(s: string): string {
	return s
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function buildResultHtml(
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
              <div class="mono">${escapeHtml(original)}</div>
              <div class="label">Revised</div>
              <div class="mono" data-copy>${escapeHtml(revised)}</div>
              <div class="actions">
                <button type="button" class="secondary" data-close>Close</button>
                ${applyBtn}
                <button type="button" data-copy-btn>Copy revised</button>
              </div>
            </div>
          </div>`;
}

function buildErrorHtml(message: string): string {
	return `
          <div class="backdrop">
            <div class="card">
              <h2>ClearDraft</h2>
              <p class="mono err">${escapeHtml(message)}</p>
              <div class="actions">
                <button type="button" data-close>Close</button>
              </div>
            </div>
          </div>`;
}
