export type StorefrontSectionType = 'announcement' | 'header' | 'menu' | 'hero' | 'slideshow' | 'featured-products' | 'collection-grid' | 'collection-list' | 'fashion-categories' | 'rich-text' | 'image-text' | 'video' | 'image-gallery' | 'benefits' | 'faq' | 'testimonials' | 'product-ratings' | 'promotional-banner' | 'logo-showcase' | 'socials' | 'footer';
import { commerceSlots } from '@snapshop/theme-contract';
import { moodTileDefinition } from './mood-tiles';
import { getDemoTheme } from './demo-themes';
export interface StorefrontSection {
  name?: string;
  id: string;
  type: StorefrontSectionType;
  enabled: boolean;
  settings: Record<string, string | number | boolean>;
  blocks?: StorefrontBlock[];
}
export interface StorefrontBlock { id: string; type: string; enabled: boolean; settings: Record<string, string | number | boolean> }

export const storefrontSectionTemplates: Record<StorefrontSectionType, readonly string[]> = {
  announcement: ['home','product','collection','cart','search','page','blog','article','contact','faq','about','404','policy'],
  header: ['home','product','collection','cart','search','page','blog','article','contact','faq','about','404','policy'],
  menu: ['home','page','product','collection','cart'],
  hero: ['home','product','collection','page','contact','faq','about','404'],
  slideshow: ['home','page'],
  'featured-products': ['home','product','collection','cart','page'],
  'collection-grid': ['home','collection','page'],
  'collection-list': ['home','collection','page'],
  'fashion-categories': ['home','page'],
  'rich-text': ['home','product','collection','page','article','contact','faq','about','404','policy'],
  'image-text': ['home','product','collection','page','article','about'],
  video: ['home','product','collection','page','article'],
  'image-gallery': ['home','product','collection','page','article'],
  benefits: ['home','product','collection','page'],
  faq: ['home','product','collection','page','faq'],
  testimonials: ['home','product','collection','page'],
  'product-ratings': ['product'],
  'promotional-banner': ['home','product','collection','cart','page'],
  'logo-showcase': ['home','page'],
  socials: ['home','page','article'],
  footer: ['home','product','collection','cart','search','page','blog','article','contact','faq','about','404','policy'],
};

export const storefrontSettingTypes = {
  text: 'text', textarea: 'textarea', color: 'color', checkbox: 'checkbox', number: 'number',
  select: 'select', image: 'image', video: 'video', url: 'url', products: 'product', collection: 'collection',
} as const;

const fieldTypes: Record<string, keyof typeof storefrontSettingTypes> = {
  background: 'color', color: 'color', showOnMobile: 'checkbox', sticky: 'checkbox',
  align: 'select', motion: 'select', height: 'number', speed: 'number', count: 'number', columns: 'number',
  imageUrl: 'image', images: 'image', imageUrls: 'image', logoUrl: 'image', posterUrl: 'image', videoUrl: 'video',
  buttonUrl: 'url', link: 'url', tag: 'text', slides: 'textarea', items: 'textarea', text: 'textarea',
};

