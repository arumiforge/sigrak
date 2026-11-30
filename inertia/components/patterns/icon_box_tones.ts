/**
 * Sizes and tones of the icon box (design system, Icon boxes; D-501,
 * D-503). Kept apart from the component so the unit tests load the
 * class lists in Node, and written out in full so Tailwind finds every
 * class in the source. Only token colours: no raw palette, no text-white.
 */

export const ICON_BOX_SIZES = ['sm', 'md', 'lg', 'xl'] as const
export type IconBoxSize = (typeof ICON_BOX_SIZES)[number]

/** Box classes and the icon size in px for each size. */
export const iconBoxSize: Record<IconBoxSize, { box: string; circle: string; icon: number }> = {
  sm: { box: 'size-8 rounded-lg', circle: 'size-8 rounded-full', icon: 16 },
  md: { box: 'size-10 rounded-xl', circle: 'size-10 rounded-full', icon: 20 },
  lg: { box: 'size-12 rounded-xl', circle: 'size-12 rounded-full', icon: 24 },
  xl: { box: 'size-16 rounded-2xl', circle: 'size-16 rounded-full', icon: 32 },
}

/** The 8 category hues (D-503), 1…8, plus "Lainnya" for the rest. */
export const CATEGORY_TONES = [
  'category-1',
  'category-2',
  'category-3',
  'category-4',
  'category-5',
  'category-6',
  'category-7',
  'category-8',
] as const
export type CategoryTone = (typeof CATEGORY_TONES)[number]

export const ICON_BOX_TONES = [
  'neutral',
  'primary',
  'success',
  'warning',
  'info',
  'destructive',
  ...CATEGORY_TONES,
  'category-other',
  'brand',
  'glass',
] as const
export type IconBoxTone = (typeof ICON_BOX_TONES)[number]

/**
 * Fill and icon colour per tone. Status tones only next to the status
 * text (D-445); a category tone is the category's hue at 14 % with the
 * icon in that hue (checked at 3:1 by contrast.mjs); `brand` is the
 * brand gradient for heroes and the one feature to notice; `glass` sits
 * over illustrations and gradients.
 */
export const iconBoxTone: Record<IconBoxTone, string> = {
  'neutral': 'bg-muted text-foreground',
  'primary': 'bg-accent text-accent-foreground',
  'success': 'bg-success-soft text-success',
  'warning': 'bg-warning-soft text-warning',
  'info': 'bg-info-soft text-info',
  'destructive': 'bg-destructive-soft text-destructive',
  'category-1': 'bg-category-1/14 text-category-1',
  'category-2': 'bg-category-2/14 text-category-2',
  'category-3': 'bg-category-3/14 text-category-3',
  'category-4': 'bg-category-4/14 text-category-4',
  'category-5': 'bg-category-5/14 text-category-5',
  'category-6': 'bg-category-6/14 text-category-6',
  'category-7': 'bg-category-7/14 text-category-7',
  'category-8': 'bg-category-8/14 text-category-8',
  'category-other': 'bg-muted text-category-other',
  'brand': 'bg-gradient-brand text-primary-foreground shadow-md',
  'glass': 'glass border border-glass-border text-foreground',
}

/**
 * The tone of the category at `index` (0-based) among `total`
 * categories: with more than 8, the first 7 keep their hue and the rest
 * are neutral as "Lainnya" (D-503).
 */
export function categoryTone(index: number, total = CATEGORY_TONES.length): IconBoxTone {
  if (index < 0) return 'category-other'
  const coloured = total > CATEGORY_TONES.length ? CATEGORY_TONES.length - 1 : CATEGORY_TONES.length
  return index < coloured ? CATEGORY_TONES[index] : 'category-other'
}
