export type DemoIndustry = 'fashion' | 'beauty' | 'technology' | 'interior' | 'food' | 'jewellery' | 'fitness' | 'digital' | 'flowers' | 'automotive' | 'lifestyle' | 'craft';
export type DemoHeader = 'classic' | 'centered' | 'editorial' | 'utility';
export type DemoHero = 'split' | 'cover' | 'poster' | 'frame' | 'feature' | 'offset';
export type DemoSection = 'lookbook' | 'benefits' | 'comparison' | 'story' | 'collections' | 'spotlight';
export type DemoCards = 'classic' | 'editorial' | 'compact';

export interface DemoTheme {
  slug: string;
  name: string;
  industry: DemoIndustry;
  eyebrow: string;
  headline: string;
  description: string;
  storyTitle: string;
  story: string;
  accent: string;
  background: string;
  ink: string;
  header: DemoHeader;
  hero: DemoHero;
  section: DemoSection;
  cards: DemoCards;
}

export interface ShowcaseProduct {
  id: string;
  name: string;
  priceCents: number;
  collection: string;
  image: string;
  description: string;
  optionLabel: string;
  options: [string, ...string[]];
}

type ProductSpec = [name: string, priceCents: number, collection: string, imageSlug: string, description: string];
const productSets: Record<DemoIndustry, { optionLabel: string; options: [string, ...string[]]; products: ProductSpec[] }> = {
  fashion: { optionLabel: 'Size', options: ['Small', 'Medium', 'Large'], products: [
    ['Relaxed linen jacket', 12800, 'New arrivals', 'mode', 'An easy layer with a softly tailored silhouette.'],
    ['The everyday shirt', 7600, 'Essentials', 'vogue', 'A versatile piece designed for repeat wear.'],
    ['Studio drape dress', 14200, 'New arrivals', 'dynasty', 'A fluid shape with an effortless finish.'],
    ['City cotton layer', 8400, 'Essentials', 'urban', 'A comfortable staple with clean lines.'],
  ] },
  beauty: { optionLabel: 'Size', options: ['Standard', 'Travel'], products: [
    ['Botanical face cream', 4200, 'Skin care', 'glow', 'A comforting daily moisturiser in a sample formula.'],
    ['Golden hour serum', 5800, 'Skin care', 'skinlab', 'A lightweight serum for a luminous ritual.'],
    ['Soft cleansing balm', 3400, 'Rituals', 'glow', 'A gentle-feeling balm for your evening routine.'],
    ['Daily glow oil', 4900, 'Rituals', 'skinlab', 'A silky finishing step for a simple routine.'],
  ] },
  technology: { optionLabel: 'Finish', options: ['Graphite', 'Stone'], products: [
    ['Studio wireless headphones', 18900, 'Audio', 'techline', 'Over-ear audio with a clean, modern profile.'],
    ['Everyday wireless headset', 14900, 'Audio', 'electron', 'A compact listening companion for everyday use.'],
    ['Orbit listening set', 22900, 'Featured', 'hyperion', 'An immersive concept designed for focused listening.'],
    ['Portable sound speaker', 9900, 'Featured', 'impact', 'A small sound system for a flexible setup.'],
  ] },
  interior: { optionLabel: 'Finish', options: ['Natural', 'Dark'], products: [
    ['Linen lounge chair', 84000, 'Living', 'haven', 'A relaxed form for a calm living space.'],
    ['Oak coffee table', 62000, 'Living', 'casa', 'Warm natural materials and a balanced silhouette.'],
    ['Sculptural ceramic vessel', 9800, 'Objects', 'atelier', 'A statement object with tactile character.'],
    ['Architectural side table', 34000, 'Objects', 'infinity', 'A considered accent for a layered interior.'],
  ] },
  food: { optionLabel: 'Pack', options: ['Single', 'Family'], products: [
    ['Market vegetable box', 3600, 'Fresh picks', 'freshmart', 'A colourful sample selection of seasonal vegetables.'],
    ['Breakfast fruit bundle', 2800, 'Fresh picks', 'freshmart', 'A bright collection of sample fruit favourites.'],
    ['Artisan pantry basket', 5400, 'Pantry', 'freshmart', 'A selection of everyday pantry inspiration.'],
    ['Fresh table bundle', 4400, 'Pantry', 'freshmart', 'A sample assortment for the family table.'],
  ] },
  jewellery: { optionLabel: 'Finish', options: ['Gold', 'Silver'], products: [
    ['Fine chain necklace', 14800, 'Everyday', 'luxe', 'A delicate chain with a warm polished finish.'],
    ['Sculpted ring', 11200, 'Everyday', 'aurelia', 'A simple sculptural ring for daily wear.'],
    ['Signature pendant', 18800, 'Statement', 'luxe', 'A refined pendant designed for layering.'],
    ['Classic bracelet', 16500, 'Statement', 'aurelia', 'An elegant piece with a timeless shape.'],
  ] },
  fitness: { optionLabel: 'Size', options: ['Small', 'Medium', 'Large'], products: [
    ['Training essentials', 7800, 'Training', 'active', 'Comfortable essentials for movement.'],
    ['Everyday runner', 13200, 'Footwear', 'sneakerhead', 'A lightweight sample shoe for active days.'],
    ['Studio layer', 6800, 'Training', 'urban', 'A practical layer for the journey to the studio.'],
    ['Performance kit', 10800, 'Footwear', 'active', 'A collection of essentials for an active routine.'],
  ] },
  digital: { optionLabel: 'License', options: ['Personal', 'Studio'], products: [
    ['Creative workspace kit', 3900, 'Templates', 'pixel', 'A sample collection of editable creative resources.'],
    ['Portfolio design set', 5900, 'Templates', 'pixel', 'Flexible layouts for showcasing creative work.'],
    ['Brand colour collection', 2900, 'Assets', 'pixel', 'A sample set of palettes and visual references.'],
    ['Studio layout bundle', 7900, 'Assets', 'pixel', 'A collection of sample digital design materials.'],
  ] },
  flowers: { optionLabel: 'Size', options: ['Classic', 'Generous'], products: [
    ['Garden morning bouquet', 6400, 'Bouquets', 'bloom', 'Soft seasonal stems arranged in a relaxed shape.'],
    ['The celebration bunch', 7800, 'Bouquets', 'bloom', 'A generous sample arrangement for special moments.'],
    ['Little joy posy', 4200, 'Gifts', 'bloom', 'A smaller arrangement with a thoughtful feel.'],
    ['Seasonal flower gift', 8800, 'Gifts', 'bloom', 'A sample selection inspired by the season.'],
  ] },
  automotive: { optionLabel: 'Finish', options: ['Black', 'Silver'], products: [
    ['Performance wheel set', 89000, 'Performance', 'velocity', 'A sample wheel design for a refined driving setup.'],
    ['Track detail package', 14500, 'Performance', 'velocity', 'A curated sample of motorsport-inspired details.'],
    ['Driver accessories', 12500, 'Essentials', 'obsession', 'Useful sample accessories for the road.'],
    ['Garage essentials kit', 9800, 'Essentials', 'velocity', 'A sample collection for the enthusiast.'],
  ] },
  lifestyle: { optionLabel: 'Finish', options: ['Natural', 'Dark'], products: [
    ['Everyday home collection', 6800, 'Home', 'nexus', 'Considered objects for a comfortable space.'],
    ['Sculpted stone vessel', 9800, 'Home', 'monochrome', 'A modern form with a restrained finish.'],
    ['Signature lifestyle set', 14800, 'Featured', 'obsession', 'A curated sample of refined everyday pieces.'],
    ['Architectural living edit', 28000, 'Featured', 'infinity', 'A collection inspired by thoughtful interiors.'],
  ] },
  craft: { optionLabel: 'Finish', options: ['Natural', 'Charcoal'], products: [
    ['Hand-thrown ceramic vase', 7800, 'Ceramics', 'craft', 'A sample vessel inspired by the potter’s studio.'],
    ['Sculptural handmade bowl', 6400, 'Ceramics', 'atelier', 'A tactile piece with an organic silhouette.'],
    ['Maker’s table collection', 11200, 'Studio', 'craft', 'A considered grouping of sample handmade objects.'],
    ['Studio object set', 13800, 'Studio', 'atelier', 'A small collection for an intentional home.'],
  ] },
};

