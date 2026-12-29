import type { CSSProperties, ReactNode } from 'react';
import type { StorefrontAppearance } from '@/lib/hyperion';
import { resolveStorefrontColorScheme } from '@/lib/storefront-color-schemes';
import type { PagePresentation } from '@/lib/storefront-page-layout';

const widths = { narrow: '52rem', wide: '85rem', full: '100%' };
const spacings = { compact: '1rem', roomy: 'clamp(2.5rem, 6vw, 6rem)' };

export function checkoutPageColors(value: PagePresentation | undefined, appearance: StorefrontAppearance | undefined) {
  const scheme = resolveStorefrontColorScheme(value?.scheme, appearance?.colorSchemes);
  return scheme ? { background: scheme.background, accent: scheme.accent, text: scheme.text } : {};
}

export function PagePresentationFrame({ value, appearance, children }: {
  value?: PagePresentation; appearance?: StorefrontAppearance; children: ReactNode;
}) {
  if (!value || !Object.values(value).some(Boolean)) return children;
  const scheme = resolveStorefrontColorScheme(value.scheme, appearance?.colorSchemes);
  const style = {
    '--page-background': scheme?.background,
    '--page-text': scheme?.text,
    '--page-accent': scheme?.accent,
    '--page-button-text': scheme?.buttonText,
    '--page-width': value.width ? widths[value.width] : undefined,
    '--page-spacing': value.spacing ? spacings[value.spacing] : undefined,
  } as CSSProperties;
  return <div className="ssc-page-presentation" style={style} data-alignment={value.alignment} data-page-scheme={scheme ? true : undefined}
    data-page-width={value.width} data-page-spacing={value.spacing} data-product-gallery={value.gallery}>
    {value.intro && <p className="ssc-page-intro">{value.intro}</p>}
    {children}
  </div>;
}
