// React Imports
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react'

export const SANS = 'font-[family-name:"Archivo",ui-sans-serif,system-ui,sans-serif]'

export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,"SFMono-Regular",monospace]'

export const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary focus-visible:outline-solid'

// Padding where the logo, the headline and the footer row all start, and the centred column inside it
export const INSET = 'px-5 sm:px-8 lg:px-14'

export const CONTAINER = 'mx-auto w-full max-w-[1600px]'

// The shared reset every studio Button in this block starts from, before its own sizes and colours
export const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-[length:inherit] leading-[1.5] font-normal hover:bg-transparent aria-expanded:bg-transparent'

// Brand wordmark: shared by the nav logo and the splash word, so one flies onto the other
export const LOGO = 'font-extrabold tracking-[-0.045em] [font-stretch:118%]'

// Grows from the left on the way in and leaves to the right on the way out
export const UNDERLINE =
  'relative after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-350 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:origin-left hover:after:scale-x-100 aria-expanded:after:origin-left aria-expanded:after:scale-x-100 motion-reduce:after:transition-none'

// Primary buttons: a highlight sweeps across the surface on hover
export const SHEEN =
  'relative overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:-translate-x-[120%] after:bg-[linear-gradient(100deg,transparent_30%,rgba(255,255,255,0.38)_50%,transparent_70%)] hover:after:translate-x-[120%] hover:after:transition-transform hover:after:duration-700 hover:after:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:after:hidden'

export const ASSETS = {
  board: {
    large: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-board.webp',
    small: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-board-960.webp',
    width: 1600,
    height: 1066
  }
}

export const BRAND = { name: 'Forge', href: '#' }

export const NAV = {
  links: [
    { label: 'Shop', href: '#shop' },
    { label: 'Categories', href: '#categories', menu: true },
    { label: 'Brands', href: '#brands' },
    { label: 'Deals', href: '#deals' },
    { label: 'Support', href: '#support' }
  ],
  search: { action: '#search', placeholder: 'Search tools, brands…' },
  account: { label: 'Account', href: '#account' },
  cart: { label: 'Cart', href: '#cart' },
  frostAfter: 12
}

export const COPY = {
  eyebrow: 'Tools for real progress',
  headline: ['Build', 'Better', 'Every Day.'],
  subtext:
    'Quality tools, trusted brands, and everything you need to bring your ideas to life — at home or on the job.',
  primary: { label: 'Shop Tools', href: '#shop' },
  secondary: { label: 'Explore Categories', href: '#categories' },
  picker: 'What are you building?',
  hint: 'Tap any tool to add or remove it',
  trust: ['Trusted brands', 'Secure checkout', 'Expert support']
}

export type CategoryId = 'power' | 'hand' | 'measuring' | 'clamps' | 'safety'

export type CategoryType = { label: string; href: string; blurb: string }

export const CATEGORIES: Record<CategoryId, CategoryType> = {
  power: {
    label: 'Power Tools',
    href: '#power-tools',
    blurb: 'Drills, drivers, bits and accessories.'
  },
  hand: {
    label: 'Hand Tools',
    href: '#hand-tools',
    blurb: 'Hammers, saws and everyday essentials.'
  },
  measuring: {
    label: 'Measuring & Layout',
    href: '#measuring',
    blurb: 'Squares, pencils and marking tools.'
  },
  clamps: { label: 'Clamps & Vises', href: '#clamps', blurb: 'Spring, bar and F-clamps.' },
  safety: { label: 'Safety Gear', href: '#safety', blurb: 'Eye, ear and breathing protection.' }
}

export const CATEGORY_ORDER: CategoryId[] = ['power', 'hand', 'measuring', 'clamps', 'safety']

export type ToolId =
  | 'drill'
  | 'bitset'
  | 'auger'
  | 'square'
  | 'pencil'
  | 'handsaw'
  | 'springclamp'
  | 'hammer'
  | 'barclamp'
  | 'fclamp'
  | 'glasses'

// box is where the tool sits in the board photo, as [left, top, width, height] in percent
export type ToolType = { name: string; category: CategoryId; href: string; box: [number, number, number, number] }