export function getLegacyThemeContract(themeId: string, name: string, version: string, enabledSections: readonly StorefrontSectionType[]) {
  const supported = new Set(enabledSections);
  const sections = Object.fromEntries(storefrontSectionCatalog.filter((section) => supported.has(section.type)).map((section) => [section.type, {
    type: section.type,
    name: section.name,
    description: section.description,
    category: section.category,
    component: section.type,
    templates: [...storefrontSectionTemplates[section.type]],
    settings: Object.entries({
      ...section.settings,
      ...(['featured-products', 'collection-grid', 'collection-list'].includes(section.type)
        ? { swipeOnMobile: true } : {}),
      ...(!['header', 'footer'].includes(section.type)
        ? { showOnMobile: true, showOnTablet: true, showOnDesktop: true } : {}),
    }).map(([id, fallback]) => {
      const type = fieldTypes[id] ?? (typeof fallback === 'boolean' ? 'checkbox' : typeof fallback === 'number' ? 'number' : 'text');
      const setting: Record<string, unknown> = { id, label: id.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase()), type: storefrontSettingTypes[type], default: fallback, responsive: ['swipeOnMobile', 'showOnMobile', 'showOnTablet', 'showOnDesktop'].includes(id), dynamicSources: [] };
      if (type === 'select') setting.options = (id === 'motion' ? ['still','scroll'] : id === 'align' ? ['left','center','right'] : []).map((value) => ({ label: value[0]!.toUpperCase() + value.slice(1), value }));
      if (type === 'number') setting.validation = { min: id === 'height' ? 28 : id === 'speed' ? 1 : 0, max: id === 'columns' ? 6 : id === 'count' ? 100 : id === 'height' ? 2000 : 1000 };
      if (id === 'speed' && section.type === 'announcement') setting.visible_if = { setting: 'motion', equals: 'scroll' };
      if (type === 'image') setting.dynamicSources = ['store','product','collection','page'];
      return setting;
    }),
    blocks: section.type === 'fashion-categories' ? [moodTileDefinition]
      : section.type === 'menu' ? [{ type: 'link', name: 'Link', settings: [
      { id: 'label', label: 'Link label', type: 'text', default: 'New link' },
      { id: 'href', label: 'Destination', type: 'url', default: '/' },
    ], limit: { min: 0, max: 20 } }]
      : section.type === 'benefits' ? [{ type: 'benefit', name: 'Benefit', settings: [{ id: 'text', label: 'Benefit', type: 'text', default: 'A thoughtful detail' }], limit: { min: 0, max: 20 } }]
      : section.type === 'faq' ? [{ type: 'question', name: 'Question and answer', settings: [{ id: 'question', label: 'Question', type: 'text', default: 'What should customers know?' }, { id: 'answer', label: 'Answer', type: 'textarea', default: 'Add a helpful answer.' }], limit: { min: 0, max: 20 } }]
        : section.type === 'testimonials' ? [{ type: 'quote', name: 'Customer quote', settings: [{ id: 'quote', label: 'Quote', type: 'textarea', default: 'Share a customer quote.' }, { id: 'name', label: 'Customer name', type: 'text', default: 'Customer' }], limit: { min: 0, max: 20 } }]
          : [],
    defaults: section.settings,
    presets: [],
    responsive: true,
  }]));
  const templates = Object.fromEntries(['home','product','collection','cart','search','page','blog','article','contact','faq','about','404','customer-login','customer-register','customer-account','orders','policy','thank-you'].map((type) => [type, {
    type,
    name: ({ home:'Home page', product:'Product', collection:'Collection', cart:'Cart', search:'Search', page:'Page', blog:'Blog', article:'Article', contact:'Contact', faq:'FAQ', about:'About', '404':'Not found', 'customer-login':'Customer login', 'customer-register':'Customer register', 'customer-account':'Customer account', orders:'Orders', policy:'Policy', 'thank-you':'Thank you' } as Record<string,string>)[type],
    sections: [],
    groups: ['header','footer'],
    assignable: type === 'product' || type === 'collection',
  }]));
  for (const slot of commerceSlots) {
    templates[slot.key] = { ...templates[slot.type]!, name: slot.name, groups: [] };
  }
  return {
    schemaVersion: 1,
    theme: { id: themeId, name, version, editorContract: '1.x', description: '' },
    capabilities: { productTemplates: true, collectionTemplates: true, cartPresentation: ['page','drawer','popover'], appBlocks: false, appEmbeds: false, dynamicSources: [], customCss: false, responsiveOverrides: true },
    templates,
    sectionGroups: {
      header: { type: 'header', name: 'Header', sections: [], shared: true },
      footer: { type: 'footer', name: 'Footer', sections: [], shared: true },
    },
    sections,
    settings: [],
    presets: [],
    appSlots: [],
    requiredAssets: [],
  };
}

export function migrateLegacySections(sections: unknown, supportedSections: readonly StorefrontSectionType[]) {
  const supported = new Set(supportedSections);
  const warnings: string[] = [];
  const migrated = Array.isArray(sections) ? sections.flatMap((raw, index) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { warnings.push(`Section ${index + 1} was skipped because it is malformed.`); return []; }
    const item = raw as Record<string, unknown>;
    if (typeof item.type !== 'string' || !supported.has(item.type as StorefrontSectionType)) { warnings.push(`Section ${typeof item.type === 'string' ? item.type : index + 1} is preserved in the source but is not supported by this theme.`); return []; }
    const settings = item.settings && typeof item.settings === 'object' && !Array.isArray(item.settings) ? item.settings as Record<string, unknown> : {};
    return [{ id: typeof item.id === 'string' ? item.id : `legacy-${item.type}-${index}`, type: item.type, enabled: item.enabled !== false, settings, blocks: Array.isArray(item.blocks) ? item.blocks : [] }];
  }) : [];
  return { sections: migrated, warnings };
}

