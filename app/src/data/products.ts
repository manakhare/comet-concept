export type Product = {
  id: string
  /** Style name, e.g. "Sourbomb". */
  name: string
  /** Silhouette / line, e.g. "Aeon V2". */
  colorway: string
  price: number
  tagline: string
  description: string
  /** GLB for this shoe (optimised with scripts/optimize-model.mjs). */
  model: string
  /** Lighter version for the showroom rack, where shoes are small. Falls back to `model`. */
  rackModel?: string
  /** Extra turn (radians) if a model's toe faces the wrong way. */
  yaw?: number
  /** Optional hue shift (degrees) / saturation, for recoloured variants of one model. */
  hue: number
  sat: number
  /** Gradient palette for the product view: [base, blobA, blobB, cursor blob]. */
  palette: [string, string, string, string]
  /** Text colour that reads well on top of the palette. */
  ink: string
  badge?: string
  note?: string
  /** Sizes this shoe comes in. Defaults to every size in SIZES. */
  sizes?: number[]
}

/** The hero loads first, so it gets a lighter Sourbomb than the product page. */
export const MODEL_URL = '/models/sourbomb-hero.glb'

/** Hero gradient: Sourbomb olive, with candy green trailing the cursor. */
export const HERO_PALETTE = ['#8d962a', '#6c7518', '#c8d93a', '#5fe04a'] as const

export const products: Product[] = [
  {
    id: 'sourbomb',
    name: 'Sourbomb',
    colorway: 'Aeon V2',
    price: 4499,
    tagline: 'Sour candy, chunky lugs, zero apologies.',
    description:
      'Breathable diamond mesh wrapped in brushed suede, a punchy star overlay and a chunky lug sole that grips city streets. Built light, made loud.',
    model: '/models/sourbomb.glb',
    rackModel: '/models/sourbomb-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#d6e05a', '#9fc32b', '#f4f7c9', '#2fbf3a'],
    ink: '#14210a',
    badge: 'New In',
  },
  {
    id: 'peach-please',
    name: 'Peach Please',
    colorway: 'Astra',
    price: 5499,
    tagline: 'Lace, but make it loud.',
    description:
      'A slim, low runner in soft peach leather and floral lace, with an outlined star over a sheer mesh window, ribbon laces tied in a bow and a pebbled gum sole that wraps up over the toe.',
    model: '/models/peach-please.glb',
    rackModel: '/models/peach-please-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#eeb0b4', '#d98a94', '#fde4df', '#f3c48f'],
    ink: '#3a161c',
    badge: 'New In',
    note: 'Designer Special | Limited Pairs',
    sizes: [3, 4, 5],
  },
  {
    id: 'jellybean',
    name: 'Jellybean',
    colorway: 'Aeon V2',
    price: 4899,
    tagline: 'Every flavour in one bite.',
    description:
      'Cobalt mesh, teal and blush suede and a powder-blue star, dotted with cherry-red details. It sits on a thick cream midsole with a teal lugged outsole.',
    model: '/models/jellybean.glb',
    rackModel: '/models/jellybean-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#a9cbe6', '#2f55c8', '#f6cfd0', '#2a9d86'],
    ink: '#0e1f3d',
    sizes: [4, 11, 12],
  },
  {
    id: 'rocky-road',
    name: 'Rocky Road',
    colorway: 'Apex',
    price: 6499,
    tagline: 'Double chocolate, extra crunch.',
    description:
      'A layered runner in cocoa suede over open chocolate mesh, traced with cream piping. A raised star, a caged heel badge and off-white laces sit on a caramel midsole.',
    model: '/models/rocky-road.glb',
    rackModel: '/models/rocky-road-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#b98a63', '#6e4636', '#ecd9c2', '#e0a45f'],
    ink: '#24140d',
  },
  {
    id: 'x-lows-frostbite',
    name: 'Frostbite',
    colorway: 'X Lows',
    price: 5299,
    tagline: 'Fuzzy bouclé meets clean leather.',
    description:
      'Textured blue-and-black bouclé panels against cream leather, a soft corduroy star and a black outsole carved with a planetary tread.',
    model: '/models/x-lows-frostbite.glb',
    rackModel: '/models/x-lows-frostbite-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#c9d6e3', '#6f8fb3', '#f1f5f9', '#111111'],
    ink: '#0e1520',
    badge: 'Restocked',
    note: 'Designer Special | Limited Pairs',
    sizes: [5, 6, 9, 10, 11, 12],
  },
  {
    id: 'sohra',
    name: 'Sohra',
    colorway: 'Aeres',
    price: 5499,
    tagline: 'Every colour of a monsoon market.',
    description:
      'A patchwork of rust, mustard, forest-green canvas and powder-blue stars with cherry laces and a chocolate cupsole.',
    model: '/models/sohra.glb',
    rackModel: '/models/sohra-rack.glb',
    hue: 0,
    sat: 1,
    palette: ['#8fb8bd', '#d9682f', '#e7f2f0', '#2f8a5b'],
    ink: '#14262a',
    badge: 'New In',
    note: 'Designer Special | Limited Pairs',
  },
]

export const SIZES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

export const formatPrice = (n: number) => '₹' + n.toLocaleString('en-IN')

export const getProduct = (id: string | null) => products.find((p) => p.id === id) ?? null
