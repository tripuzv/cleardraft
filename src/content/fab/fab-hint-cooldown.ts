const STORAGE_KEY = "cleardraft:fabHintLastShownMs";

export const FAB_HINT_COOLDOWN_MS = 60 * 60 * 1000;

export async function shouldOfferFabHint(): Promise<boolean> {
	try {
		const bag = await chrome.storage.local.get(STORAGE_KEY);
		const v = bag[STORAGE_KEY];
		const last =
			typeof v === "number" && Number.isFinite(v) ? v : null;
		if (last === null) return true;
		return Date.now() - last >= FAB_HINT_COOLDOWN_MS;
	} catch {
		return true;
	}
}

export async function recordFabHintShown(): Promise<void> {
	try {
		await chrome.storage.local.set({ [STORAGE_KEY]: Date.now() });
	} catch {
		/* ignore */
	}
}
