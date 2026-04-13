# ClearDraft

**Proofread anywhere you write** — a browser extension that brings Grammarly-style assistance to text fields and selections, powered by **your** [Amazon Bedrock](https://aws.amazon.com/bedrock/) or [OpenAI](https://openai.com/) API keys. No middleman server: requests go straight from your browser to the provider you configure.

**Author:** [Vitalii Trypuz](https://github.com/tripuzv) · `bazooka.coder`

## Install

**Chrome:** [Chrome Web Store — ClearDraft](https://chromewebstore.google.com/detail/cleardraft/PLACEHOLDER_ITEM_ID)

*Before publishing, replace `PLACEHOLDER_ITEM_ID` with your real item ID from the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). Until the listing is live, install from source — see [Development](#development).*

<p align="center">
  <!-- Screenshot: hero — FAB + popover on a textarea (light UI) -->
  <img src="docs/screenshots/hero.png" alt="ClearDraft proofreading a textarea" width="720" />
</p>

---

## Why ClearDraft?

- **Bring-your-own-key (BYOK)** — API keys and settings live in `chrome.storage.local` on **your** machine only.
- **Works where you type** — floating action on eligible inputs, plus **right-click → Proofread with ClearDraft** on any selected text.
- **Transparent edits** — review changes in a **Grammarly-style popover** with an inline **diff** (strikethrough / emphasis) built with `diff-match-patch`.
- **English variants** — American, British, or Australian English in the proofreading prompt.
- **Open source** — inspect the code, fork it, extend it.

---

## How it works

### 1. Floating button (FAB)

When you focus an eligible field (e.g. `<textarea>`, text `<input>`, many `contenteditable` regions), ClearDraft shows a small floating control. Eligibility follows sensible rules (form context, minimum text length, etc.) so the button does not spam every pixel on the page.

<!-- Screenshot: FAB bottom-right of a focused textarea -->
<p align="center"><img src="docs/screenshots/fab-field.png" alt="FAB anchored to a text field" width="560" /></p>

While you **type**, the FAB **hides** and **reappears 1 second after you stop typing**, so the UI stays calm during composition.

### 2. Proofread flow

1. You trigger proofread from the **FAB** or the **context menu** (selected text).
2. The **background** script reads your saved settings and calls **Bedrock** or **OpenAI** with the proofreading system prompt (locale + strict “proofread only, no chat” instructions).
3. The **revised text** is shown in a **popover** next to the field (or centered for context-menu-only flows). You can **Accept** (apply to the field), **Copy**, or **Dismiss**.
4. If the model returns **no changes**, you get a short **“all good”** message instead of a pointless diff.

<!-- Screenshot: popover with diff (strikethrough + bold inserts) -->
<p align="center"><img src="docs/screenshots/popover-diff.png" alt="Review suggestion popover with inline diff" width="420" /></p>

### 3. Popup & settings

- **Extension popup** — paste text, proofread, copy the result; quick link to settings.
- **Options page** — choose **Bedrock** or **OpenAI**, store API key / region / model, pick **English style** (US / UK / AU). Saving runs a **quick connection check** before writing to storage; only the **active** provider’s credentials are updated (the other provider’s saved key is left intact).

<!-- Screenshot: options page with provider cards -->
<p align="center"><img src="docs/screenshots/settings.png" alt="ClearDraft settings — provider and English style" width="560" /></p>

### 4. Tech shape (high level)

| Piece | Role |
|--------|------|
| **WXT** + **Vite** | Extension build (MV3), content/background/options/popup entrypoints |
| **Content script** | Eligibility, FAB shadow DOM, overlay popover shadow DOM, messaging to background for proofread |
| **Background** | Context menu, proofread orchestration, `chrome.storage`-backed settings |
| **AWS Bedrock Runtime** | Converse API for proofreading when Bedrock is selected |
| **OpenAI HTTP API** | Chat Completions when OpenAI is selected |

---

## Privacy & data

ClearDraft is built on a simple rule: **your words and your keys stay yours.**

- **No ClearDraft server** — the extension talks **only** to **Amazon Bedrock** and/or **OpenAI** using credentials you enter.
- **No analytics, no telemetry** — we do not collect usage, content, or keys.
- **Local storage only** — settings (including API keys) are stored in **`chrome.storage.local`** for your browser profile. We do not sync them to our infrastructure (we don’t have one for this).
- **Proofread payloads** are sent **directly to your chosen provider** under their terms and retention policies.

You are responsible for how you use API keys and for compliance with your provider’s acceptable use policy.

---

## Important dependencies

| Library | Why it matters |
|---------|----------------|
| **[WXT](https://wxt.dev/)** | Modern Chrome extension framework (MV3), dev server, zip packaging |
| **[TypeScript](https://www.typescriptlang.org/)** | Typed codebase |
| **[Zod](https://zod.dev/)** | Validated extension settings schema |
| **[AWS SDK — Bedrock Runtime](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/client/bedrock-runtime/)** | `Converse` calls for Bedrock models |
| **[diff-match-patch](https://github.com/google/diff-match-patch)** | Semantic diff for the review popover |

Network access is used only to reach **HTTPS APIs** you configure (and normal web pages for the content script). There is no hidden third-party analytics SDK in `package.json`.

---

## Development

```bash
pnpm install
pnpm dev # watch + load unpacked from .output
pnpm build    # production build → .output/chrome-mv3
pnpm zip      # distributable zip
```

Load the unpacked extension from `.output/chrome-mv3` (or your WXT output dir) in `chrome://extensions` with Developer mode enabled.

---

## Roadmap

- **Desktop apps (macOS & Windows)** — same BYOK proofreading approach outside the browser: system-wide or per-app text workflows, aligned with this extension’s mental model.
- **Optional hosted tier (paid)** — a future **managed** offering where you could use **our** API capacity instead of bringing your own key. The **open source** extension with **BYOK** will remain **public and free**; hosted would be **optional** for people who prefer not to manage keys or quotas.

Ideas, issues, and PRs are welcome.

---

## Screenshots checklist

Add your images under `docs/screenshots/` (create the folder if needed):

| File | Suggested content |
|------|-------------------|
| `hero.png` | FAB + popover in one frame |
| `fab-field.png` | FAB on a focused field |
| `popover-diff.png` | Popover with visible diff |
| `options.png` | Settings / provider / English style |

---

## License

[MIT](LICENSE) — use, modify, and distribute freely; attribution and license text must stay with copies. This covers **this repository’s code only**; your use of **Bedrock / OpenAI** is under their terms and your account.

---

<p align="center">
  <strong>ClearDraft</strong> — polish your words, keep your keys.<br />
  <sub><a href="https://github.com/tripuzv">Vitalii Trypuz</a> · bazooka.coder</sub>
</p>
