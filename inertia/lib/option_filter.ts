/**
 * Filtering for the combobox, multi-select and autocomplete
 * (`inertia/components/ui/`): case and accents are ignored, every word
 * of the query must appear somewhere in the label or its keywords, and
 * options whose label starts with the query come first. Plain functions,
 * so the unit tests load them in Node.
 */

export type Option = {
  value: string
  label: string
  /** A second line under the label (a region, a code). */
  description?: string
  /** Extra words that should find the option ("matematika" for "MTK"). */
  keywords?: string[]
  disabled?: boolean
}

/** Lower case, accents and repeated spaces removed: "Sekolah  Dasar É" → "sekolah dasar e". */
export function normalizeSearch(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

/** The options that match `query`, label prefix matches first, otherwise in their given order. */
export function filterOptions<T extends Option>(options: readonly T[], query: string): T[] {
  const needle = normalizeSearch(query)
  if (!needle) return [...options]
  const words = needle.split(' ')
  const scored: { option: T; rank: number; index: number }[] = []
  options.forEach((option, index) => {
    const label = normalizeSearch(option.label)
    const haystack = [label, ...(option.keywords ?? []).map(normalizeSearch)].join(' ')
    if (!words.every((word) => haystack.includes(word))) return
    const rank = label.startsWith(needle) ? 0 : label.includes(needle) ? 1 : 2
    scored.push({ option, rank, index })
  })
  return scored.sort((a, b) => a.rank - b.rank || a.index - b.index).map(({ option }) => option)
}

/**
 * The next enabled option index from `current` in `direction`, wrapping
 * around; -1 when every option is disabled or the list is empty.
 */
export function nextEnabledIndex(
  options: readonly Pick<Option, 'disabled'>[],
  current: number,
  direction: 1 | -1
): number {
  const count = options.length
  for (let step = 1; step <= count; step++) {
    const index = (((current + direction * step) % count) + count) % count
    if (!options[index]?.disabled) return index
  }
  return -1
}
