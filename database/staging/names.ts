import type { Dice } from './random.js'

/**
 * Name parts for invented people (RS-31; web-baseline §3, §8): common
 * Indonesian given names combined at random, never a list of real
 * people. Every synthetic address sits on the reserved `.test` domain
 * (RFC 6761), so nothing can ever be delivered.
 */

export const STAGING_EMAIL_DOMAIN = 'staging.sigrak.test'

const FEMALE = [
  'Ayu',
  'Anisa',
  'Dewi',
  'Dian',
  'Endah',
  'Fitri',
  'Indah',
  'Intan',
  'Kartika',
  'Lestari',
  'Lina',
  'Maya',
  'Nur',
  'Novi',
  'Puji',
  'Putri',
  'Ratna',
  'Rina',
  'Sari',
  'Siti',
  'Sri',
  'Tri',
  'Wahyuni',
  'Wulan',
  'Yuni',
  'Nanik',
  'Erna',
  'Tutik',
  'Umi',
  'Rahma',
  'Laila',
  'Hana',
  'Aisyah',
  'Fatimah',
  'Khoirun',
  'Retno',
  'Eka',
  'Mega',
  'Ika',
  'Nia',
] as const

const MALE = [
  'Agus',
  'Ahmad',
  'Arif',
  'Bambang',
  'Budi',
  'Dedi',
  'Dwi',
  'Eko',
  'Fajar',
  'Hadi',
  'Hendra',
  'Imam',
  'Joko',
  'Kurnia',
  'Muhammad',
  'Nur',
  'Rahmat',
  'Rizki',
  'Slamet',
  'Sugeng',
  'Teguh',
  'Wahyu',
  'Yusuf',
  'Andi',
  'Bayu',
  'Danang',
  'Gilang',
  'Ilham',
  'Lukman',
  'Ridwan',
  'Taufik',
  'Heru',
  'Anton',
  'Galih',
  'Wawan',
  'Yoga',
  'Rudi',
  'Doni',
  'Fikri',
  'Zainal',
] as const

const SECOND = [
  'Pratama',
  'Saputra',
  'Wijaya',
  'Hidayat',
  'Nugroho',
  'Setiawan',
  'Kurniawan',
  'Santoso',
  'Susanto',
  'Prasetyo',
  'Wibowo',
  'Purnomo',
  'Rahayu',
  'Lestari',
  'Handayani',
  'Wulandari',
  'Utami',
  'Safitri',
  'Anggraini',
  'Permata',
  'Maharani',
  'Puspita',
  'Rahmawati',
  'Kusuma',
  'Hakim',
  'Fauzi',
  'Ramadhan',
  'Firmansyah',
  'Hasanah',
  'Mufidah',
  'Aminah',
  'Zahra',
  'Syahputra',
  'Hartono',
  'Sulistyo',
  'Haryanto',
  'Mulyani',
  'Astuti',
  'Fitriani',
  'Septiani',
] as const

const TEACHER_TITLES = ['S.Pd.', 'S.Pd.', 'S.Pd.', 'S.Pd.SD', 'M.Pd.', 'S.Pd.I.', null] as const
const MI_TITLES = ['S.Pd.I.', 'S.Pd.I.', 'S.Ag.', 'S.Pd.', 'M.Pd.I.', null] as const

export interface Person {
  name: string
  /** first.second, lower case, for addresses. */
  handle: string
}

export function personName(dice: Dice, options: { title?: 'sd' | 'mi' | null } = {}): Person {
  const given = dice.chance(0.5) ? dice.pick(FEMALE) : dice.pick(MALE)
  const second = dice.pick(SECOND)
  const titles = options.title === 'mi' ? MI_TITLES : options.title === 'sd' ? TEACHER_TITLES : []
  const title = titles.length > 0 ? dice.pick(titles) : null
  return {
    name: title ? `${given} ${second}, ${title}` : `${given} ${second}`,
    handle: `${given}.${second}`.toLowerCase(),
  }
}

/** A unique synthetic address: `<handle>.<n>@staging.sigrak.test`. */
export function syntheticEmail(handle: string, serial: number) {
  return `${handle}.${serial}@${STAGING_EMAIL_DOMAIN}`
}

/** The fixed address of a documented demo account. */
export function demoEmail(key: string) {
  return `demo.${key}@${STAGING_EMAIL_DOMAIN}`
}

/**
 * An 18-digit NIP that passes the profile rule (`^[0-9]{18}$`) but can
 * never be real: the appointment month (digits 13–14) is 00.
 */
export function fakeNip(dice: Dice) {
  const year = dice.int(1968, 1998)
  const month = String(dice.int(1, 12)).padStart(2, '0')
  const day = String(dice.int(1, 28)).padStart(2, '0')
  const appointed = String(Math.min(2024, year + dice.int(22, 30)))
  return `${year}${month}${day}${appointed}00${dice.int(1, 2)}${dice.digits(3)}`
}

/**
 * An 8-digit NPSN that cannot clash with a real one: real NPSN do not
 * start with 99 (SIGRAK's own directory never holds one).
 */
export function fakeNpsn(serial: number) {
  return `99${String(serial).padStart(6, '0')}`
}

const STREETS = [
  'Melati',
  'Kenanga',
  'Flamboyan',
  'Cempaka',
  'Mawar',
  'Anggrek',
  'Dahlia',
  'Teratai',
  'Pendidikan',
  'Merdeka',
  'Pemuda',
  'Kartini',
  'Pahlawan',
  'Veteran',
  'Delima',
  'Sawo',
] as const

export function syntheticAddress(dice: Dice, district: string | null) {
  const street = `Jalan Contoh ${dice.pick(STREETS)} No. ${dice.int(1, 120)}`
  return district ? `${street}, ${district}` : street
}

const MI_NAMES = [
  'Al-Hidayah',
  'Nurul Huda',
  'Miftahul Ulum',
  'Darul Falah',
  'Al-Ikhlas',
  'Roudlotul Athfal',
  'Tarbiyatul Banin',
  'Mathalibul Huda',
  'Nahdlatul Ulama',
  'Al-Ma’arif',
  'Hidayatul Mubtadiin',
] as const

/** Invented school names; every one carries "Contoh" so nobody mistakes it for a real school. */
export function schoolName(dice: Dice, level: 'sd' | 'mi', serial: number, district: string) {
  if (level === 'mi') return `MI Contoh ${dice.pick(MI_NAMES)} ${serial} ${district}`
  return dice.chance(0.8)
    ? `SD Negeri Contoh ${serial} ${district}`
    : `SD Contoh Tunas Bangsa ${serial} ${district}`
}
