/**
 * Grammarly-style floating popover (shadow DOM). Light theme aligned with extension UI.
 */
export const RESULT_OVERLAY_SHADOW_STYLES = `
    :host {
      --cd-bg-surface: #ffffff;
      --cd-bg-muted: #f1f5f9;
      --cd-text: #0f172a;
      --cd-text-muted: #64748b;
      --cd-border: #e2e8f0;
      --cd-accent: #3b5bfd;
      --cd-accent-hover: #2f4cf0;
      --cd-accept: #059669;
      --cd-accept-hover: #047857;
      --cd-error: #dc2626;
      --cd-diff-del-bg: rgba(220, 38, 38, 0.08);
      --cd-diff-ins-bg: rgba(5, 150, 105, 0.1);
      --cd-radius-sm: 8px;
      --cd-radius-md: 12px;
      --cd-radius-lg: 14px;
      --cd-shadow: 0 4px 6px rgba(15, 23, 42, 0.07), 0 20px 50px rgba(15, 23, 42, 0.12);
      --cd-font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }

    * { box-sizing: border-box; }

    .cd-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      font-family: var(--cd-font);
    }

    .cd-popover {
      pointer-events: auto;
      position: fixed;
      width: min(380px, calc(100vw - 24px));
      max-height: min(72vh, 520px);
      display: flex;
      flex-direction: column;
      background: var(--cd-bg-surface);
      color: var(--cd-text);
      border-radius: var(--cd-radius-lg);
      border: 1px solid var(--cd-border);
      box-shadow: var(--cd-shadow);
      overflow: hidden;
    }

    .cd-popover-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 14px 10px;
      border-bottom: 1px solid var(--cd-border);
    }

    .cd-popover-titles { min-width: 0; }

    .cd-eyebrow {
      margin: 0 0 2px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cd-text-muted);
    }

    .cd-title {
      margin: 0;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.25;
    }

    .cd-category {
      margin: 8px 14px 0;
      font-size: 12px;
      font-weight: 600;
      color: var(--cd-text-muted);
    }

    .cd-no-changes {
      flex: 1;
      min-height: 100px;
      padding: 16px 14px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      justify-content: center;
    }

    .cd-no-changes-lead {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      line-height: 1.45;
      color: var(--cd-text);
    }

    .cd-no-changes-hint {
      margin: 0;
      font-size: 13px;
      line-height: 1.5;
      color: var(--cd-text-muted);
    }

    .cd-x {
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      border: none;
      border-radius: var(--cd-radius-sm);
      background: transparent;
      color: var(--cd-text-muted);
      cursor: pointer;
      font-size: 20px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.12s ease, color 0.12s ease;
    }

    .cd-x:hover {
      background: var(--cd-bg-muted);
      color: var(--cd-text);
    }

    .cd-diff-scroll {
      flex: 1;
      min-height: 80px;
      overflow: auto;
      padding: 12px 14px;
      -webkit-overflow-scrolling: touch;
    }

    .cd-diff {
      margin: 0;
      font-size: 14px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .cd-diff .diff-eq {
      color: var(--cd-text);
    }

    .cd-diff .diff-del {
      text-decoration: line-through;
      text-decoration-thickness: 1px;
      color: #94a3b8;
      background: var(--cd-diff-del-bg);
      border-radius: 2px;
      padding: 0 1px;
    }

    .cd-diff .diff-ins {
      text-decoration: none;
      font-weight: 700;
      color: var(--cd-text);
      background: var(--cd-diff-ins-bg);
      border-radius: 2px;
      padding: 0 1px;
    }

    .cd-msg {
      margin: 0;
      padding: 12px 14px;
      font-size: 14px;
      line-height: 1.5;
      color: var(--cd-error);
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .cd-msg-wrap {
      padding: 8px 14px 12px;
    }

    .cd-msg-box {
      padding: 12px;
      border-radius: var(--cd-radius-sm);
      background: rgba(220, 38, 38, 0.06);
      border: 1px solid rgba(220, 38, 38, 0.18);
    }

    .cd-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 14px;
      border-top: 1px solid var(--cd-border);
      background: var(--cd-bg-surface);
    }

    .btn {
      cursor: pointer;
      border: none;
      border-radius: var(--cd-radius-sm);
      padding: 9px 14px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      transition: background 0.15s ease, transform 0.08s ease;
    }

    .btn:active { transform: translateY(1px); }

    .btn-dismiss {
      background: transparent;
      color: var(--cd-text-muted);
      font-weight: 600;
      padding: 9px 10px;
    }

    .btn-dismiss:hover {
      color: var(--cd-text);
      background: var(--cd-bg-muted);
    }

    .btn-secondary {
      background: var(--cd-bg-surface);
      color: var(--cd-text);
      border: 1px solid var(--cd-border);
    }

    .btn-secondary:hover {
      background: var(--cd-bg-muted);
    }

    .btn-accept {
      background: var(--cd-accept);
      color: #fff;
      box-shadow: 0 1px 2px rgba(5, 150, 105, 0.35);
    }

    .btn-accept:hover {
      background: var(--cd-accept-hover);
    }

    .btn-primary {
      background: var(--cd-accent);
      color: #fff;
      box-shadow: 0 1px 2px rgba(59, 91, 253, 0.3);
    }

    .btn-primary:hover {
      background: var(--cd-accent-hover);
    }
  `;