const themes: DemoTheme[] = [
  { slug: 'fashion-snapshop', name: 'Pretty N’ Pink', industry: 'fashion', eyebrow: 'PRETTY N’ PINK · THE NEW DROP', headline: 'Your look. Your rules.', description: 'Main character energy, from day plans to after dark.', storyTitle: 'Made for the entrance', story: 'Easy silhouettes and bold pieces for wherever the night takes you.', accent: '#fa806b', background: '#fffafa', ink: '#181616', header: 'editorial', hero: 'cover', section: 'lookbook', cards: 'editorial' },
  { slug: 'mode', name: 'Mode', industry: 'fashion', eyebrow: 'A new way to get dressed', headline: 'The art of everyday style.', description: 'Considered silhouettes for wherever the day takes you.', storyTitle: 'A wardrobe with intention', story: 'Discover the details behind a more thoughtful everyday wardrobe.', accent: '#584336', background: '#f5f0e9', ink: '#29201c', header: 'centered', hero: 'split', section: 'lookbook', cards: 'editorial' },
  { slug: 'glow', name: 'Glow', industry: 'beauty', eyebrow: 'Your everyday ritual', headline: 'Let your natural glow lead.', description: 'Simple skincare rituals, beautifully considered.', storyTitle: 'A softer kind of routine', story: 'Explore a sample ritual inspired by botanical ingredients.', accent: '#a15c62', background: '#fcf2ef', ink: '#39292c', header: 'classic', hero: 'frame', section: 'benefits', cards: 'classic' },
  { slug: 'techline', name: 'Techline', industry: 'technology', eyebrow: 'Designed for your world', headline: 'Better sound. Less noise.', description: 'Purposeful technology for the way you listen and live.', storyTitle: 'Built around the details', story: 'Explore sample product specifications and compare the collection.', accent: '#304c61', background: '#f1f5f6', ink: '#1b2931', header: 'utility', hero: 'feature', section: 'comparison', cards: 'compact' },
  { slug: 'haven', name: 'Haven', industry: 'interior', eyebrow: 'Rooms to live in', headline: 'Feel at home, beautifully.', description: 'Warm textures and thoughtful pieces for lived-in spaces.', storyTitle: 'Find your favourite place', story: 'A home comes together one meaningful piece at a time.', accent: '#6f755f', background: '#f6f3eb', ink: '#33342c', header: 'classic', hero: 'cover', section: 'collections', cards: 'editorial' },
  { slug: 'freshmart', name: 'Freshmart', industry: 'food', eyebrow: 'Fresh ideas for your table', headline: 'Good food, closer to home.', description: 'A colourful sample market of pantry and fresh favourites.', storyTitle: 'A little more good on every plate', story: 'Explore the freshness and variety behind the sample market.', accent: '#417444', background: '#f6f8ef', ink: '#263a29', header: 'utility', hero: 'split', section: 'collections', cards: 'compact' },
  { slug: 'luxe', name: 'Luxe', industry: 'jewellery', eyebrow: 'The finishing touch', headline: 'Made to be treasured.', description: 'Quietly luminous pieces for every day and every occasion.', storyTitle: 'Small details, lasting meaning', story: 'Explore an edit of pieces inspired by the beauty of simplicity.', accent: '#8a6c45', background: '#fbf7f0', ink: '#352b24', header: 'centered', hero: 'poster', section: 'story', cards: 'editorial' },
  { slug: 'active', name: 'Active', industry: 'fitness', eyebrow: 'Move with purpose', headline: 'Made for your next move.', description: 'Everyday essentials for wherever movement takes you.', storyTitle: 'Find your rhythm', story: 'A sample collection built around movement and momentum.', accent: '#bc472b', background: '#f6f3ed', ink: '#24231f', header: 'utility', hero: 'cover', section: 'spotlight', cards: 'compact' },
  { slug: 'pixel', name: 'Pixel', industry: 'digital', eyebrow: 'Create something brilliant', headline: 'Make your next idea real.', description: 'Creative assets for the work you cannot wait to share.', storyTitle: 'A toolkit for your creativity', story: 'Explore sample digital resources and discover what is included.', accent: '#6750a4', background: '#f6f3fd', ink: '#272039', header: 'classic', hero: 'feature', section: 'benefits', cards: 'classic' },
  { slug: 'bloom', name: 'Bloom', industry: 'flowers', eyebrow: 'Flowers for the everyday', headline: 'A little joy, in bloom.', description: 'Thoughtful arrangements for the moments worth celebrating.', storyTitle: 'A reason to send flowers', story: 'From everyday gestures to meaningful milestones, celebrate with colour.', accent: '#b66b7d', background: '#fff7f5', ink: '#402e33', header: 'centered', hero: 'offset', section: 'collections', cards: 'classic' },
  { slug: 'urban', name: 'Urban', industry: 'fashion', eyebrow: 'For the city in motion', headline: 'Wear the moment.', description: 'Street-ready layers for a style that is always your own.', storyTitle: 'The city is your canvas', story: 'Explore a sample lookbook of pieces made for daily movement.', accent: '#cc4e28', background: '#eeeeea', ink: '#171a19', header: 'editorial', hero: 'poster', section: 'lookbook', cards: 'compact' },
  { slug: 'craft', name: 'Craft', industry: 'craft', eyebrow: 'Made by hand, held close', headline: 'Objects with a story.', description: 'Handmade inspiration for a more considered home.', storyTitle: 'Meet the maker', story: 'Celebrate the process, the materials and the hands behind each piece.', accent: '#a45d3f', background: '#f8f2e8', ink: '#3a2920', header: 'classic', hero: 'offset', section: 'story', cards: 'editorial' },
  { slug: 'vogue', name: 'Vogue', industry: 'fashion', eyebrow: 'The new edit', headline: 'Style, in your own words.', description: 'A modern wardrobe with a distinctly editorial point of view.', storyTitle: 'The lookbook', story: 'Discover the silhouettes and details defining this sample collection.', accent: '#302c2a', background: '#f5f2ed', ink: '#201e1c', header: 'editorial', hero: 'cover', section: 'lookbook', cards: 'editorial' },
  { slug: 'monochrome', name: 'Monochrome', industry: 'lifestyle', eyebrow: 'Less, and better', headline: 'The beauty of restraint.', description: 'Considered objects for a life of clarity and calm.', storyTitle: 'A study in simplicity', story: 'Explore forms and materials that find strength in simplicity.', accent: '#414141', background: '#f2f2ef', ink: '#171717', header: 'centered', hero: 'poster', section: 'story', cards: 'classic' },
  { slug: 'skinlab', name: 'Skinlab', industry: 'beauty', eyebrow: 'Ritual meets refinement', headline: 'Care, elevated.', description: 'A considered approach to your daily skin ritual.', storyTitle: 'The ingredients story', story: 'Discover the sample ingredients and thoughtful details behind each ritual.', accent: '#887042', background: '#faf8ef', ink: '#302d25', header: 'utility', hero: 'split', section: 'benefits', cards: 'editorial' },
  { slug: 'sneakerhead', name: 'Sneakerhead', industry: 'fitness', eyebrow: 'The latest drop', headline: 'Step into what is next.', description: 'Fresh silhouettes for the moments that move you.', storyTitle: 'The drop edit', story: 'Explore the sample collection and find your next everyday pair.', accent: '#b65e29', background: '#f4efe9', ink: '#24201e', header: 'editorial', hero: 'feature', section: 'lookbook', cards: 'compact' },
  { slug: 'electron', name: 'Electron', industry: 'technology', eyebrow: 'A clearer connection', headline: 'Designed to perform.', description: 'Precision-led audio for every part of your day.', storyTitle: 'Compare the details', story: 'Explore sample specifications across the audio collection.', accent: '#0a6075', background: '#edf2f2', ink: '#16252a', header: 'classic', hero: 'frame', section: 'comparison', cards: 'compact' },
  { slug: 'casa', name: 'Casa', industry: 'interior', eyebrow: 'The art of living well', headline: 'Spaces with a soul.', description: 'Beautifully balanced pieces for the rooms you love.', storyTitle: 'A room to remember', story: 'Discover a sample interior edit made for living beautifully.', accent: '#9c6a4d', background: '#f8f2eb', ink: '#36291f', header: 'centered', hero: 'cover', section: 'collections', cards: 'classic' },
  { slug: 'velocity', name: 'Velocity', industry: 'automotive', eyebrow: 'Engineered for the drive', headline: 'Performance, in every detail.', description: 'A bold sample collection for life in the fast lane.', storyTitle: 'Details that go further', story: 'Explore and compare sample performance-inspired products.', accent: '#dc5837', background: '#171b20', ink: '#f2f3f1', header: 'utility', hero: 'cover', section: 'comparison', cards: 'editorial' },
  { slug: 'aurelia', name: 'Aurelia', industry: 'jewellery', eyebrow: 'An enduring kind of beauty', headline: 'A little light, always.', description: 'Refined details for the moments you want to keep.', storyTitle: 'Pieces with presence', story: 'Discover an editorial jewellery selection for every occasion.', accent: '#9a7951', background: '#f8f3ea', ink: '#332b26', header: 'editorial', hero: 'split', section: 'lookbook', cards: 'classic' },
  { slug: 'nexus', name: 'Nexus', industry: 'lifestyle', eyebrow: 'A considered collection', headline: 'Everything in its element.', description: 'A modern edit of beautiful, useful things.', storyTitle: 'Find your point of view', story: 'Explore sample collections designed for different ways of living.', accent: '#5d6656', background: '#f2f2ed', ink: '#262c25', header: 'utility', hero: 'offset', section: 'collections', cards: 'compact' },
  { slug: 'noir', name: 'Noir', industry: 'lifestyle', eyebrow: 'Objects of desire', headline: 'A study in presence.', description: 'A refined point of view, expressed in every detail.', storyTitle: 'Beyond the ordinary', story: 'Discover a sample editorial collection with a darker edge.', accent: '#b29a78', background: '#171716', ink: '#f4efe7', header: 'editorial', hero: 'cover', section: 'story', cards: 'editorial' },
  { slug: 'impact', name: 'Impact', industry: 'technology', eyebrow: 'Designed to do more', headline: 'Make every day count.', description: 'Smart everyday essentials with a bold point of view.', storyTitle: 'Made for the moment', story: 'Explore the sample collection and find the details that work for you.', accent: '#d5462d', background: '#fbf3ee', ink: '#281e1c', header: 'utility', hero: 'feature', section: 'spotlight', cards: 'compact' },
  { slug: 'atelier', name: 'Atelier', industry: 'craft', eyebrow: 'An exploration of form', headline: 'A more artful everyday.', description: 'Expressive objects made for spaces with character.', storyTitle: 'The art of the object', story: 'Discover sample pieces inspired by craft, form and material.', accent: '#8b6551', background: '#f5f0e9', ink: '#2c2521', header: 'editorial', hero: 'offset', section: 'story', cards: 'editorial' },
  { slug: 'dynasty', name: 'Dynasty', industry: 'fashion', eyebrow: 'A modern legacy', headline: 'An enduring perspective.', description: 'Distinctive silhouettes for a wardrobe with presence.', storyTitle: 'The new silhouette', story: 'Explore an editorial sample lookbook of thoughtful modern pieces.', accent: '#776047', background: '#f7f3ec', ink: '#29241f', header: 'centered', hero: 'frame', section: 'lookbook', cards: 'editorial' },
  { slug: 'hyperion', name: 'Hyperion', industry: 'technology', eyebrow: 'Beyond the expected', headline: 'Experience the extraordinary.', description: 'Immersive technology with a new point of view.', storyTitle: 'Precision in perspective', story: 'Compare sample features across a collection built for modern sound.', accent: '#9d84ed', background: '#171522', ink: '#f5f2ff', header: 'editorial', hero: 'feature', section: 'comparison', cards: 'classic' },
  { slug: 'obsession', name: 'Obsession', industry: 'lifestyle', eyebrow: 'The details make the story', headline: 'Desire, in the details.', description: 'An editorial collection for a life less ordinary.', storyTitle: 'Objects worth noticing', story: 'Explore the forms, textures and details of a sample luxury edit.', accent: '#a57958', background: '#241a17', ink: '#f8eee3', header: 'centered', hero: 'cover', section: 'lookbook', cards: 'editorial' },
  { slug: 'infinity', name: 'Infinity', industry: 'interior', eyebrow: 'A world of possibility', headline: 'Create your own extraordinary.', description: 'An expansive point of view for elevated everyday living.', storyTitle: 'A world, thoughtfully composed', story: 'Explore a sample edit of rooms, objects and details in balance.', accent: '#806e55', background: '#f2eee7', ink: '#25221e', header: 'editorial', hero: 'poster', section: 'spotlight', cards: 'classic' },
  { slug: 'kaira', name: 'Kaira', industry: 'fashion', eyebrow: 'A fresh point of view', headline: 'Find your everyday style.', description: 'Easy silhouettes and thoughtful details for wherever the day takes you.', storyTitle: 'The new season, your way', story: 'Introduce your collections, materials and the people behind your label.', accent: '#9b4b39', background: '#f7f1eb', ink: '#292522', header: 'editorial', hero: 'split', section: 'lookbook', cards: 'editorial' },
  { slug: 'furni', name: 'Furni', industry: 'interior', eyebrow: 'Designed for living', headline: 'Make yourself at home.', description: 'Furniture and objects for the spaces you make your own.', storyTitle: 'A home with character', story: 'Share the materials, makers and considered details behind your pieces.', accent: '#66806c', background: '#f5f3ec', ink: '#272a25', header: 'centered', hero: 'cover', section: 'collections', cards: 'editorial' },
  { slug: 'gymlife', name: 'Gymlife', industry: 'fitness', eyebrow: 'Show up for yourself', headline: 'Stronger starts here.', description: 'Training essentials for every part of your routine.', storyTitle: 'Made for the work', story: 'Tell your community what keeps you moving and what makes your gear different.', accent: '#d64d32', background: '#f3f2ee', ink: '#1c2020', header: 'utility', hero: 'offset', section: 'spotlight', cards: 'compact' },
  { slug: 'tailstore', name: 'Tailstore', industry: 'fashion', eyebrow: 'The latest arrivals', headline: 'A better fit for every day.', description: 'Discover relaxed essentials and the latest additions to your collection.', storyTitle: 'Style it your way', story: 'Share practical styling notes and the story of your newest collection.', accent: '#274c3c', background: '#f4f2ec', ink: '#202522', header: 'classic', hero: 'split', section: 'lookbook', cards: 'classic' },
  { slug: 'electro', name: 'Electro', industry: 'technology', eyebrow: 'The details matter', headline: 'Technology for real life.', description: 'Explore useful devices, thoughtful features and everyday upgrades.', storyTitle: 'Find your next essential', story: 'Explain the details customers need to choose the right product for them.', accent: '#d32f45', background: '#f4f5f6', ink: '#1d2329', header: 'classic', hero: 'poster', section: 'comparison', cards: 'compact' },
  { slug: 'sarab', name: 'Sarab', industry: 'food', eyebrow: 'Made fresh, shared often', headline: 'Good food brings us together.', description: 'Welcome customers to your kitchen, menu or specialty food shop.', storyTitle: 'A taste of our story', story: 'Tell customers about your ingredients, kitchen and the people who make it.', accent: '#ca6941', background: '#fff7ef', ink: '#352820', header: 'centered', hero: 'split', section: 'collections', cards: 'editorial' },
  { slug: 'frozenyogurtshop', name: 'Frozen Yogurt Shop', industry: 'food', eyebrow: 'A little scoop of happy', headline: 'Make today a little sweeter.', description: 'Meet the flavours, toppings and treats customers love to come back for.', storyTitle: 'Your favourite way to chill', story: 'Share your ingredients, seasonal flavours and how to find your shop.', accent: '#d9668a', background: '#fff5f8', ink: '#382933', header: 'centered', hero: 'poster', section: 'collections', cards: 'classic' },
  { slug: 'logistica', name: 'Logistica', industry: 'lifestyle', eyebrow: 'Moving business forward', headline: 'Reliable service, built around you.', description: 'Explain your services, service areas and how customers can get in touch.', storyTitle: 'A partner you can count on', story: 'Use editable sections to introduce your company and its services. Product listings remain your own catalog.', accent: '#e87832', background: '#f4f6f7', ink: '#202b35', header: 'utility', hero: 'split', section: 'spotlight', cards: 'compact' },
  { slug: 'stylish', name: 'Stylish', industry: 'fitness', eyebrow: 'Find your next pair', headline: 'Step into your own style.', description: 'New arrivals and everyday footwear, ready for wherever you are headed.', storyTitle: 'Made to move with you', story: 'Introduce your footwear collection, fit guidance and the details that matter.', accent: '#bf532d', background: '#f6f3ef', ink: '#252321', header: 'editorial', hero: 'feature', section: 'lookbook', cards: 'editorial' },
];

