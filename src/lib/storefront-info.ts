export const storefrontInfoPages = {
  '/about': { handle: 'about', kind: 'page', title: 'About us' },
  '/faq': { handle: 'faq', kind: 'page', title: 'Frequently asked questions' },
  '/contact': { handle: 'contact-information', kind: 'policy', title: 'Contact' },
  '/privacy': { handle: 'privacy-policy', kind: 'policy', title: 'Privacy policy' },
  '/returns': { handle: 'refund-policy', kind: 'policy', title: 'Returns and refunds' },
  '/terms': { handle: 'terms-of-service', kind: 'policy', title: 'Terms of service' },
} as const;

export function getStorefrontInfoPage(path: string) {
  return Object.entries(storefrontInfoPages).find(([key]) => key === path)?.[1];
}