export const storefrontSectionCatalog: { type: StorefrontSectionType; name: string; category: string; description: string; settings: Record<string, string | number | boolean> }[] = [
  { type: 'announcement', name: 'Announcement bar', category: 'Header', description: 'Share a short store update at the top of the page.', settings: { text: 'Free shipping on orders over $100', link: '', background: '#ef8a6c', color: '#ffffff', motion: 'still', speed: 18, height: 42, align: 'center', showOnMobile: true } },
  { type: 'menu', name: 'Menu', category: 'Header', description: 'Add a swipeable navigation bar with custom links or your main menu.', settings: { useMainMenu: false, align: 'center', background: '#ffffff', color: '#202124' } },
  { type: 'header', name: 'Store header', category: 'Header', description: 'Show your store name and links to products and pages.', settings: { logoUrl: '', logoAlt: '', navAlignment: 'right', mobileAlignment: 'center', mobileMenuSide: 'left', background: '#ffffff', color: '#202124', sticky: false } },
  { type: 'hero', name: 'Image hero', category: 'Banner', description: 'Introduce your store with a headline, image, and call to action.', settings: { eyebrow: 'Welcome to our store', heading: 'A considered collection for everyday living', text: 'Discover pieces chosen with care.', buttonText: 'Explore products', buttonUrl: '#products', imageUrl: '', background: '#f2eae4', color: '#292521', align: 'left', height: 440 } },
  { type: 'slideshow', name: 'Slideshow', category: 'Banner', description: 'Rotate through campaign slides with images and links.', settings: { heading: 'Featured stories', slides: '' } },
  { type: 'featured-products', name: 'Featured products', category: 'Products', description: 'Display products from your active catalog.', settings: { heading: 'Featured products', count: 8, columns: 4, cardLayout: 'standard', alignment: 'left' } },
  { type: 'collection-grid', name: 'Products by tag', category: 'Products', description: 'Show active products that have a selected product tag.', settings: { heading: 'Shop this collection', tag: '', count: 8, columns: 4, cardLayout: 'standard', alignment: 'left' } },
  { type: 'collection-list', name: 'Product categories', category: 'Products', description: 'Link to collections derived from your active product tags.', settings: { heading: 'Shop by category', count: 6 } },
  { type: 'rich-text', name: 'Rich text', category: 'Content', description: 'Add a heading and supporting text to your page.', settings: { eyebrow: '', heading: 'Our story', text: 'Tell customers what makes your store special.', align: 'center', background: '#ffffff', color: '#202124' } },
  { type: 'image-text', name: 'Image with text', category: 'Content', description: 'Pair an image with a story or product detail.', settings: { heading: 'Made for the everyday', text: 'Share more about the details, materials, or people behind your products.', imageUrl: '', imageAlt: '', buttonText: '', buttonUrl: '', background: '#f7f4f1', color: '#202124' } },
  { type: 'video', name: 'Video', category: 'Content', description: 'Add a video from a public MP4 or WebM URL.', settings: { heading: 'Watch our story', text: '', videoUrl: '', posterUrl: '' } },
  { type: 'image-gallery', name: 'Image gallery', category: 'Content', description: 'Show a responsive gallery using public image URLs.', settings: { heading: 'Inspiration', images: '' } },
  { type: 'benefits', name: 'Benefits', category: 'Content', description: 'Highlight store benefits that matter to your customers.', settings: { heading: 'The details matter', items: '' } },
  { type: 'faq', name: 'FAQ', category: 'Content', description: 'Answer common questions with expandable items.', settings: { heading: 'Frequently asked questions', items: '' } },
  { type: 'testimonials', name: 'Testimonials', category: 'Marketing', description: 'Share customer quotes that you have permission to publish.', settings: { heading: 'Kind words', items: '' } },
  { type: 'product-ratings', name: 'Product ratings widget', category: 'Products', description: 'Show a star rating, review count and verified customer reviews on product pages. Paid plan feature.', settings: { rating: '4.9', reviewCount: 128, heading: 'Loved by the girls and guys', items: 'Even better in person | The fit is so good and the fabric feels amazing. | Verified buyer\nMy new favorite look | Easy to style, super flattering, and exactly what I wanted. | Verified buyer' } },
  { type: 'promotional-banner', name: 'Promotional banner', category: 'Marketing', description: 'Highlight a current promotion with a direct link.', settings: { eyebrow: 'A little something extra', heading: 'Discover what is new', text: '', buttonText: 'Shop now', buttonUrl: '#products', background: '#eee7df', color: '#242321' } },
  { type: 'fashion-categories', name: 'Fashion category tiles', category: 'Products', description: 'Show image-led women, men, accessories or footwear category links.', settings: { heading: 'Shop by category', items: '' } },
  { type: 'logo-showcase', name: 'As seen on marquee', category: 'Marketing', description: 'Show editable names or logo images in a still strip or moving marquee.', settings: { heading: 'As seen on', items: '', motion: 'scroll', speed: 24 } },
  { type: 'socials', name: 'Socials', category: 'Footer', description: 'Add your social profiles. These links appear in the storefront footer and branded marketing emails.', settings: { heading: 'Follow along', items: '' } },
  { type: 'footer', name: 'Store footer', category: 'Footer', description: 'Show store details, policy links, email signup and accepted payment methods.', settings: { heading: '', socialProfiles: '', paymentBrands: 'visa,mastercard,amex,paypal,apple-pay,google-pay', paymentAlignment: 'center', policyAlignment: 'left', newsletterHeading: 'Join our email list', newsletterText: 'Get first access to new drops and special offers.', newsletterAlignment: 'right', poweredByAlignment: 'right', showNewsletter: true, showPoweredBy: true } },
];

