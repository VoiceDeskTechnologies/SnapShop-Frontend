export interface DemoProduct {
  id: string;
  name: string;
  priceCents: number;
  category: 'living' | 'table';
  image: string;
  description: string;
  material: string;
}

export const ORIGIN_PRODUCTS: DemoProduct[] = [
  { id: 'stoneware-vase', name: 'Stoneware vase', priceCents: 4800, category: 'living', image: '/theme-assets/origin-vase-photo.webp', description: 'A quietly sculptural vessel with a warm, textured finish.', material: 'Stoneware with a natural, textured finish.' },
  { id: 'linen-throw', name: 'Woven linen throw', priceCents: 6800, category: 'living', image: '/theme-assets/origin-linen-photo.webp', description: 'A soft, naturally textured layer for slow mornings.', material: 'Woven linen in a warm, neutral tone.' },
  { id: 'glass-carafe', name: 'Everyday glass carafe', priceCents: 3600, category: 'table', image: '/theme-assets/origin-carafe-photo.webp', description: 'A simple, generous shape for the everyday table.', material: 'Clear glass with a softly curved silhouette.' },
  { id: 'serving-bowl', name: 'Clay serving bowl', priceCents: 4200, category: 'table', image: '/theme-assets/origin-bowl-photo.webp', description: 'A softly rounded centrepiece for sharing meals.', material: 'Earth-toned clay with a tactile finish.' },
];

export function searchDemoProducts(products: DemoProduct[], query: string): DemoProduct[] {
  const search = query.trim().toLocaleLowerCase();
  return products.filter((product) => `${product.name} ${product.description}`.toLocaleLowerCase().includes(search));
}

export function changeDemoQuantity(cart: Record<string, number>, productId: string, delta: number): Record<string, number> {
  const quantity = Math.max(0, (cart[productId] ?? 0) + delta);
  const next = { ...cart };
  if (quantity === 0) delete next[productId];
  else next[productId] = quantity;
  return next;
}
