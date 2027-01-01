import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import './platform-presentation.css';
import '@/components/storefront/storefront-canvas.css';
import '@/components/storefront/storefront-canvas-enhancements.css';
import '@/components/storefront/storefront-themes.css';
import '@/components/storefront/storefront-theme-personalities.css';
import '@/components/storefront/catalog-themes.css';
import '@/components/storefront/integrated-themes.css';
import '@/components/theme-demo/shopping-bag.css';
import '@/themes/shared/product/product.css';
import '@/themes/shared/footer.css';
import './responsive.css';

export const metadata: Metadata = {
  title: { default: 'KwikPages', template: '%s · KwikPages' },
  description: 'Build, launch and grow your business with KwikPages.',
  openGraph: { siteName: 'KwikPages' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