export type FashionLayoutPreset = 'editorial-luxe' | 'bold-streetwear' | 'modern-boutique';
const fashionPhotos = {
  campaign: '/theme-assets/pretty-n-pink/photo-1529139574466-a303027c1d8b.jpg',
  woman: '/theme-assets/pretty-n-pink/photo-1539109136881-3be0616acf4b.jpg',
  man: '/theme-assets/pretty-n-pink/photo-1618354691373-d851c5c3a990.jpg',
  bag: '/theme-assets/pretty-n-pink/photo-1548036328-c9fa89d128fa.jpg',
  shoe: '/theme-assets/pretty-n-pink/photo-1542291026-7eec264c27ff.jpg',
};

export function createFashionThemeSections(headline: string, description: string, layout: FashionLayoutPreset = 'bold-streetwear', announcement?: { text: string; motion: 'still' | 'scroll' }): StorefrontSection[] {
  const section = (type: StorefrontSectionType, id: string, settings: Record<string, string | number | boolean> = {}): StorefrontSection => {
    const template = storefrontSectionCatalog.find((item) => item.type === type)!;
    return { id, type, enabled: true, settings: { ...template.settings, ...settings } };
  };
  const isLuxe = layout === 'editorial-luxe';
  const isStreetwear = layout === 'bold-streetwear';
  const ink = isLuxe ? '#211b1a' : '#181616';
  const paper = isLuxe ? '#f8f4f1' : '#fffafa';
  const categoryItems = [
    `Women | ${fashionPhotos.woman} | women`,
    `Men | ${fashionPhotos.man} | men`,
    `Accessories | ${fashionPhotos.bag} | accessories`,
    `Shoes | ${fashionPhotos.shoe} | shoes`,
  ].join('\n');
  const sections: StorefrontSection[] = [
    section('announcement', 'announcement-0', { text: announcement?.text || 'FREE SHIPPING ON ORDERS OVER $75  ·  SHOP THE NEW DROP', motion: announcement?.motion ?? 'still', background: ink, color: '#fff', height: 34 }),
    section('header', 'header-0', { background: paper, color: ink, sticky: true }),
    section('hero', 'hero-0', { eyebrow: isLuxe ? 'THE NEW SEASON' : 'PRETTY N’ PINK · THE NEW DROP', heading: headline || (isLuxe ? 'Dress like you mean it.' : 'Your look. Your rules.'), text: description || 'Main character energy, from day plans to after dark.', buttonText: 'Shop the collection', buttonUrl: '#products', imageUrl: isStreetwear ? fashionPhotos.man : fashionPhotos.campaign, background: '#251c1b', color: '#fff', height: isLuxe ? 690 : 620, align: 'left' }),
    section('fashion-categories', 'fashion-categories-0', { heading: isLuxe ? 'The collection, your way' : 'Shop your mood', items: categoryItems, background: paper, color: ink }),
  ];
  if (layout === 'modern-boutique') sections.push(section('logo-showcase', 'as-seen-on-0', { heading: 'As seen on', items: 'The Style Edit\nDaily Looks\nNew Season\nThe Fit List', motion: 'scroll', speed: 26, background: '#181616', color: '#fff' }));
  if (isLuxe) sections.push(section('image-text', 'menswear-story-0', { heading: 'Made to be noticed', text: 'Sharp layers, relaxed fits and the details that finish the look.', imageUrl: fashionPhotos.man, imageAlt: 'Menswear editorial campaign', buttonText: 'Shop menswear', buttonUrl: '#products', background: '#f2e2dd', color: ink }));
  sections.push(section('featured-products', 'new-arrivals-0', { heading: isLuxe ? 'The latest pieces' : 'New arrivals', count: 8, columns: 4, background: paper, color: ink }));
  if (isStreetwear) sections.push(section('image-text', 'campaign-bold-0', { heading: 'Get the look', text: 'Statement fits for every plan. Shop new-season pieces for her and him.', imageUrl: fashionPhotos.woman, imageAlt: 'Women’s streetwear campaign', buttonText: 'Explore the edit', buttonUrl: '#products', background: '#f6b0a2', color: ink }));
  if (layout === 'modern-boutique') sections.push(section('image-text', 'campaign-boutique-0', { heading: 'From day plans to after dark', text: 'Build a look that feels like you, with easy pieces and a little extra attitude.', imageUrl: fashionPhotos.woman, imageAlt: 'Pretty N’ Pink fashion campaign', buttonText: 'Shop the collection', buttonUrl: '#products', background: '#f6b0a2', color: ink }));
  sections.push(section('featured-products', 'best-sellers-0', { heading: isLuxe ? 'Bestsellers, beautifully' : 'Trending now', count: 8, columns: 4, background: paper, color: ink }));
  if (isStreetwear) sections.push(section('promotional-banner', 'sale-0', { eyebrow: 'DON’T WAIT ON YOUR SIZE', heading: 'The good stuff goes fast.', text: 'Meet your new favourites before everyone else does.', buttonText: 'Shop bestsellers', buttonUrl: '#products', background: ink, color: '#fff' }));
  sections.push(section('testimonials', 'reviews-0', { heading: 'Love notes from the girls and guys', background: '#fff1ee', color: ink }));
  sections.push(section('socials', 'socials-0', { heading: 'Your fit check lives here', items: 'instagram | https://www.instagram.com/' }));
  sections.push(section('footer', 'footer-0', { heading: 'Pretty N’ Pink · Fashion, your way.', background: ink, color: '#fff', paymentBrands: 'visa,mastercard,amex,paypal,apple-pay,google-pay', showPoweredBy: true }));
  return sections;
}

