import { useSyncExternalStore } from 'react';
import type { ThemeStudio } from '@snapshop/theme-contract';
import { storefrontThemeStrings } from './theme-studio';

const subscribe = () => () => {};
const browserLocale = () => navigator.language;
const defaultLocale = () => 'en';

export function useStorefrontThemeStrings(translations?: ThemeStudio['translations'], locale?: string) {
  const detected = useSyncExternalStore(subscribe, browserLocale, defaultLocale);
  return storefrontThemeStrings(translations, locale ?? detected);
}
