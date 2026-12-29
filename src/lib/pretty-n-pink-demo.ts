export interface PrettyNpinkDemoProduct {
  handle: string;
  title: string;
  priceCents: number;
  category: string;
  categoryTitle: string;
  image: string;
  imageAlt: string;
}

const image = (photo: string) => `/theme-assets/pretty-n-pink/${photo}.jpg`;

export const prettyNpinkDemoProducts: PrettyNpinkDemoProduct[] = [
  { handle: 'cutout-bodycon-dress', title: 'Cutout Bodycon Dress', priceCents: 4900, category: 'dresses', categoryTitle: 'Dresses', image: image('photo-1539109136881-3be0616acf4b'), imageAlt: 'Model wearing a black evening dress' },
  { handle: 'ruched-two-piece-set', title: 'Ruched Two Piece Set', priceCents: 5900, category: 'sets', categoryTitle: 'Matching Sets', image: image('photo-1539109136881-3be0616acf4b'), imageAlt: 'Model wearing a modern two piece outfit' },
  { handle: 'satin-night-out-dress', title: 'Satin Night Out Dress', priceCents: 6800, category: 'dresses', categoryTitle: 'Dresses', image: image('photo-1566174053879-31528523f8ae'), imageAlt: 'Fashion model in a satin dress' },
  { handle: 'ribbed-square-neck-top', title: 'Ribbed Square Neck Top', priceCents: 3200, category: 'tops', categoryTitle: 'Tops', image: image('photo-1483985988355-763728e1935b'), imageAlt: 'Young adult fashion look in a city setting' },
  { handle: 'oversized-street-tee', title: 'Oversized Street Tee', priceCents: 2900, category: 'tops', categoryTitle: 'Tops', image: image('photo-1618354691373-d851c5c3a990'), imageAlt: 'Black T-shirt' },
  { handle: 'wide-leg-denim', title: 'Wide Leg Denim', priceCents: 6400, category: 'bottoms', categoryTitle: 'Bottoms', image: image('photo-1541099649105-f69ad21f3246'), imageAlt: 'Wide leg denim outfit' },
  { handle: 'cargo-mini-skirt', title: 'Cargo Mini Skirt', priceCents: 4200, category: 'bottoms', categoryTitle: 'Bottoms', image: image('photo-1583496661160-fb5886a0aaaa'), imageAlt: 'Model wearing a modern mini skirt' },
  { handle: 'oversized-varsity-jacket', title: 'Oversized Varsity Jacket', priceCents: 7900, category: 'outerwear', categoryTitle: 'Outerwear', image: image('photo-1551028719-00167b16eac5'), imageAlt: 'Statement streetwear jacket' },
  { handle: 'everyday-court-sneakers', title: 'Everyday Court Sneakers', priceCents: 8900, category: 'shoes', categoryTitle: 'Shoes', image: image('photo-1542291026-7eec264c27ff'), imageAlt: 'Red and white fashion sneakers' },
  { handle: 'mini-shoulder-bag', title: 'Mini Shoulder Bag', priceCents: 5400, category: 'accessories', categoryTitle: 'Accessories', image: image('photo-1584917865442-de89df76afd3'), imageAlt: 'Mini shoulder bag accessory' },
  { handle: 'mens-relaxed-hoodie', title: 'Relaxed Fit Hoodie', priceCents: 6400, category: 'menswear', categoryTitle: 'Menswear', image: image('photo-1551028719-00167b16eac5'), imageAlt: 'Man wearing an oversized streetwear hoodie' },
  { handle: 'mens-night-out-shirt', title: 'Night Out Button Up', priceCents: 5600, category: 'menswear', categoryTitle: 'Menswear', image: image('photo-1618354691373-d851c5c3a990'), imageAlt: 'Modern mens fashion look' },
];

function demoCollection(handle: string, title: string, products: PrettyNpinkDemoProduct[]) {
  return {
    handle, title, image: products[0]!.image, imageAlt: products[0]!.imageAlt,
    count: products.length, products: products.map(product => product.handle),
  };
}

const categories = new Map(prettyNpinkDemoProducts.map(product => [product.category, product.categoryTitle]));
export const prettyNpinkDemoCollections = [
  demoCollection('women', 'Women', prettyNpinkDemoProducts.filter(product => product.category !== 'menswear')),
  demoCollection('men', 'Men', prettyNpinkDemoProducts.filter(product => product.category === 'menswear')),
  ...Array.from(categories, ([handle, title]) =>
    demoCollection(handle, title, prettyNpinkDemoProducts.filter(product => product.category === handle))),
];