export function createIntegratedThemeSections(theme: 'techline' | 'paperform' | 'haven' | 'freshmarket', headline: string, description: string, announcement?: { text: string; motion: 'still' | 'scroll' }): StorefrontSection[] {
  const section = (type: StorefrontSectionType, id: string, settings: Record<string, string | number | boolean> = {}): StorefrontSection => {
    const template = storefrontSectionCatalog.find((item) => item.type === type)!;
    return { id, type, enabled: true, settings: { ...template.settings, ...settings } };
  };
  if (theme === 'haven') return [
    ...(announcement?.text ? [section('announcement', 'announcement-0', { text: announcement.text, motion: announcement.motion, background: '#292c25' })] : []),
    section('header', 'header-0'),
    section('hero', 'hero-0', { eyebrow: 'A considered home', heading: headline, text: description, buttonText: 'Explore the collection', background: '#f7f5f0', color: '#25251f', height: 600 }),
    section('collection-list', 'collection-list-0', { heading: 'Shop by space', count: 6 }),
    section('rich-text', 'intro-0', { eyebrow: 'Made for the everyday', heading: 'Make room for what matters.', text: '', align: 'center', background: '#f7f5f0' }),
    section('featured-products', 'featured-products-0', { heading: 'The considered edit', count: 8, columns: 4 }),
    section('image-text', 'story-0', { heading: 'Materials, form and feeling', text: '', background: '#eae6dd' }),
    section('footer', 'footer-0'),
  ];
  if (theme === 'freshmarket') return [
    ...(announcement?.text ? [section('announcement', 'announcement-0', { text: announcement.text, motion: announcement.motion, background: '#f4ad08', color: '#202019' })] : []),
    section('header', 'header-0'),
    section('hero', 'hero-0', { eyebrow: 'Good things for your table', heading: headline, text: description, buttonText: 'Shop the collection', background: '#fff8eb', color: '#202019', height: 620 }),
    section('rich-text', 'intro-0', { eyebrow: 'A little more good', heading: 'Bring people together.', text: '', align: 'center', background: '#fff8eb' }),
    section('collection-list', 'collection-list-0', { heading: 'Shop by category', count: 6 }),
    section('featured-products', 'featured-products-0', { heading: 'The crowd pleasers', count: 8, columns: 4, background: '#f4ebd8' }),
    section('image-text', 'story-0', { heading: 'The story behind the flavor', text: '', background: '#e9e2c8' }),
    section('footer', 'footer-0', { background: '#202019', color: '#fff8eb' }),
  ];
  return [
    ...(announcement?.text ? [section('announcement', 'announcement-0', { text: announcement.text, motion: announcement.motion })] : []),
    section('header', 'header-0'),
    section('hero', 'hero-0', {
      eyebrow: '', heading: headline, text: description, imageUrl: '',
      background: theme === 'techline' ? '#dce4ec' : '#e9e3d9',
      color: theme === 'techline' ? '#101820' : '#24231f', height: 590,
    }),
    section('collection-list', 'collection-list-0', { heading: theme === 'techline' ? 'Shop by category' : 'Browse the library', count: theme === 'techline' ? 5 : 4 }),
    section('featured-products', 'featured-products-0', { heading: theme === 'techline' ? 'Featured products' : 'Featured resources', count: 8, columns: 4 }),
    section('footer', 'footer-0'),
  ];
}

