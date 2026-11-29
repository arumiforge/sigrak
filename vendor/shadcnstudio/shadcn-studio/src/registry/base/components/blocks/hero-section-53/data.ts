// React Imports
import { useCallback, useSyncExternalStore } from 'react'

export const BRAND = {
  name: 'Nightpulse',
  href: '#'
}

export const NAV = {
  links: [
    { label: 'Line-up', href: '#' },
    { label: 'Stages', href: '#' },
    { label: 'Tickets', href: '#' },
    { label: 'Venue', href: '#' },
    { label: 'FAQ', href: '#' }
  ],
  signIn: { label: 'Sign in', href: '#' },
  cta: { label: 'Get Tickets', href: '#' }
}

export const COPY = {
  eyebrow: 'Summer Weekender 2027 · Riverside Park',
  headline: ['Feel it', 'live.'],
  lede: 'Three nights, four stages and sixty-plus artists under one open sky.',
  primary: { label: 'Get Tickets', note: 'Early bird', href: '#' },
  secondary: { label: 'See the line-up', href: '#' },
  countdown: 'Doors open in',
  dates: 'Fri 16 — Sun 18 July',
  venue: { label: 'Riverside Park', href: '#' },
  lineup: 'Line-up'
}

// When the countdown runs out; local time of the visitor's browser
export const EVENT_DATE = '2027-07-16T18:00:00'

export const SCENES = [
  {
    stage: 'Main Stage',
    when: 'Fri 16 Jul',
    headliner: 'Nova Reyes',
    tint: '#FFB45C',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-main-stage.webp',
    tile: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-main-stage.webp',
    alt: 'A festival crowd facing a main stage lit gold through smoke'
  },
  {
    stage: 'The Arena',
    when: 'Sat 17 Jul',
    headliner: 'The Lowlights',
    tint: '#5CF2C8',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-arena.webp',
    tile: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-confetti.webp',
    alt: 'Confetti falling over an arena crowd under green, blue and pink lights'
  },
  {
    stage: 'Warehouse',
    when: 'Sat 17 Jul',
    headliner: 'Sable & June',
    tint: '#FF6FB5',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-warehouse.webp',
    tile: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-warehouse.webp',
    alt: 'A DJ and an MC on a club stage cut through with pink and blue lasers'
  },
  {
    stage: 'Garden',
    when: 'Sun 18 Jul',
    headliner: 'Kito Vale',
    tint: '#FF9A7A',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-garden.webp',
    tile: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/nightpulse-garden.webp',
    alt: 'A fan making a heart with their hands in front of a warmly lit stage'
  }
]

// The two stages shown as small photo tiles beside the countdown, by their place in SCENES
export const TILES = [2, 1]

// Names in the scrolling strip along the foot; every other one is set in outline
export const LINEUP = [
  'Nova Reyes',
  'The Lowlights',
  'Kito Vale',
  'Sable & June',
  'Mira Okafor',
  'Deep Hours',
  'Juno Park',
  'The Hollow Hours'
]

export const SHOW = {
  // How long each stage stays in the big tile before the next takes over, in seconds
  hold: 7,

  // How long one photo takes to fade into the next, in seconds
  fade: 1.2,

  // How much each photo eases out of a slow zoom while it is up; 1 is no zoom
  zoom: 1.08,

  // How far the big photo drifts with the pointer, in px; 0 turns the drift off
  drift: 12,

  // Seconds for the line-up strip to travel its own length; higher is slower
  marquee: 38,

  // Darkness behind the headline at the foot of the big tile, 0–1
  scrim: 0.78
}

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export const DISPLAY = 'font-[family-name:"Anton","Impact",ui-sans-serif,system-ui,sans-serif]'

export const SANS = 'font-[family-name:"Albert_Sans",ui-sans-serif,system-ui,sans-serif]'

export const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-foreground'

export const FRAME = 'px-3 sm:px-4 lg:px-5'

// The reset every studio Button in this block starts from, before its own sizes and colours
export const BARE =
  'h-auto min-h-0 gap-0 rounded-none border-0 bg-transparent p-0! text-[length:inherit] leading-[1.5] font-normal hover:bg-transparent'

// A square outlined icon button: the stage arrows and the line-up's pause
export const ICON_BUTTON =
  'grid size-10 cursor-pointer place-items-center rounded-[10px] border border-[rgba(255,255,255,0.18)] text-foreground transition-[border-color,background-color] duration-200 hover:border-[rgba(255,255,255,0.45)] hover:bg-[rgba(255,255,255,0.08)] pointer-coarse:size-11'

// A tile's surface: the photo shows only while it loads
export const TILE = 'rounded-[20px] bg-(--np-panel)'

export const FLAT = 'border border-border bg-(--np-flat)'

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
