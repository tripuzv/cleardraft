/** Public surface for content-script domain logic (import from `src/content/...`). */
export { ClearDraftContentApp } from "./ClearDraftContentApp";
export { DEFAULT_CONTENT_HOST_IDS } from "./constants/content-hosts";
export { EditableField } from "./field/EditableField";
export { InputEligibilityEvaluator } from "./eligibility/InputEligibilityEvaluator";
export * from "./eligibility/input-eligibility.constants";
export { ContentProofreadClient } from "./proofread/ContentProofreadClient";
export { FloatingActionButtonWidget } from "./fab/FloatingActionButtonWidget";
export { ResultOverlayModal } from "./overlay/ResultOverlayModal";
export { OverlayHtmlBuilder } from "./overlay/OverlayHtmlBuilder";
export { FloatingActionPolicy } from "./visibility/FloatingActionPolicy";
export type { ContentHostConfiguration } from "./types/content-hosts.types";
export type { InputEligibilityEvaluatorOptions } from "./types/eligibility.types";
export type { FloatingActionButtonWidgetDeps } from "./types/fab-widget.types";
export type { MountOverlayOptions } from "./types/overlay.types";
export type { ResultOverlayModalDeps } from "./types/overlay-modal.types";
export type { ContentProofreadResult } from "./types/proofread.types";
