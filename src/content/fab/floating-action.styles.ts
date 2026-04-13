/**
 * FAB look: transparent SVG + button fill + filters + entrance / hint animations.
 */
export const FLOATING_ACTION_SHADOW_STYLES = `
    * { box-sizing: border-box; }

    .fab-row {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      transform-origin: 100% 100%;
      opacity: 0;
      transform: scale(0.88) translateY(10px);
    }

    .fab-row--playing {
      animation: fab-row-enter 0.48s cubic-bezier(0.34, 1.28, 0.55, 1) forwards;
    }

    .fab-row--no-hint .fab-hint {
      display: none;
    }

    .fab-row--playing:not(.fab-row--no-hint) .fab-hint {
      animation: fab-hint-peek 3.6s ease-in-out forwards;
    }

    @keyframes fab-row-enter {
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    @keyframes fab-hint-peek {
      0% {
        max-width: 0;
        opacity: 0;
        padding-left: 0;
        padding-right: 0;
        margin-left: 0;
      }
      11% {
        max-width: 160px;
        opacity: 1;
        padding: 7px 14px;
      }
      70% {
        max-width: 160px;
        opacity: 1;
        padding: 7px 14px;
      }
      100% {
        max-width: 0;
        opacity: 0;
        padding-left: 0;
        padding-right: 0;
      }
    }

    .fab-hint {
      display: block;
      overflow: hidden;
      white-space: nowrap;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: #e8eaf0;
      background: rgba(17, 21, 34, 0.94);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 999px;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);
      pointer-events: none;
      flex-shrink: 0;
    }

    button {
      pointer-events: auto;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      padding: 3px;
      margin: 0;
      cursor: pointer;
      display: block;
      overflow: hidden;
      position: relative;
      flex-shrink: 0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.28);

      --fab-bg: #6b7cff;
      --fab-bg-hover: #7d8fff;
      --fab-logo-brightness: 1.22;
      --fab-logo-contrast: 1.06;
      --fab-logo-saturate: 1.12;
      --fab-logo-glow: 0 0 2px rgba(255, 255, 255, 0.55);

      background: var(--fab-bg);
    }
    button img {
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
      object-fit: contain;
      object-position: center;
      filter: brightness(var(--fab-logo-brightness))
        contrast(var(--fab-logo-contrast))
        saturate(var(--fab-logo-saturate))
        drop-shadow(var(--fab-logo-glow));
    }
    button:hover {
      background: var(--fab-bg-hover);
      box-shadow: 0 3px 12px rgba(0,0,0,0.32);
    }
    button:hover img {
      filter: brightness(calc(var(--fab-logo-brightness) * 1.1))
        contrast(var(--fab-logo-contrast))
        saturate(var(--fab-logo-saturate))
        drop-shadow(0 0 3px rgba(255, 255, 255, 0.65));
    }
    button:disabled {
      opacity: 0.65;
      cursor: wait;
    }
    button:disabled img {
      filter: brightness(0.95) contrast(0.95);
    }
  `;

export const FAB_HINT_TEXT = "Proofread me";
