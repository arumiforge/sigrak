/**
 * The copy rules every Indonesian UI text follows (D-471, D-581): the
 * mechanical EYD V checks (summed up in docs/drafts/eyd-rules.md), the
 * plain-copy rules of the design system (D-098, D-382) and the
 * `{placeholder}` rule. The lang-file tests run them over
 * resources/lang/id; the text-override save path runs them on propose,
 * approve and apply and refuses a failing text with the rule's message
 * (`configuration.copy_checks.<rule>`).
 */

export type CopyRule =
  | 'empty'
  | 'edge_space'
  | 'double_space'
  | 'ellipsis'
  | 'ampersand'
  | 'stacked_marks'
  | 'emoji'
  | 'hidden_characters'
  | 'double_braces'
  | 'unbalanced_braces'
  | 'placeholder_name'
  | 'banned_word'
  | 'old_term'
  | 'product_name'
  | 'spelling'
  | 'prepositions'
  | 'money'
  | 'times'
  | 'reduplication'
  | 'pronoun'
  | 'pun'
  | 'label_period'
  | 'label_capitals'
  | 'spacing'
  | 'abbreviations'
  | 'placeholders'
  | 'too_long'

/** One finding of a rule: an English note for developers, params for the message. */
export type CopyFinding = { detail: string; params?: Record<string, string> }

/** One finding with its rule and the Indonesian message key. */
export type CopyProblem = CopyFinding & { rule: CopyRule; messageKey: string }

export type CopyCheck = {
  rule: CopyRule
  run: (value: string, key: string) => CopyFinding[]
}

export const COPY_MESSAGE_PREFIX = 'configuration.copy_checks'

export const messageKeyOf = (rule: CopyRule) => `${COPY_MESSAGE_PREFIX}.${rule}`

const finding = (detail: string, params?: Record<string, string>): CopyFinding =>
  params ? { detail, params } : { detail }

/**
 * Characters a reader cannot see or that reorder what they see: control
 * characters other than the newline (tabs, NUL, escapes), format
 * characters such as zero-width spaces, joiners, soft hyphens and the
 * right-to-left and isolate marks, line and paragraph separators, and
 * lone surrogates, private-use and unassigned code points, and the
 * letters and marks that draw nothing: the combining grapheme joiner
 * (U+034F), the Hangul fillers (U+115F, U+1160, U+3164, U+FFA0), the
 * blank Braille pattern (U+2800) and the variation selectors (U+FE00 to
 * U+FE0F, U+E0100 to U+E01EF), D-581. Emoji sequences use joiners and
 * selectors too; they are refused by the emoji rule anyway.
 */
