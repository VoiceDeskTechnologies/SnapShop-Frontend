export type ProductSwatch = { label: string; color: string };

const namedColors = new Set(`
  aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet
  brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan
  darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen
  darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet
  deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite
  gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush
  lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey
  lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow
  lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
  mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin
  navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise
  palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue
  saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow
  springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen
`.trim().split(/\s+/));

const catalogColors: Readonly<Record<string, string>> = {
  amber: '#ffbf00', ash: '#b2beb5', aubergine: '#614051', babyblue: '#89cff0', babypink: '#f4c2c2',
  berry: '#8a3050', blush: '#e8b4b8', blushpink: '#e8b4b8', brick: '#a84337', bronze: '#cd7f32',
  burgundy: '#800020', burntorange: '#cc5500', camel: '#c19a6b', cement: '#b4b1ad', charcoal: '#36454f',
  champagne: '#f7e7ce', cinnamon: '#ad593b', cobalt: '#0047ab', cocoa: '#795548', cognac: '#9a463d',
  copper: '#b87333', cream: '#fffdd0', denim: '#43678b', dustyblue: '#7896af', dustypink: '#d49aa5',
  dustyrose: '#c08081', ecru: '#cdb891', emerald: '#046a38', espresso: '#483b33', forest: '#228b22',
  greige: '#b4a698', gunmetal: '#2a3439', heathergray: '#9aa0a6', heathergrey: '#9aa0a6',
  iceblue: '#d6eaf8', jade: '#00a86b', lilac: '#c8a2c8', mango: '#ffb347', mauve: '#b784a7',
  merlot: '#73343a', mint: '#a8e6cf', mintgreen: '#98ddca', mocha: '#967059', moss: '#737c45',
  mossgreen: '#737c45', mustard: '#d3a313', mustardyellow: '#d3a313', navyblue: '#000080',
  oatmeal: '#ded3bf', offwhite: '#faf7ef', olivegreen: '#808000', oxblood: '#4a0000', peach: '#ffcbaf',
  pewter: '#969b9d', pine: '#2b5948', pistachio: '#93c572', raisin: '#4a354f', rose: '#d28494',
  rosegold: '#b76e79', rust: '#b7410e', sage: '#9caf88', sagegreen: '#9caf88', sand: '#c2a878',
  sandstone: '#bf9573', slate: '#708090', smokyblue: '#607d8b', stone: '#b6afa3', softpink: '#f4bcc8',
  taupe: '#8b796c', terracotta: '#b65d49', watermelon: '#fc5b68', wine: '#722f37',
};

const hexColor = /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i;
const labeledHex = /^(.*?)\s*\((#[0-9a-f]{3}(?:[0-9a-f]{3})?)\)$/i;

export function isProductColorOption(name: string) {
  return /^(colou?rs?|colou?rways?|shades?)$/i.test(name.trim());
}

export function productColorSwatch(value: string): ProductSwatch | undefined {
  const name = value.trim();
  if (hexColor.test(name)) return { label: name, color: name };
  const custom = labeledHex.exec(name);
  if (custom?.[1]?.trim() && custom[2]) return { label: custom[1].trim(), color: custom[2] };
  const key = name.toLowerCase().replace(/[\s_-]+/g, '');
  if (namedColors.has(key)) return { label: name, color: key };
  if (Object.hasOwn(catalogColors, key)) return { label: name, color: catalogColors[key]! };
}

type VariantColorData = { id: string; available: number; options?: Record<string, string> };

export function availableProductSwatches(variants: VariantColorData[] = []) {
  const swatches = new Map<string, ProductSwatch & { variantId: string }>();
  for (const variant of variants) {
    if (variant.available <= 0) continue;
    const value = Object.entries(variant.options ?? {}).find(([name]) => isProductColorOption(name))?.[1];
    const swatch = value && productColorSwatch(value);
    if (swatch) {
      const key = swatch.label.toLowerCase();
      if (!swatches.has(key)) swatches.set(key, { ...swatch, variantId: variant.id });
    }
  }
  return [...swatches.values()];
}
