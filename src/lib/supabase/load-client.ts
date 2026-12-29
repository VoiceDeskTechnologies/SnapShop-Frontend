'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

export function useAuthFormReady() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

// Start downloading the auth SDK while the visitor fills in the form.
// Submitting via autofill or keyboard also works without a prior focus event.
export function preloadAuth() {
  void import('./client').catch(() => undefined);
}

export async function loadAuthClient() {
  try {
    const { createSupabaseBrowser } = await import('./client');
    return createSupabaseBrowser();
  } catch {
    return null;
  }
}
