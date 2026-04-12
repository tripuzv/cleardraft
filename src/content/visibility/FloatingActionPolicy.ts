/**
 * Controls global FAB visibility policy (feature flag + result modal obscuring the page).
 */
export class FloatingActionPolicy {
	private floatingActionGloballyEnabled = true;

	private resultOverlayOpen = false;

	setGloballyEnabled(enabled: boolean): void {
		this.floatingActionGloballyEnabled = enabled;
	}

	isGloballyEnabled(): boolean {
		return this.floatingActionGloballyEnabled;
	}

	setResultOverlayOpen(open: boolean): void {
		this.resultOverlayOpen = open;
	}

	isResultOverlayOpen(): boolean {
		return this.resultOverlayOpen;
	}

	/**
	 * Whether the FAB may be visible (policy only — not field eligibility).
	 */
	shouldShowFloatingButton(): boolean {
		if (!this.floatingActionGloballyEnabled) return false;
		if (this.resultOverlayOpen) return false;
		return true;
	}

	shouldActivateOnEditableFocus(): boolean {
		return this.shouldShowFloatingButton();
	}
}