export function createCatalogThemeSections(theme: string, headline: string, description: string, announcement?: { text: string; motion: 'still' | 'scroll' }): StorefrontSection[] {
  const demo = getDemoTheme(theme);
  const eyebrow = demo?.eyebrow ?? 'A considered collection';
  const storyTitle = demo?.storyTitle ?? 'The details behind the collection';
  const story = demo?.story ?? 'Share the details, materials and ideas behind your products.';
  const palettes: Record<string, { background: string; color: string; accent: string }> = {
    origin: { background: '#ffffff', color: '#252523', accent: '#252523' },
    luxious: { background: '#f7f2ea', color: '#30241f', accent: '#4e362d' },
    'atelier-beauty': { background: '#fbf5f3', color: '#3f3535', accent: '#9d6e74' },
    paperform: { background: '#f7f4ef', color: '#24231f', accent: '#7457c8' },
    freshmarket: { background: '#fff8eb', color: '#202019', accent: '#f4ad08' },
  };
  const colors = demo ? { background: demo.background, color: demo.ink, accent: demo.accent } : palettes[theme] ?? { background: '#f5f1eb', color: '#292521', accent: '#8a654f' };
  const niche = demo?.industry ?? (theme === 'luxious' ? 'fashion' : theme === 'atelier-beauty' ? 'beauty' : theme === 'paperform' ? 'digital' : theme === 'freshmarket' ? 'food' : 'general');
  const heroPath = theme === 'luxious' ? '/theme-assets/luxious-preview.png'
    : theme === 'atelier-beauty' ? '/theme-assets/atelier-beauty-preview.png'
      : theme === 'paperform' ? '/theme-assets/paperform-preview.png'
        : theme === 'origin' ? '/theme-assets/origin-hero.webp' : ['kaira','furni','gymlife','tailstore','electro','sarab','frozenyogurtshop','logistica','stylish'].includes(theme) ? '' : `/theme-assets/${theme}-hero.webp`;
  const section = (type: StorefrontSectionType, id: string, settings: Record<string, string | number | boolean> = {}): StorefrontSection => {
    const template = storefrontSectionCatalog.find((item) => item.type === type)!;
    return { id, type, enabled: true, settings: { ...template.settings, ...settings } };
  };
  const sections: StorefrontSection[] = [
    ...(announcement?.text ? [section('announcement', 'announcement-0', { text: announcement.text, motion: announcement.motion, background: colors.color, color: colors.background })] : []),
    section('header', 'header-0', { background: colors.background, color: colors.color, sticky: true }),
    section('hero', 'hero-0', { eyebrow, heading: headline, text: description, buttonText: 'Explore the collection', imageUrl: heroPath, background: colors.background, color: colors.color, height: 610 }),
  ];
  if (niche === 'fashion' || niche === 'jewellery' || niche === 'flowers') {
    sections.push(section('slideshow', 'campaign-0', { heading: 'The latest edit', slides: `${heroPath} | ${storyTitle} | ${story} | #products` }));
  }
  sections.push(section('collection-list', 'collection-list-0', { heading: niche === 'interior' ? 'Shop by room' : niche === 'beauty' ? 'Explore your routine' : niche === 'fashion' ? 'Shop the edit' : 'Shop by collection', count: 6, background: colors.background, color: colors.color }));
  if (niche === 'technology' || niche === 'beauty' || niche === 'fitness' || niche === 'food' || niche === 'digital') {
    const benefits = niche === 'beauty' ? 'Thoughtful formulas|Simple daily rituals|Details you can trust' : niche === 'technology' ? 'Considered specifications|Designed for daily use|Support when you need it' : niche === 'food' ? 'Carefully selected|Made for sharing|Good things, delivered' : niche === 'digital' ? 'Instant digital access|Practical, editable resources|Made for creative work' : 'Thoughtful design|Made for everyday use|Support when you need it';
    sections.push(section('benefits', 'benefits-0', { heading: niche === 'beauty' ? 'A ritual worth keeping' : niche === 'technology' ? 'The details that matter' : niche === 'digital' ? 'Made for your next idea' : 'Made for your everyday', items: benefits, background: colors.background, color: colors.color }));
  }
  sections.push(section('featured-products', 'featured-products-0', { heading: niche === 'fashion' ? 'The new season' : niche === 'technology' ? 'Featured essentials' : niche === 'food' ? 'Market favourites' : niche === 'beauty' ? 'The daily ritual' : 'The considered edit', count: 8, columns: 4, background: colors.background, color: colors.color }));
  sections.push(section('image-text', 'story-0', { heading: storyTitle, text: story, imageUrl: heroPath, imageAlt: `${theme} collection`, background: colors.background, color: colors.color }));
  sections.push(section('footer', 'footer-0', { background: colors.color, color: colors.background }));
  return sections;
}

