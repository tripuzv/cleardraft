# Chrome Web Store Release Checklist

## 1) Build release artifact

```bash
pnpm install
pnpm build
pnpm zip
```

Upload the generated zip from `.output/`.

## 2) Listing fields

- Name: `ClearDraft`
- Short description: `Proofread selected text with your own Bedrock or OpenAI key.`
- Category: `Productivity`
- Language: `English` (add more if localized)

## 3) Required links and docs

- Privacy policy URL: publish `PRIVACY.md` using GitHub Pages or a public gist/page.
- Website/support: GitHub repo URL.

## 4) Store assets

- Extension icons: already in `public/cleardraft-icon-{16,32,48,128}.png`
- Screenshots: use `docs/screenshots/*.png`
- Optional promo images as requested by dashboard.

## 5) Privacy practices form

Declare:
- User data: text entered by user for proofreading.
- Data usage: core functionality only.
- No sale of personal data.
- Data sent to third-party processors (OpenAI/AWS Bedrock) chosen by user.

## 6) Final checks before submit

- Extension runs with unpacked build.
- Context-menu proofreading works.
- FAB appears on supported text fields/editors.
- Options Save verifies active provider successfully.
