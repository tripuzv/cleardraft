import type { ToContentMessage } from "../src/messaging/protocol";
import { defineContentScript } from "wxt/utils/define-content-script";

const HOST_ID = "cleardraft-overlay-host";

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

function mountOverlay(html: string, onClose: () => void): void {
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
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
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
}

export default defineContentScript({
	matches: ["http://*/*", "https://*/*"],
	main() {
		chrome.runtime.onMessage.addListener((raw: ToContentMessage) => {
			if (raw.type === "CLEARDRAFT_SHOW_RESULT") {
				const html = `
          <div class="backdrop">
            <div class="card">
              <h2>ClearDraft</h2>
              <div class="label">Original</div>
              <div class="mono">${escapeHtml(raw.original)}</div>
              <div class="label">Revised</div>
              <div class="mono" data-copy>${escapeHtml(raw.revised)}</div>
              <div class="actions">
                <button type="button" class="secondary" data-close>Close</button>
                <button type="button" data-copy-btn>Copy revised</button>
              </div>
            </div>
          </div>`;
				mountOverlay(html, () => {});
				return;
			}

			if (raw.type === "CLEARDRAFT_SHOW_ERROR") {
				const html = `
          <div class="backdrop">
            <div class="card">
              <h2>ClearDraft</h2>
              <p class="mono err">${escapeHtml(raw.message)}</p>
              <div class="actions">
                <button type="button" data-close>Close</button>
              </div>
            </div>
          </div>`;
				mountOverlay(html, () => {});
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
