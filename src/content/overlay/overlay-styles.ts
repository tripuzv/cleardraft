/** Shared shadow styles for the result modal. */
export const RESULT_OVERLAY_SHADOW_STYLES = `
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
