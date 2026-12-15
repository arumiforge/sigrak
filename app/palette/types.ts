/**
 * One row of the palette's Cari group (UX-04, D-506). `id` is a public
 * key (public id, slug, item key or the record's URL), never an
 * internal numeric id; `href` is the page the row opens; `icon` a name
 * from the palette's icon map.
 */
export const SEARCH_GROUPS = [
  'classes',
  'teachers',
  'calendar',
  'kabar',
  'schools',
  'users',
  'staff',
  'help_requests',
  'regions',
  'setting_changes',
  'settings',
] as const

export type SearchGroup = (typeof SEARCH_GROUPS)[number]

export interface SearchResult {
  group: SearchGroup
  id: string
  title: string
  subtitle: string | null
  href: string
  icon: string
}

export interface SearchResponse {
  query: string
  results: SearchResult[]
}
