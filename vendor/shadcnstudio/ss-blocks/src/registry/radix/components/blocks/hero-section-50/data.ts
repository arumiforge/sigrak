// React Imports
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react'

// Third-party Imports
import type { Transition } from 'motion/react'

export const DISPLAY = 'font-[family-name:"Inter",ui-sans-serif,system-ui,sans-serif]'

export const SANS = 'font-[family-name:"Figtree",ui-sans-serif,system-ui,sans-serif]'

export const MONO = 'font-[family-name:"IBM_Plex_Mono",ui-monospace,"Courier_New",monospace]'

export const EASE_OUT = 'ease-[cubic-bezier(0.16,1,0.3,1)]'

// The outlined pill's orange disc, shared by the contact button and the book's arrow
export const CTA_MARK = `relative grid size-(--el-cta-mark) place-items-center overflow-hidden rounded-full bg-primary text-background transition-transform duration-400 ${EASE_OUT}`

export const CTA_ARROW = `absolute size-[44%] transition-transform duration-500 ${EASE_OUT}`

// Temporary local file in public/images; swap for a studio CDN URL (with ?width=&format=auto) before shipping
export const IMAGES = {
  portrait: {
    src: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/elias-author-portrait.webp',
    width: 1072,
    height: 1336,
    alt: 'Elias Monroe, in a dark coat and round glasses, looking up and away'
  }
}

export const BRAND = { name: 'Elias', href: '#top' }

export const NAV_LINKS = {
  left: [
    { label: 'Home', href: '#top', active: true },
    { label: 'About me', href: '#about' }
  ],
  right: [
    { label: 'Books', href: '#books' },
    { label: 'Journal', href: '#journal' }
  ]
}

export const NAV_CTA = { label: 'Contact', href: '#contact' }

export const NAV_STATUS = { label: 'Now writing', detail: 'Book two' }

export const NAME = { first: 'Elias', last: 'Monroe' }

export const INTRO = {
  roles: ['Author', 'Thinker', 'Researcher'],
  headline: ['Stories and ideas', 'for a more thoughtful', 'tomorrow.'],
  description: 'I write about human behavior, modern work, and the ideas that shape a better, more intentional life.'
}

export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: '#' },
  { label: 'Twitter', href: '#' },
  { label: 'Instagram', href: '#' }
]

// The spotlight's masks: the originals show outside the circle, the ink twins inside it (1px apart so no seam shows)
export const MASK_OUTSIDE =
  'lg:[@media(min-aspect-ratio:5/4)]:[mask-image:radial-gradient(circle_var(--el-spot-r,0px)_at_var(--el-spot-x,0px)_var(--el-spot-y,0px),transparent_calc(var(--el-spot-r,0px)_-_1px),#000_calc(var(--el-spot-r,0px)_+_1px))]'

export const MASK_INSIDE =
  'lg:[@media(min-aspect-ratio:5/4)]:[mask-image:radial-gradient(circle_var(--el-spot-r,0px)_at_var(--el-spot-x,0px)_var(--el-spot-y,0px),#000_calc(var(--el-spot-r,0px)_+_1px),transparent_calc(var(--el-spot-r,0px)_+_2px))]'

export type BookType = {
  label: string
  title: string
  coverLines: string[]
  topics: string[]
  art: 'sunrise' | 'lamp' | 'path' | 'days'
  colors: { cover: string; type: string; spine: string }
  chapter: string
  chapterTitle: string
  text: string
}

