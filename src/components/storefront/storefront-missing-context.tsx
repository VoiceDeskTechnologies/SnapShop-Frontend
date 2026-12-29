'use client';

import { createContext, useContext, type ReactNode } from 'react';

const MissingPage = createContext<ReactNode>(null);

export function StorefrontMissingPageProvider({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  return <MissingPage.Provider value={fallback}>{children}</MissingPage.Provider>;
}

export function useStorefrontMissingPage() {
  return useContext(MissingPage);
}