export function getDemoTheme(slug: string): DemoTheme | undefined {
  return themes.find((theme) => theme.slug === slug);
}

export function listDemoThemes(): DemoTheme[] {
  return themes;
}

const premiumDemos = new Set([
  'vogue', 'monochrome', 'skinlab', 'sneakerhead', 'electron', 'casa', 'velocity', 'aurelia',
  'nexus', 'noir', 'impact', 'atelier', 'dynasty', 'hyperion', 'obsession', 'infinity',
]);

export function hasEnhancedDemo(slug: string): boolean {
  return premiumDemos.has(slug);
}

export function getDemoStyle(theme: DemoTheme, style: 'original' | 'alternate'): DemoTheme {
  if (style === 'original') return theme;
  const headers: Record<DemoHeader, DemoHeader> = { classic: 'centered', centered: 'utility', editorial: 'classic', utility: 'editorial' };
  const heroes: Record<DemoHero, DemoHero> = { split: 'cover', cover: 'poster', poster: 'frame', frame: 'offset', feature: 'split', offset: 'feature' };
  const cards: Record<DemoCards, DemoCards> = { classic: 'editorial', editorial: 'compact', compact: 'classic' };
  return { ...theme, header: headers[theme.header], hero: heroes[theme.hero], cards: cards[theme.cards] };
}

export function getShowcaseProducts(industry: DemoIndustry): ShowcaseProduct[] {
  const set = productSets[industry];
  return set.products.map(([name, priceCents, collection, imageSlug, description]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name,
    priceCents,
    collection,
    image: `/theme-assets/${imageSlug}-hero.webp`,
    description,
    optionLabel: set.optionLabel,
    options: set.options,
  }));
}

const demoHeroAssets = new Set(['active','atelier','aurelia','bloom','casa','craft','dynasty','electron','freshmarket','freshmart','glow','haven','hyperion','impact','infinity','luxe','mode','monochrome','nexus','noir','obsession','origin','pixel','skinlab','sneakerhead','techline','urban','velocity','vogue']);
export function getDemoHeroImage(theme: DemoTheme, fallback: string): string {
  return demoHeroAssets.has(theme.slug) ? `/theme-assets/${theme.slug}-hero.webp` : fallback;
}