export function createDefaultStorefrontSections(headline: string, description: string, announcement?: { text: string; motion: 'still' | 'scroll' }): StorefrontSection[] {
  const byType = (type: StorefrontSectionType) => storefrontSectionCatalog.find((item) => item.type === type)!;
  let index = 0;
  const create = (type: StorefrontSectionType, settings: Record<string, string | number | boolean> = {}): StorefrontSection => ({
    id: `${type}-${index++}`, type, enabled: true, settings: { ...byType(type).settings, ...settings },
  });
  return [
    ...(announcement?.text ? [create('announcement', { text: announcement.text, motion: announcement.motion })] : []),
    create('header'),
    create('hero', { heading: headline, text: description }),
    create('featured-products'),
    create('footer'),
  ];
}

export function createContentPageSections(title: string, body: string): StorefrontSection[] {
  const header = storefrontSectionCatalog.find((item) => item.type === 'header')!;
  const copy = storefrontSectionCatalog.find((item) => item.type === 'rich-text')!;
  const footer = storefrontSectionCatalog.find((item) => item.type === 'footer')!;
  return [
    { id: `header-${crypto.randomUUID()}`, type: 'header', enabled: true, settings: { ...header.settings } },
    { id: `rich-text-${crypto.randomUUID()}`, type: 'rich-text', enabled: true, settings: { ...copy.settings, heading: title, text: body, align: 'left' } },
    { id: `footer-${crypto.randomUUID()}`, type: 'footer', enabled: true, settings: { ...footer.settings } },
  ];
}

export function sectionZone(section: StorefrontSectionType | StorefrontSection) {
  const type = typeof section === 'string' ? section : section.type;
  if (typeof section !== 'string' && type === 'announcement' && section.settings.sectionZone === 'template') return 'template';
  if (type === 'announcement' || type === 'header') return 'header';
  if (type === 'footer') return 'footer';
  return 'template';
}

export function withSharedSections(template: StorefrontSection[], shared: StorefrontSection[]) {
  return [
    ...shared.filter(section => sectionZone(section) === 'header'),
    ...template.filter(section => sectionZone(section) === 'template'),
    ...shared.filter(section => sectionZone(section) === 'footer'),
  ];
}
