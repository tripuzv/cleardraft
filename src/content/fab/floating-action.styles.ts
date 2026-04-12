export const FLOATING_ACTION_SHADOW_STYLES = `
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
