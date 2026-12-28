<<<<<<< HEAD
export const hyperionLayouts = [
  { value: 'home-1', label: 'Home 1 · Signal', description: 'A focused split hero and product grid.' },
  { value: 'home-2', label: 'Home 2 · Circuit', description: 'A centered, immersive introduction and catalogue.' },
  { value: 'home-3', label: 'Home 3 · Pulse', description: 'A bold editorial hero and featured product.' },
] as const;

export type HyperionLayout = (typeof hyperionLayouts)[number]['value'];
// New storefront themes are added here and render through StorefrontCanvas and
// the shared storefront section contract.
export const installableThemeSlugs = ['fashion-snapshop'] as const;
const legacyThemeSlugs = [
  'fashion-snapshop', 'origin', 'mode', 'glow', 'techline', 'haven', 'freshmart', 'luxe', 'active', 'pixel', 'bloom', 'urban', 'craft',
  'vogue', 'monochrome', 'skinlab', 'sneakerhead', 'electron', 'casa', 'velocity', 'aurelia', 'nexus', 'noir', 'impact', 'atelier',
  'dynasty', 'hyperion', 'obsession', 'infinity', 'luxious', 'atelier-beauty', 'paperform', 'freshmarket', 'kaira', 'furni', 'gymlife',
  'tailstore', 'electro', 'sarab', 'frozenyogurtshop', 'logistica', 'stylish',
] as const;
export type StorefrontTheme = (typeof legacyThemeSlugs)[number];
export type LegacyStorefrontTheme = Exclude<StorefrontTheme, 'fashion-snapshop' | 'hyperion'>;
export type EditorialTheme = 'luxious' | 'atelier-beauty';
export type IntegratedTheme = 'techline' | 'paperform' | 'haven' | 'freshmarket';
export const fashionLayouts = [
  { value: 'editorial-luxe', label: 'Editorial Luxe' },
  { value: 'bold-streetwear', label: 'Bold Streetwear' },
  { value: 'modern-boutique', label: 'Modern Boutique' },
] as const;
export type FashionLayout = (typeof fashionLayouts)[number]['value'];
export type StorefrontDesign = { theme: 'default' } | { theme: 'hyperion'; layout: HyperionLayout } | { theme: 'fashion-snapshop'; layout: FashionLayout } | { theme: Exclude<StorefrontTheme, 'hyperion' | 'fashion-snapshop'> };
export interface StorefrontColorScheme {
  id: string;
  name: string;
  background: string;
  text: string;
  accent: string;
  buttonText: string;
}
export interface StorefrontAppearance {
  colorSchemes?: StorefrontColorScheme[];
  headingFont: 'serif' | 'sans' | 'display' | 'grotesk' | 'rounded' | 'mono';
  bodyFont: 'sans' | 'serif' | 'rounded' | 'mono';
  bodySize: number;
  headingScale: number;
  textColor: string;
  backgroundColor: string;
  accentColor: string;
  buttonTextColor: string;
  buttonStyle: 'solid' | 'outline' | 'pill';
  buttonRadius: number;
  headerLayout: 'logo-left' | 'logo-center' | 'stacked';
  headerHeight: number;
  headerBorder: boolean;
  showSearch: boolean;
  showBag: boolean;
  showAccount: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  logoWidth?: number;
  mobileLogoUrl?: string;
  faviconUrl?: string;
  pageWidth?: number;
  gridGap?: number;
  sectionSpacing?: number;
  buttonBorder?: number;
  cardRadius?: number;
  cardShadow?: number;
  cardAspectRatio?: 'adapt' | 'portrait' | 'square';
  quickAdd?: boolean;
  hoverZoom?: boolean;
  showCurrencyCode?: boolean;
  customCss?: string;
  predictiveSearch?: boolean;
  searchShowVendor?: boolean;
  searchShowPrice?: boolean;
}
export const defaultStorefrontAppearance: StorefrontAppearance = {
  headingFont: 'serif', bodyFont: 'sans', bodySize: 14, headingScale: 100,
  textColor: '#211b19', backgroundColor: '#fffafa', accentColor: '#fa806b', buttonTextColor: '#211715', buttonStyle: 'solid', buttonRadius: 4,
  headerLayout: 'logo-left', headerHeight: 72, headerBorder: true, showSearch: true, showBag: true, showAccount: true,
};

export function isInstallableTheme(value: string): value is StorefrontTheme {
  return (installableThemeSlugs as readonly string[]).includes(value);
}

export function isHyperionLayout(value: string): value is HyperionLayout {
  return hyperionLayouts.some((layout) => layout.value === value);
}

export function isFashionLayout(value: string): value is FashionLayout {
  return fashionLayouts.some((layout) => layout.value === value);
}

export function isEditorialTheme(value: string): value is EditorialTheme {
  return value === 'luxious' || value === 'atelier-beauty';
}

export function isIntegratedTheme(value: string): value is IntegratedTheme {
  return value === 'techline' || value === 'paperform' || value === 'haven' || value === 'freshmarket';
}

