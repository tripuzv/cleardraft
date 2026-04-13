/**
 * Result modal (shadow DOM). Matches extension UI: light surfaces, blue accent (see entrypoints/styles/ui-tokens.css).
 */
export const RESULT_OVERLAY_SHADOW_STYLES = `
    :host {
      --cd-bg-surface: #ffffff;
      --cd-bg-muted: #f1f5f9;
      --cd-bg-input: #fafbfc;
      --cd-text: #0f172a;
      --cd-text-secondary: #475569;
      --cd-text-muted: #64748b;
      --cd-border: #e2e8f0;
      --cd-accent: #3b5bfd;
      --cd-accent-hover: #2f4cf0;
      --cd-error: #dc2626;
      --cd-success: #047857;
      --cd-radius-sm: 8px;
      --cd-radius-md: 12px;
      --cd-radius-lg: 16px;
      --cd-shadow-card: 0 1px 3px rgba(15, 23, 42, 0.06), 0 12px 40px rgba(15, 23, 42, 0.08);
      --cd-font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    }

    * { box-sizing: border-box; }

    .backdrop {
      pointer-events: auto;
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: var(--cd-font);
    }

    .card {
      background: var(--cd-bg-surface);
      color: var(--cd-text);
      max-width: 640px;
      width: 100%;
      max-height: min(85vh, 680px);
      overflow: auto;
      border-radius: var(--cd-radius-lg);
      padding: 22px 22px 18px;
      box-shadow: var(--cd-shadow-card);
      border: 1px solid var(--cd-border);
    }

    .card-head {
      margin-bottom: 6px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--cd-border);
    }

    .eyebrow {
      margin: 0 0 4px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--cd-text-muted);
    }

    h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.2;
      color: var(--cd-text);
    }

    .label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cd-text-muted);
      margin: 14px 0 8px;
    }

    .label:first-of-type {
      margin-top: 16px;
    }

    .mono {
      white-space: pre-wrap;
      word-break: break-word;
      overflow-wrap: anywhere;
      font-size: 14px;
      line-height: 1.5;
      color: var(--cd-text);
      background: var(--cd-bg-input);
      padding: 12px 14px;
      border-radius: var(--cd-radius-sm);
      border: 1px solid var(--cd-border);
      margin: 0;
    }

    .mono--revised {
      background: var(--cd-bg-muted);
    }

    .message {
      margin: 16px 0 0;
      font-size: 14px;
      line-height: 1.5;
      word-break: break-word;
      overflow-wrap: anywhere;
    }

    .message--error {
      color: var(--cd-error);
      padding: 12px 14px;
      border-radius: var(--cd-radius-sm);
      background: rgba(220, 38, 38, 0.06);
      border: 1px solid rgba(220, 38, 38, 0.2);
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 10px;
      margin-top: 18px;
      padding-top: 16px;
      border-top: 1px solid var(--cd-border);
      flex-wrap: wrap;
    }

    .btn {
      pointer-events: auto;
      cursor: pointer;
      border: none;
      border-radius: var(--cd-radius-sm);
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      transition: background 0.15s ease, border-color 0.15s ease, transform 0.08s ease;
    }

    .btn:active {
      transform: translateY(1px);
    }

    .btn--primary {
      background: var(--cd-accent);
      color: #fff;
      box-shadow: 0 1px 2px rgba(59, 91, 253, 0.3);
    }

    .btn--primary:hover {
      background: var(--cd-accent-hover);
    }

    .btn--secondary {
      background: var(--cd-bg-surface);
      color: var(--cd-text);
      border: 1px solid var(--cd-border);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
    }

    .btn--secondary:hover {
      background: var(--cd-bg-muted);
      border-color: #cbd5e1;
    }
  `;