export const TOOLS: Record<ToolId, ToolType> = {
  drill: { name: 'Cordless Drill', category: 'power', href: '#cordless-drill', box: [69.312, 37.242, 26.937, 41.276] },
  bitset: { name: 'Driver Bit Set', category: 'power', href: '#driver-bits', box: [57.438, 52.158, 14.312, 25.235] },
  auger: { name: 'Auger Bit', category: 'power', href: '#auger-bit', box: [50.813, 41.276, 2.562, 36.961] },
  square: { name: 'Try Square', category: 'measuring', href: '#try-square', box: [28.188, 59.193, 21.312, 40.15] },
  pencil: { name: "Carpenter's Pencil", category: 'measuring', href: '#pencil', box: [77.5, 27.767, 16.688, 3.565] },
  handsaw: { name: 'Hand Saw', category: 'hand', href: '#hand-saw', box: [43.625, 4.972, 50.438, 21.107] },
  springclamp: {
    name: 'Spring Clamp',
    category: 'clamps',
    href: '#spring-clamp',
    box: [26.875, 3.471, 12.188, 30.394]
  },
  hammer: { name: 'Claw Hammer', category: 'hand', href: '#claw-hammer', box: [9.938, 42.12, 18.25, 57.88] },
  barclamp: { name: 'Quick-Grip Bar Clamp', category: 'clamps', href: '#bar-clamp', box: [0, 4.221, 20.562, 95.779] },
  fclamp: { name: 'F-Clamp', category: 'clamps', href: '#f-clamp', box: [60.312, 83.208, 32.875, 16.792] },
  glasses: { name: 'Safety Glasses', category: 'safety', href: '#safety-glasses', box: [36.562, 45.028, 8.812, 29.644] }
}

export const TOOL_IDS = Object.keys(TOOLS) as ToolId[]

const TOOL_IMAGES: Record<ToolId, string> = {
  drill: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-drill.webp',
  bitset: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-bitset.webp',
  auger: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-auger.webp',
  square: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-square.webp',
  pencil: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-pencil.webp',
  handsaw: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-handsaw.webp',
  springclamp: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-springclamp.webp',
  hammer: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-hammer.webp',
  barclamp: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-barclamp.webp',
  fclamp: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-fclamp.webp',
  glasses: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/forge-tool-glasses.webp'
}

export const toolImage = (id: ToolId) => TOOL_IMAGES[id]

export type ProjectId = 'all' | 'shelf' | 'clamp' | 'cut' | 'starter'

export type ProjectType = {
  id: ProjectId
  label: string

  // The tools this job needs; they lift off the board when the project is picked
  tools: ToolId[]

  // The headline while this job is chosen, three lines; the last one is set in the accent
  title: [string, string, string]
}

export const PROJECTS: ProjectType[] = [
  { id: 'all', label: 'All tools', tools: [], title: ['Build', 'Better', 'Every Day.'] },
  {
    id: 'shelf',
    label: 'Hang a shelf',
    tools: ['drill', 'bitset', 'square', 'pencil', 'glasses'],
    title: ['Hang It', 'Straight,', 'First Time.']
  },
  {
    id: 'clamp',
    label: 'Glue-up & clamp',
    tools: ['barclamp', 'fclamp', 'springclamp', 'hammer', 'square'],
    title: ['Joints', 'That Hold', 'For Good.']
  },
  {
    id: 'cut',
    label: 'Cut to size',
    tools: ['handsaw', 'square', 'pencil', 'springclamp', 'glasses'],
    title: ['Measure', 'Twice,', 'Cut Once.']
  },
  {
    id: 'starter',
    label: 'First tool kit',
    tools: ['hammer', 'drill', 'bitset', 'handsaw', 'square', 'pencil', 'glasses'],
    title: ['Your First', 'Toolkit,', 'Sorted.']
  }
]

export const DEFAULT_PROJECT: ProjectId = 'all'

export const SPLASH = {
  enabled: true,
  oncePerSession: false,

  // Screens narrower than this skip the splash and open straight onto the hero
  skipBelow: 1024,
  firstStrike: 0.3,
  strikeEvery: 0.17,
  hold: 0.5,
  flight: 0.9,
  sparks: 9,
  storageKey: 'forge-splash-seen'
}

export const INTRO = { enabled: true, delay: 0.05, reveal: 1.4, scale: 1.08, blur: 14, beam: 1.8 }

export const BOARD = {
  dim: 0.8,
  lift: 6,
  liftScale: 1.018,
  shadowReach: 30,
  lampRest: { x: 22, y: 12 }
}

// Colours are sRGB 0–1; the base must match the page colour so the edges never show
export const SHADER = {
  base: [0.078, 0.078, 0.078] as [number, number, number],
  light: [1, 0.74, 0.52] as [number, number, number],
  intensity: 0.17,
  dust: 0.55,
  grain: 0.025,
  cursor: 0.35,
  speed: 1,
  resolution: 0.75
}

type OpeningType = {

  // False while the splash is forging the logo; the hero holds its entrances until it turns true
  opened: boolean
  open: () => void
}

export const OpeningContext = createContext<OpeningType>({ opened: true, open: () => {} })

export const useOpening = () => useContext(OpeningContext)

// False on the server, so the first client render matches it
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