export function storefrontThemeClass(theme?: string) {
  void theme;
  return 'storefront-theme-fashion-snapshop';
}
=======
export const hyperionLayouts = [
  { value: 'home-1', label: 'Home 1 · Signal', description: 'A focused split hero and product grid.' },
  { value: 'home-2', label: 'Home 2 · Circuit', description: 'A centered, immersive introduction and catalogue.' },
  { value: 'home-3', label: 'Home 3 · Pulse', description: 'A bold editorial hero and featured product.' },
] as const;

export type HyperionLayout = (typeof hyperionLayouts)[number]['value'];
// New storefront themes are added here and render through StorefrontCanvas and
// the shared storefront section contract.
export const installableThemeSlugs = ['fashion-snapshop'] as const;
const legacyThemeSlugs = [
  'fashion-snapshop', 'origin', 'mode', 'glow', 'techline', 'haven', 'freshmart', 'luxe', 'active', 'pixel', 'bloom', 'urban', 'craft',
  'vogue', 'monochrome', 'skinlab', 'sneakerhead', 'electron', 'casa', 'velocity', 'aurelia', 'nexus', 'noir', 'impact', 'atelier',
  'dynasty', 'hyperion', 'obsession', 'infinity', 'luxious', 'atelier-beauty', 'paperform', 'freshmarket', 'kaira', 'furni', 'gymlife',
  'tailstore', 'electro', 'sarab', 'frozenyogurtshop', 'logistica', 'stylish',
] as const;
export type StorefrontTheme = (typeof legacyThemeSlugs)[number];
export type LegacyStorefrontTheme = Exclude<StorefrontTheme, 'fashion-snapshop' | 'hyperion'>;
export type EditorialTheme = 'luxious' | 'atelier-beauty';
export type IntegratedTheme = 'techline' | 'paperform' | 'haven' | 'freshmarket';
export const fashionLayouts = [
  { value: 'editorial-luxe', label: 'Editorial Luxe' },
  { value: 'bold-streetwear', label: 'Bold Streetwear' },
  { value: 'modern-boutique', label: 'Modern Boutique' },
] as const;
export type FashionLayout = (typeof fashionLayouts)[number]['value'];
export type StorefrontDesign = { theme: 'default' } | { theme: 'hyperion'; layout: HyperionLayout } | { theme: 'fashion-snapshop'; layout: FashionLayout } | { theme: Exclude<StorefrontTheme, 'hyperion' | 'fashion-snapshop'> };
export interface StorefrontColorScheme {
  id: string;
  name: string;
  background: string;
  text: string;
  accent: string;
  buttonText: string;
}
export interface StorefrontAppearance {
  colorSchemes?: StorefrontColorScheme[];
  headingFont: 'serif' | 'sans' | 'display' | 'grotesk' | 'rounded' | 'mono';
  bodyFont: 'sans' | 'serif' | 'rounded' | 'mono';
  bodySize: number;
  headingScale: number;
  textColor: string;
  backgroundColor: string;
  accentColor: string;
  buttonTextColor: string;
  buttonStyle: 'solid' | 'outline' | 'pill';
  buttonRadius: number;
  headerLayout: 'logo-left' | 'logo-center' | 'stacked';
  headerHeight: number;
  headerBorder: boolean;
  showSearch: boolean;
  showBag: boolean;
  showAccount: boolean;
  letterSpacing?: number;
  lineHeight?: number;
  logoWidth?: number;
  mobileLogoUrl?: string;
  faviconUrl?: string;
  pageWidth?: number;
  gridGap?: number;
  sectionSpacing?: number;
  buttonBorder?: number;
  cardRadius?: number;
  cardShadow?: number;
  cardAspectRatio?: 'adapt' | 'portrait' | 'square';
  quickAdd?: boolean;
  hoverZoom?: boolean;
  showCurrencyCode?: boolean;
  customCss?: string;
  predictiveSearch?: boolean;
  searchShowVendor?: boolean;
  searchShowPrice?: boolean;
}
export const defaultStorefrontAppearance: StorefrontAppearance = {
  headingFont: 'serif', bodyFont: 'sans', bodySize: 14, headingScale: 100,
  textColor: '#211b19', backgroundColor: '#fffafa', accentColor: '#fa806b', buttonTextColor: '#211715', buttonStyle: 'solid', buttonRadius: 4,
  headerLayout: 'logo-left', headerHeight: 72, headerBorder: true, showSearch: true, showBag: true, showAccount: true,
};

export function isInstallableTheme(value: string): value is StorefrontTheme {
  return (installableThemeSlugs as readonly string[]).includes(value);
}

export function isHyperionLayout(value: string): value is HyperionLayout {
  return hyperionLayouts.some((layout) => layout.value === value);
}

export function isFashionLayout(value: string): value is FashionLayout {
  return fashionLayouts.some((layout) => layout.value === value);
}

export function isEditorialTheme(value: string): value is EditorialTheme {
  return value === 'luxious' || value === 'atelier-beauty';
}

export function isIntegratedTheme(value: string): value is IntegratedTheme {
  return value === 'techline' || value === 'paperform' || value === 'haven' || value === 'freshmarket';
}

export function storefrontThemeClass(theme?: string) {
  void theme;
  return 'storefront-theme-fashion-snapshop';
}
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
