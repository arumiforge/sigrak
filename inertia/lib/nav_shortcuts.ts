import type { IconName } from '~/components/icon'

/**
 * `G` then a letter opens a menu (D-505). One fixed letter per nav item
 * key of inertia/lib/navigation.ts, per area, so a page keeps its letter
 * whichever role or ability shows it. A menu without a letter here gets
 * no sequence (it stays in the palette). The `?` sheet lists the ones a
 * person can use.
 */
export type NavArea = 'app' | 'admin'

/** On app. these stay free for the teacher's menus of R5 (D-505). */
export const RESERVED_APP_LETTERS = ['H', 'D', 'B', 'A', 'K'] as const

/**
 * app. letters. K (Kalender, Kelas, Kabar) and A (Akun) are reserved,
 * so:
 * - calendar L: kaLender, the strongest sound after the K;
 * - classes R: Rombel, the school word operators use for a class;
 * - teachers G: Guru ("G G");
 * - timetable and my_timetable J: Jadwal. They never show together
 *   (operator has Jadwal, teacher has Jadwal mengajar, appMenus);
 * - school_years T: Tahun ajaran;
 * - extracurricular E: Ekstrakurikuler;
 * - packages P: Paket daerah;
 * - proposals U: Usulan;
 * - Kabar I: Info (K and A are reserved, B is Buat);
 * - Akun S: Setelan, the settings letter of most web apps.
 */
export const APP_NAV_LETTERS: Readonly<Record<string, string>> = {
  calendar: 'L',
  classes: 'R',
  teachers: 'G',
  timetable: 'J',
  my_timetable: 'J',
  school_years: 'T',
  extracurricular: 'E',
  packages: 'P',
  proposals: 'U',
  news: 'I',
  account: 'S',
}

/**
 * admin. letters, from the first letter of the menu name where it is
 * free: Ringkasan H (home, as in most apps), Sekolah S, Pengguna U
 * (User), Akses awal A, Direktori sekolah D, Perubahan Wilayah W,
 * Kalender wilayah L (as on app.), Kabar I (as on app.), Acara E
 * (Event), Cerita Sekolah C, Bantuan B, Bank Masalah M, Forum F,
 * Kurikulum K, Pengaturan P, Staf T (its group is Tim), Peran R, Akun N
 * (akuN; A, K and U are taken). The rarer system pages (Integrasi,
 * Model AI, Kesehatan sistem, …) have no letter and stay in the
 * palette.
 */
export const ADMIN_NAV_LETTERS: Readonly<Record<string, string>> = {
  home: 'H',
  schools: 'S',
  users: 'U',
  early_access: 'A',
  directory: 'D',
  region_changes: 'W',
  calendar: 'L',
  announcements: 'I',
  events: 'E',
  stories: 'C',
  help_requests: 'B',
  problems: 'M',
  forum: 'F',
  curriculum: 'K',
  settings: 'P',
  staff: 'T',
  access: 'R',
  account: 'N',
}

export const NAV_LETTERS: Readonly<Record<NavArea, Readonly<Record<string, string>>>> = {
  app: APP_NAV_LETTERS,
  admin: ADMIN_NAV_LETTERS,
}

/** "G L" for a nav item key in an area, or undefined. */
export function navShortcut(area: NavArea, key: string): string | undefined {
  const letter = NAV_LETTERS[area][key]
  return letter ? `G ${letter}` : undefined
}

export type NavTarget = { key: string; href: string; label: string; icon: IconName }

/**
 * Pages outside the menu that still get a sequence: Kabar (a header
 * button on app.; on admin. it is a menu item) and Akun.
 */
export function extraNavTargets(area: NavArea): NavTarget[] {
  if (area === 'app') {
    return [
      { key: 'news', href: '/kabar', label: 'nav.news', icon: 'news' },
      { key: 'account', href: '/akun', label: 'nav.account', icon: 'user' },
    ]
  }
  return [{ key: 'account', href: '/akun', label: 'nav.account', icon: 'user' }]
}

export function isNavArea(value: unknown): value is NavArea {
  return value === 'app' || value === 'admin'
}