export const BOOKS: BookType[] = [
  {
    label: 'The Latest Book',
    title: 'A More Intentional Life',
    coverLines: ['A more', 'inten-', 'tional', 'life'],
    topics: ['Ideas', 'Behavior', 'Life'],
    art: 'sunrise',
    colors: { cover: '#f8dccb', type: '#171412', spine: '#ff9f80' },
    chapter: 'Chapter one',
    chapterTitle: 'The quiet hours',
    text: 'The quiet hours are where we decide who we become. Not in the meetings we fill, but in the unclaimed minutes between them, when no one is asking anything of us at all.'
  },
  {
    label: 'Also by Elias',
    title: 'Deep Work, Light Life',
    coverLines: ['Deep', 'work,', 'light', 'life'],
    topics: ['Work', 'Focus', 'Craft'],
    art: 'lamp',
    colors: { cover: '#d3e3d2', type: '#171412', spine: '#8fb59a' },
    chapter: 'Chapter one',
    chapterTitle: 'Busy is not useful',
    text: 'Most of what fills a working day is motion, not progress. The work that matters rarely shouts; it waits for a quiet hour and a single, unbroken thought.'
  },
  {
    label: 'Also by Elias',
    title: 'Notes on Being Here',
    coverLines: ['Notes', 'on being', 'here'],
    topics: ['Attention', 'Presence', 'Habit'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#171412', spine: '#b4a6d8' },
    chapter: 'Chapter one',
    chapterTitle: 'The long walk home',
    text: 'Attention is the rarest form of generosity. To give it, we have to put something down first: the phone, the plan, the small need to be somewhere else.'
  },
  {
    label: 'Also by Elias',
    title: 'Small Days, Long Life',
    coverLines: ['Small', 'days,', 'long', 'life'],
    topics: ['Time', 'Habit', 'Meaning'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#171412', spine: '#a3c8de' },
    chapter: 'Chapter one',
    chapterTitle: 'One honest page',
    text: 'A life is made of ordinary days. Change what one of them holds, one honest page, one slow meal, one call returned, and the years begin to follow.'
  }
]

export const BOOK_CARD = { href: '#books', open: 'Open', close: 'Close and show the next book', folio: '1' }

export const TOMORROW_LETTER = {
  eyebrow: 'A letter to tomorrow',
  greeting: 'Dear tomorrow,',
  stamp: 'Seal & send',
  postmark: 'Tomorrow',
  seal: 'E',
  sealing: 'Sealed for tomorrow',
  messages: [
    'I will put my phone in the drawer and finish one thing I care about.',
    'I will take the long walk home and listen more than I speak.',
    'I will write one honest page before I open my inbox.',
    'I will say no to one meeting and yes to one quiet hour.'
  ],
  counter: 'Letter'
}

// Every delay is in seconds from the moment the hero mounts; distances are in px at full size
export const MOTION = {
  ease: [0.16, 1, 0.3, 1] as const,
  delays: { nav: 0, first: 0.1, last: 0.25, portrait: 0.4, book: 0.6, pad: 0.7, intro: 0.8, socials: 1.15 },
  letterStagger: 0.055,
  depth: { portrait: 14, first: 6, last: 9 },
  letter: { perCharacter: 0.075, pauseAfterPunctuation: 0.36, beforeSeal: 1.4, press: 0.8, sealHold: 4.8 },
  bookTilt: 14,
  bookOpen: 34,
  bookCycle: 3,
  spotlight: { radius: 145, readyAfter: 2.1 },
  cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Click' }
}

export const MEDIA = {
  finePointer: '(hover: hover) and (pointer: fine)',
  composition: '(min-width: 1024px) and (min-aspect-ratio: 5/4)',
  reducedMotion: '(prefers-reduced-motion: reduce)'
}

// Seconds from the moment the display font is ready
export const SPLASH = {
  drawAt: 0.1,
  drawDuration: 0.75,
  floodAt: 0.7,
  floodDuration: 0.65,
  openAt: 1.4,
  openDuration: 0.85,
  fontTimeout: 1.2
}

export const IntroContext = createContext(true)

export const useIntroStarted = () => useContext(IntroContext)

export const OnScreenContext = createContext(true)

export const useHeroOnScreen = () => useContext(OnScreenContext)

// The reveal's timing: the shared ease from its delay, or instant under reduced motion so the hero simply appears
export const reveal = (reduceMotion: boolean | null, delay: number, duration = 1): Transition => {
  return reduceMotion ? { duration: 0 } : { delay, duration, ease: MOTION.ease }
}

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
