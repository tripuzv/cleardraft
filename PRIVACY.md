# Privacy Policy

Last updated: 2026-04-14

ClearDraft is a browser extension for proofreading text with your own model provider credentials.

## What data the extension processes

- Text you explicitly submit for proofreading (selected text, popup text, or text from supported editors).
- Provider settings you enter (API key, region/model, active provider, English variant).

## Where data is stored

- Settings are stored locally in `chrome.storage.local` in your browser profile.
- ClearDraft does not operate a backend server and does not copy settings to developer infrastructure.

## Where data is sent

- Proofreading requests are sent directly from your browser to:
  - Amazon Bedrock API, or
  - OpenAI API
  depending on your selected provider.

## What is not collected

- No analytics or telemetry.
- No user accounts.
- No sale of personal data.

## Data retention

- Local settings remain in your browser profile until you remove them or uninstall the extension.
- Request/response retention by model providers is governed by their own policies.

## Contact

- Maintainer: Vitalii Trypuz (`bazooka.coder`)
- GitHub: https://github.com/tripuzv