export const HIDDEN_CHARACTERS =
  /(?!\n)[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{Zl}\p{Zp}\u034F\u115F\u1160\u3164\uFFA0\u2800\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/u

/** Placeholder names are code, not copy. */
export const cleanPlaceholders = (value: string) => value.replace(/\{\w+\}/g, '{}')

/* ------------------------------------------------------------------ */
/* Plain copy (design system)                                          */
/* ------------------------------------------------------------------ */

function plain(value: string): Array<CopyFinding & { rule: CopyRule }> {
  const found: Array<CopyFinding & { rule: CopyRule }> = []
  const add = (rule: CopyRule, detail: string, params?: Record<string, string>) =>
    found.push({ rule, ...finding(detail, params) })
  if (value.trim() === '') add('empty', 'empty')
  if (value !== value.trim()) add('edge_space', 'leading or trailing space')
  if (/ {2}/.test(value)) add('double_space', 'double space')
  if (value.includes('...')) add('ellipsis', 'use "…" instead of "..."')
  if (/(^|\s)&(\s|$)/.test(value)) add('ampersand', 'use "dan" instead of "&"')
  if (/!{2,}|\?{2,}/.test(value)) add('stacked_marks', 'stacked ! or ?')
  if (/\p{Extended_Pictographic}/u.test(value)) add('emoji', 'no emoji')
  const hidden = value.match(HIDDEN_CHARACTERS)
  if (hidden) {
    const code = (hidden[0].codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')
    add('hidden_characters', `hidden or control character U+${code}`, { code: `U+${code}` })
  }
  if (value.includes('{{')) add('double_braces', 'use {name} placeholders')
  let depth = 0
  for (const character of value) {
    if (character === '{') depth++
    if (character === '}') depth--
    if (depth < 0 || depth > 1) break
  }
  if (depth !== 0) add('unbalanced_braces', 'unbalanced { }')
  for (const name of value.match(/\{([^}]*)\}/g) ?? []) {
    if (!/^\{[a-zA-Z_]\w*\}$/.test(name)) add('placeholder_name', `placeholder ${name}`)
  }
  return found
}

/** The plain-copy rules, run on the raw value. */
export function plainProblems(value: string): CopyProblem[] {
  return plain(value).map((item) => ({ ...item, messageKey: messageKeyOf(item.rule) }))
}

/**
 * Words that never appear in UI copy (design system "Banned words",
 * D-300, D-311, D-281, D-210, D-322, D-382) and old terms replaced by
 * the standard ones (design system "Terms", D-098).
 */
export const BANNED_WORDS = [
  'tunggakan',
  'kurang bayar',
  'belum lunas',
  'teguran',
  'tanda tangan elektronik',
  'siswa',
  'P5',
  'taraf serap',
  'absensi',
  'presensi',
]

export const OLD_TERMS: Record<string, string> = {
  'download': 'Unduh',
  'generate': 'Buat',
  'generator': 'Buat',
  'prompt': '(never shown)',
  'template': 'Templat',
  'modul ajar': 'RPM',
  'bank modul': 'Dokumen Saya',
  'worksheet': 'LKPD',
  'api key': 'Kunci AI',
  'letterhead': 'Kop',
  'kop surat': 'Kop',
  'tutorial': 'Bantuan',
  'dashboard': 'Ringkasan / Hari Ini',
  'password': 'Kata sandi',
  'username': 'Nama pengguna',
  'instansi': 'Sekolah',
  'super admin': 'Tim SIGRAK / admin sekolah',
  'hak akses': 'Peran',
  'role': 'Peran',
  'cloud': 'tersimpan di akun',
  'firestore': 'tersimpan di akun',
  'firebase': 'tersimpan di akun',
  'sinkronisasi': 'tersimpan di akun',
  'edit': 'Ubah',
  'reset': 'Kembalikan / Atur ulang',
  'mutasi': 'Pindah dan keluar',
  'regu piket': 'Kelompok piket',
  'iuran': 'Sumbangan sukarela',
  'cerdas': '(no decoration)',
  'canggih': '(no decoration)',
  'gagal': '… belum berhasil',
  'error': 'plain words',
  'file': 'Berkas (D-472)',
}

/**
 * Exceptions by key, for copy that must name an old word, e.g. help
 * search text that still finds "absensi" (D-382).
 */
export const ALLOWED_WORDS: Record<string, string[]> = {
  // The brand promise keeps "tanpa menulis prompt" on the public site (D-017, D-459).
  'marketing.home.hero.lead': ['prompt'],
  'auth.panel.promise': ['prompt'],
  // Search synonyms only: old terms people still type find the new name
  // in the command palette and are never shown (interaction-patterns.md).
  'palette.keywords.app.account': ['password', 'username'],
  'palette.keywords.admin.account': ['password', 'username'],
  'palette.keywords.admin.home': ['dashboard'],
  'palette.keywords.admin.access': ['hak akses', 'role'],
  'palette.keywords.admin.integrations': ['api key'],
  'palette.keywords.help.ask': ['tutorial'],
}

/**
 * The brand line "Kerja guru, lebih sigrak." (D-017) uses the word
 * "sigrak" (nimble), not the product name, so it stays lowercase.
 */
export const BRAND_LINE_KEYS = new Set([
  'marketing.site.tagline',
  'marketing.home.hero.headline_accent',
  'auth.panel.tagline',
])

export function wordPattern(word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu')
}

/**
 * Spellings of the product name other than "SIGRAK" (D-469; the
 * wordmark is lower case, D-515). Domain names such as `app.sigrak.com` are
 * not the product name and stay lowercase.
 */
export function productNameSpellings(value: string) {
  return [...value.matchAll(/(?<![\p{L}@.])sigrak(?![\p{L}]|\.[a-z])/giu)]
    .map((match) => match[0])
    .filter((found) => found !== 'SIGRAK')
}

function bannedWords(value: string, key: string) {
  const allowed = ALLOWED_WORDS[key] ?? []
  return BANNED_WORDS.filter(
    (word) => !allowed.includes(word) && wordPattern(word).test(value)
  ).map((word) => finding(`banned word "${word}"`, { word }))
}

function oldTerms(value: string, key: string) {
  const allowed = ALLOWED_WORDS[key] ?? []
  return Object.entries(OLD_TERMS)
    .filter(([word]) => !allowed.includes(word) && wordPattern(word).test(value))
    .map(([word, replacement]) => finding(`old term "${word}", use "${replacement}"`, { word }))
}

function productName(value: string, key: string) {
  if (BRAND_LINE_KEYS.has(key)) return []
  return productNameSpellings(value).map((found) =>
    finding(`"${found}", write "SIGRAK"`, { word: found })
  )
}

/** Banned words, old terms and the product name; run on the cleaned value. */
export const WORD_CHECKS: CopyCheck[] = [
  { rule: 'banned_word', run: bannedWords },
  { rule: 'old_term', run: oldTerms },
  { rule: 'product_name', run: productName },
]

/* ------------------------------------------------------------------ */
/* EYD V (D-471)                                                       */
/* ------------------------------------------------------------------ */

/** Letters and digits on either side mean "inside a word". */
const B = '(?<![\\p{L}\\p{N}])'
const E = '(?![\\p{L}\\p{N}])'
const word = (body: string, flags = 'iu') => new RegExp(`${B}(?:${body})${E}`, flags)

/**
 * Non-standard spellings and their KBBI/EYD standard forms. Only forms
 * that are never right in SIGRAK copy belong here; words with a second
 * meaning ("rubah" is a fox) stay out.
 */
export const MISSPELLINGS: Record<string, string> = {
  'praktek': 'praktik',
  'analisa': 'analisis',
  'menganalisa': 'menganalisis',
  'kwalitas': 'kualitas',
  'kwalifikasi': 'kualifikasi',
  'kwitansi': 'kuitansi',
  'kwartal': 'kuartal',
  'kwota': 'kuota',
  'nasehat': 'nasihat',
  'apotik': 'apotek',
  'sistim': 'sistem',
  'jadual': 'jadwal',
  'ijin': 'izin',
  'mengijinkan': 'mengizinkan',
  'perijinan': 'perizinan',
  'resiko': 'risiko',
  'standarisasi': 'standardisasi',
  'standart': 'standar',
  'ekstra kurikuler': 'ekstrakurikuler',
  'ekstra-kurikuler': 'ekstrakurikuler',
  'ekstrakulikuler': 'ekstrakurikuler',
  'ko kurikuler': 'kokurikuler',
  'ko-kurikuler': 'kokurikuler',
  'walikelas': 'wali kelas',
  'wali-kelas': 'wali kelas',
  'orangtua': 'orang tua',
  'orang-tua': 'orang tua',
  'silahkan': 'silakan',
  'terimakasih': 'terima kasih',
  'aktifitas': 'aktivitas',
  'efektifitas': 'efektivitas',
  'kreatifitas': 'kreativitas',
  'produktifitas': 'produktivitas',
  'obyek': 'objek',
  'obyektif': 'objektif',
  'subyek': 'subjek',
  'subyektif': 'subjektif',
  'propinsi': 'provinsi',
  'tehnik': 'teknik',
  'tekhnik': 'teknik',
  'tehnologi': 'teknologi',
  'merubah': 'mengubah',
  'dirubah': 'diubah',
  'perubah': 'pengubah',
  'ketrampilan': 'keterampilan',
  'trampil': 'terampil',
  'himbauan': 'imbauan',
  'menghimbau': 'mengimbau',
  'hapal': 'hafal',
  'menghapal': 'menghafal',
  'nomer': 'nomor',
  'fotocopy': 'fotokopi',
  'foto kopi': 'fotokopi',
  'antri': 'antre',
  'antrian': 'antrean',
  'sekedar': 'sekadar',
  'jaman': 'zaman',
  'ijasah': 'ijazah',
  'terlanjur': 'telanjur',
  'karir': 'karier',
  'kadaluarsa': 'kedaluwarsa',
  'kadaluwarsa': 'kedaluwarsa',
  'diagnosa': 'diagnosis',
  'hipotesa': 'hipotesis',
  'metoda': 'metode',
  'frekwensi': 'frekuensi',
  'konkrit': 'konkret',
  'kongkrit': 'konkret',
  'koordinir': 'koordinasi',
  'mengkoordinir': 'mengoordinasi',
  'kordinasi': 'koordinasi',
  'managemen': 'manajemen',
  'menejemen': 'manajemen',
  'pebruari': 'Februari',
  'nopember': 'November',
  "jum'at": 'Jumat',
  'sholat': 'salat',
  'shalat': 'salat',
  'ramadhan': 'Ramadan',
  'adzan': 'azan',
  "do'a": 'doa',
  'ustadz': 'ustaz',
  'wudhu': 'wudu',
  'rapot': 'rapor',
  'raport': 'rapor',
  'katagori': 'kategori',
  'tauladan': 'teladan',
  'ihlas': 'ikhlas',
  'faham': 'paham',
  'nafas': 'napas',
  'kuatir': 'khawatir',
  'mesjid': 'masjid',
  'mempengaruhi': 'memengaruhi',
  'mentaati': 'menaati',
  'mensukseskan': 'menyukseskan',
  'menterjemahkan': 'menerjemahkan',
  'mensosialisasikan': 'menyosialisasikan',
  'mengkonfirmasi': 'mengonfirmasi',
  'mengkoreksi': 'mengoreksi',
  'mengkomunikasikan': 'mengomunikasikan',
  'mengkonsumsi': 'mengonsumsi',
  'akte': 'akta',
  'atmosfir': 'atmosfer',
  'azas': 'asas',
  'jenasah': 'jenazah',
  'detil': 'detail',
  'hakekat': 'hakikat',
  'komplit': 'komplet',
  'nampak': 'tampak',
  'teoritis': 'teoretis',
  'seksama': 'saksama',
  'pondasi': 'fondasi',
  'rejeki': 'rezeki',
  'frase': 'frasa',
  'hirarki': 'hierarki',
  'ekstrim': 'ekstrem',
  'prosentase': 'persentase',
  'survey': 'survei',
  'eksport': 'ekspor',
  'tanda-tangan': 'tanda tangan',
  'tandatangan': 'tanda tangan',
  'utk': 'untuk',
  'yg': 'yang',
  'dgn': 'dengan',
  'tdk': 'tidak',
}

function misspellings(value: string) {
  const found: CopyFinding[] = []
  for (const [wrong, right] of Object.entries(MISSPELLINGS)) {
    const pattern = wrong.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
    if (word(pattern).test(value)) found.push(finding(`"${wrong}" → "${right}"`, { wrong, right }))
  }
  return found
}

/**
 * Kata depan di/ke stay apart from the word after them (EYD "Kata
 * Depan"). Only place and direction words are listed, so passive verbs
 * such as "dimasukkan" or "disimpan" never match. "keluar" (to exit)
 * and "kemari" are one word in KBBI.
 */
const PLACE_WORDS = [
  'mana',
  'sini',
  'sana',
  'situ',
  'atas',
  'bawah',
  'dalam',
  'depan',
  'belakang',
  'samping',
  'sebelah',
  'antara',
  'tengah',
  'sekitar',
  'rumah',
  'sekolah',
  'kelas',
  'kantor',
  'bagian',
  'halaman',
  'menu',
  'akun',
]
// "kebagian" (to get a share) is a word of its own.
const JOINED_PREPOSITION = word(
  `di(?:${PLACE_WORDS.join('|')}|luar)|ke(?:${PLACE_WORDS.filter((w) => w !== 'bagian').join('|')})`
)

/** Passive di- written apart from a common verb ("di simpan"). */
const SPLIT_PASSIVE = word(
  'di\\s+(?:simpan|kirim|hapus|ubah|pakai|tambah(?:kan)?|undang|terima|tolak|batalkan|unduh|perbarui|periksa|pilih|ganti|tampilkan|gunakan|buat|setujui|nonaktifkan|aktifkan)'
)

function prepositions(value: string) {
  const found: CopyFinding[] = []
  const joined = value.match(new RegExp(JOINED_PREPOSITION.source, 'giu'))
  for (const match of joined ?? [])
    found.push(finding(`"${match}" → "${match.replace(/^(di|ke)/i, '$1 ')}"`))
  const split = value.match(new RegExp(SPLIT_PASSIVE.source, 'giu'))
  for (const match of split ?? []) found.push(finding(`"${match}" → "${match.replace(/\s+/, '')}"`))
  return found
}

/**
 * Money: "Rp" with no space and no period, straight before the amount
 * (EYD "Singkatan", D-469). "{amount}" placeholders count as amounts.
 */
const MONEY = new RegExp(`${B}(?:Rp(?:\\.\\s*|\\s+)|RP\\.?\\s*|rp\\.?\\s*)(?=[\\d{])`, 'u')

function money(value: string) {
  return MONEY.test(value) ? [finding('write money as "Rp1.234.567" (no space, no period)')] : []
}

/** Times: "14.30" with a dot (house choice of D-469); "WIB" in capitals. */
function times(value: string) {
  const found: CopyFinding[] = []
  if (/(?<![\p{L}\p{N}])\d{1,2}:\d{2}(?![\p{L}\p{N}]|[.,]\d)/u.test(value))
    found.push(finding('write times as "14.30"'))
  if (/(?<!\p{L})(?!WIB)[wW][iI][bB](?!\p{L})/u.test(value))
    found.push(finding('write "WIB" in capitals'))
  return found
}

/** Reduplication is written in full with a hyphen, never with "2". */
const REDUPLICATION = new RegExp(`${B}\\p{L}\\p{Ll}+2${E}`, 'u')

function reduplication(value: string) {
  const match = value.match(REDUPLICATION)
  return match ? [finding(`"${match[0]}": write the word twice with a hyphen`)] : []
}

/** "Anda" always starts with a capital (EYD "Huruf Kapital", note a). */
function pronouns(value: string) {
  return new RegExp(`${B}anda${E}`, 'u').test(value) ? [finding('"anda" → "Anda"')] : []
}

/**
 * pun: apart after other words ("apa pun"), joined in the conjunctions
 * EYD lists ("walaupun"). "sekali pun" and "sekalipun" are both right.
 */
const PUN_CONJUNCTIONS = [
  'ada',
  'andai',
  'atau',
  'bagaimana',
  'biar',
  'jika',
  'kalau',
  'kendati',
  'mau',
  'meski',
  'sekali',
  'sementang',
  'sungguh',
  'walau',
]
/** Words that simply end in "pun". */
const PUN_ROOTS = ['ampun', 'rumpun', 'himpun', 'menghimpun', 'dihimpun', 'berhimpun', 'terhimpun']

function pun(value: string) {
  const found: CopyFinding[] = []
  for (const match of value.matchAll(new RegExp(`${B}(\\p{L}+)pun${E}`, 'giu'))) {
    const whole = match[0].toLowerCase()
    const head = match[1].toLowerCase()
    if (!PUN_CONJUNCTIONS.includes(head) && !PUN_ROOTS.includes(whole)) {
      found.push(finding(`"${match[0]}" → "${match[1]} pun"`))
    }
  }
  const split = PUN_CONJUNCTIONS.filter((head) => head !== 'sekali').join('|')
  for (const match of value.matchAll(new RegExp(`${B}(${split})\\s+pun${E}`, 'giu'))) {
    found.push(finding(`"${match[0]}" → "${match[1]}pun"`))
  }
  return found
}

/**
 * Short labels and titles end without a period (EYD "Tanda Titik":
 * no period after titles and headings). Keys are snake_case English:
 * a label is a key whose last part names one, or any key inside a
 * group of labels such as `actions`, `fields` or `nav`.
 */
const LABEL_KEY = /(^|_)(title|label|heading|button|action|submit|caption|legend|placeholder)$/
const LABEL_GROUPS = new Set([
  'actions',
  'fields',
  'labels',
  'titles',
  'nav',
  'kinds',
  'levels',
  'modes',
  'outcomes',
  'roles',
  'scenarios',
  'semesters',
  'sources',
  'statuses',
  'status',
  'step_status',
  'steps',
  'summary',
  'views',
  'month_nav',
  'exam_types',
  'invitation_states',
  'paper_sizes',
])
/** A final abbreviation keeps its period (EYD "Singkatan"). */
const ABBREVIATIONS = new Set([
  'No.',
  'dll.',
  'dsb.',
  'dst.',
  'dkk.',
  'hlm.',
  'Yth.',
  'ybs.',
  'ttd.',
  'a.n.',
  's.d.',
  'Jl.',
  'Prof.',
  'Dr.',
  'dr.',
  'S.Pd.',
  'M.Pd.',
])

/** Keys that hold a sentence even inside a group of labels. */
const SENTENCE_KEY = /(^|_)(hint|intro|body|description|note|help|alt)$/

/**
 * Groups whose every value is a sentence, even in a file of labels:
 * the one-line descriptions under each service in "Semua layanan"
 * (`nav.console.descriptions.<item>`, D-569).
 */
const SENTENCE_GROUPS = new Set(['descriptions'])

/** Files whose every value is a label: the menus (nav.json). */
const LABEL_FILES = new Set(['nav'])

export function isLabelKey(key: string) {
  const parts = key.split('.')
  const last = parts.at(-1) ?? ''
  if (SENTENCE_KEY.test(last)) return false
  if (parts.slice(1, -1).some((part) => SENTENCE_GROUPS.has(part))) return false
  return (
    LABEL_FILES.has(parts[0]) ||
    LABEL_KEY.test(last) ||
    parts.slice(1, -1).some((part) => LABEL_GROUPS.has(part))
  )
}

function labelPeriod(value: string, key: string) {
  if (!isLabelKey(key) || !value.endsWith('.')) return []
  const lastWord = value.split(/\s+/).at(-1) ?? ''
  return ABBREVIATIONS.has(lastWord) ? [] : [finding('label or title ends with a period')]
}

/**
 * No space before . , ; : ? ! and a space after , ; : before a word
 * (EYD punctuation pages). Decimal commas ("1,5") and URLs stay out.
 */
function spacing(value: string) {
  const found: CopyFinding[] = []
  const before = value.match(/\s[.,;:?!]/u)
  if (before) found.push(finding(`space before "${before[0].trim()}"`))
  const after = value.match(/[,;](?=[\p{L}{])|:(?=[\p{L}{])/u)
  if (after) found.push(finding(`no space after "${after[0]}"`))
  return found
}

/**
 * Document abbreviations take their period (EYD "Singkatan" 4a/4b):
 * dll., dsb., dst., dkk., hlm., yth., s.d., a.n.
 */
function abbreviations(value: string) {
  const found: CopyFinding[] = []
  const bare = value.match(/(?<!\p{L})(dll|dsb|dst|dkk|hlm|yth)(?![\p{L}.])/iu)
  if (bare) found.push(finding(`"${bare[0]}" → "${bare[0]}."`))
  if (/(?<!\p{L})(s\/d|sd\.)(?!\p{L})/iu.test(value))
    found.push(finding('write "s.d." or "sampai"'))
  return found
}

/**
 * Names that keep their capitals inside a label (D-472): SIGRAK feature
 * names, products, subject names, the level name "Nasional" (D-582)
 * and the polite "Anda". Everything else
 * in a menu label, page title or button is capitalised on the first word
 * only ("Hari ini", "Pengaturan sekolah", "Simpan perubahan").
 */
const LABEL_PROPER_NAMES = [
  'Bank Soal',
  'Dokumen Saya',
  'Kunci AI',
  'Simulasi TKA',
  'Paket Soal TKA',
  'Quiz Battle',
  'Game kelas',
  'Berkas Administrasi',
  'Tim SIGRAK',
  'Tim Validasi',
  'Coba AI',
  'Turnstile',
  'Cerita Sekolah',
  'Kabar',
  'Bank Masalah',
  'Bank Praktik Baik',
  'Forum Masalah→Solusi',
  'Seni dan Budaya',
  'Seni Musik',
  'Seni Rupa',
  'Seni Tari',
  'Seni Teater',
  'Pendidikan Pancasila',
  'Pendidikan Agama Kristen',
  'Pendidikan Agama Katolik',
  'Pendidikan Agama Hindu',
  'Pendidikan Agama Buddha',
  'Pendidikan Agama Khonghucu',
  'Anda',
  'Word',
  'Excel',
  'Google',
  'Gemini',
  'WhatsApp',
  // The name of the top configuration level (D-582), as in "Istilah Nasional".
  'Nasional',
  // Staff role names, as in "Menunggu Pemilik" (staff.roles.*).
  'Pemilik',
  'Admin',
]

/**
 * Each name as a whole word only (no letter or digit right before or
 * after), so "Admin" never hides the capital of "Administrasi".
 */
const PROPER_NAME_PATTERNS = LABEL_PROPER_NAMES.map(
  (name) =>
    [
      name,
      new RegExp(
        `(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`,
        'gu'
      ),
    ] as const
)

/**
 * D-472: a label with a capitalised word after the first, outside the
 * names above. A word right before a placeholder names a place or a
 * person ("Kesepakatan Kabupaten {name}") and keeps its capital; ALL
 * CAPS abbreviations (NPSN, PDF) and labels that hold whole sentences
 * are left out.
 */
export function labelCapitals(value: string, key: string) {
  if (!isLabelKey(key) || /[.?!]\s/.test(value)) return []
  let text = value
  for (const [name, pattern] of PROPER_NAME_PATTERNS)
    text = text.replace(pattern, name.toLowerCase())
  const words = text.split(/\s+/)
  const found = words
    .slice(1)
    .filter((part, index) => /^[("“]?\p{Lu}\p{Ll}/u.test(part) && words[index + 2] !== '{}')
  return found.map((part) => finding(`"${part}" → small letter (D-472)`))
}

/** The EYD V checks; run on the cleaned value (`cleanPlaceholders`). */
export const EYD_CHECKS: CopyCheck[] = [
  { rule: 'spelling', run: misspellings },
  { rule: 'prepositions', run: prepositions },
  { rule: 'money', run: money },
  { rule: 'times', run: times },
  { rule: 'reduplication', run: reduplication },
  { rule: 'pronoun', run: pronouns },
  { rule: 'pun', run: pun },
  { rule: 'label_period', run: labelPeriod },
  { rule: 'label_capitals', run: labelCapitals },
  { rule: 'spacing', run: spacing },
  { rule: 'abbreviations', run: abbreviations },
]

/** Runs a group of checks on the cleaned value. */
export function problemsOf(checks: CopyCheck[], value: string, key: string): CopyProblem[] {
  const clean = cleanPlaceholders(value)
  return checks.flatMap((check) =>
    check.run(clean, key).map((item) => ({
      ...item,
      rule: check.rule,
      messageKey: messageKeyOf(check.rule),
    }))
  )
}

/* ------------------------------------------------------------------ */
/* Placeholders and the whole check                                     */
/* ------------------------------------------------------------------ */

/** The `{placeholder}` names of a text, sorted and once each. */
export function placeholdersOf(value: string): string[] {
  return [...new Set([...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))].sort()
}

/** The longest override text the save path takes. */
export const MAX_TEXT_LENGTH = 2000

/**
 * Every rule a text must pass to stand in for `key` (D-581): plain copy,
 * banned words and old terms, the product name, EYD V and, when the
 * default text is given, exactly the default's `{placeholders}`. A text
 * over `maxLength` is refused on length alone, before the other rules
 * run on it.
 */
export function checkCopy(
  value: string,
  key: string,
  options: { defaultText?: string; maxLength?: number } = {}
): CopyProblem[] {
  if (options.maxLength !== undefined && value.length > options.maxLength) {
    return [
      {
        rule: 'too_long',
        messageKey: messageKeyOf('too_long'),
        detail: `longer than ${options.maxLength} characters`,
        params: { max: String(options.maxLength) },
      },
    ]
  }
  const problems: CopyProblem[] = [
    ...plainProblems(value),
    ...problemsOf(WORD_CHECKS, value, key),
    ...problemsOf(EYD_CHECKS, value, key),
  ]
  if (options.defaultText !== undefined) {
    const expected = placeholdersOf(options.defaultText)
    const given = placeholdersOf(value)
    if (expected.join(',') !== given.join(',')) {
      const list = expected.map((name) => `{${name}}`).join(', ')
      problems.push({
        rule: 'placeholders',
        messageKey: list
          ? messageKeyOf('placeholders')
          : `${COPY_MESSAGE_PREFIX}.placeholders_none`,
        detail: `placeholders must be exactly ${list || '(none)'}`,
        ...(list ? { params: { expected: list } } : {}),
      })
    }
  }
  return problems
}
