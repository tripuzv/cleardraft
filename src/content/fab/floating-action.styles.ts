/**
 * FAB look is entirely CSS (transparent SVG + button fill + filters).
 * Edit the custom properties on `button` to tune color and logo “lightness”.
 */
export const FLOATING_ACTION_SHADOW_STYLES = `
    * { box-sizing: border-box; }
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
      box-shadow: 0 2px 10px rgba(0,0,0,0.28);

      /* Tunable */
      --fab-bg: #6b7cff;
      --fab-bg-hover: #7d8fff;
      --fab-logo-brightness: 1.22;
      --fab-logo-contrast: 1.06;
      --fab-logo-saturate: 1.12;
      --fab-logo-glow:0 0 2px rgba(255, 255, 255, 0.55);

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
