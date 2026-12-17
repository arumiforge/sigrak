import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import { SETTING_LABELS_DIR } from '#configuration/labels'
import {
  EYD_CHECKS,
  type CopyRule,
  isLabelKey,
  labelCapitals,
  problemsOf,
} from '#services/i18n/copy_checks'

/**
 * Mechanical EYD V checks over resources/lang/id (D-471). The rules live
 * in app/services/i18n/copy_checks.ts (the text-override save path runs
 * them too, D-581) and are summed up in docs/drafts/eyd-rules.md;
 * everything a pattern cannot judge stays a manual review item there.
 */

const LANG_DIR = app.makePath('resources/lang/id')

type Messages = Record<string, string>

function flatten(value: unknown, prefix: string, into: Messages) {
  if (typeof value === 'string') {
    into[prefix] = value
  } else if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) flatten(child, `${prefix}.${key}`, into)
  }
}

/** Every lang file, the setting labels (`setting_labels/*.json`) included. */
function loadLang() {
  const messages: Messages = {}
  for (const file of readdirSync(LANG_DIR).sort()) {
    if (file === SETTING_LABELS_DIR) {
      for (const labels of readdirSync(join(LANG_DIR, file)).sort()) {
        if (!labels.endsWith('.json')) continue
        const parsed: unknown = JSON.parse(readFileSync(join(LANG_DIR, file, labels), 'utf8'))
        flatten(parsed, `${file}.${labels.replace(/\.json$/, '')}`, messages)
      }
      continue
    }
    if (!file.endsWith('.json')) continue
    const parsed: unknown = JSON.parse(readFileSync(join(LANG_DIR, file), 'utf8'))
    flatten(parsed, file.replace(/\.json$/, ''), messages)
  }
  return messages
}

type Sample = {
  rule: CopyRule
  bad: string[]
  good: string[]
  /** Key used for the samples (only the label checks read it). */
  sampleKey?: string
}

const SAMPLES: Sample[] = [
  {
    rule: 'spelling',
    bad: [
      'Silahkan masuk.',
      'Jadwal praktek',
      'Analisa hasil',
      'Resiko tinggi',
      'Data orangtua murid',
      'Ijin tidak masuk',
      'Kegiatan ekstra kurikuler',
      'Nama walikelas',
      'Standarisasi nilai',
      'Sistim baru',
    ],
    good: [
      'Silakan masuk.',
      'Jadwal praktik dan analisis',
      'Risiko, kualitas, nasihat, apotek, sistem, izin',
      'Standardisasi, ekstrakurikuler, kokurikuler',
      'Wali kelas dan orang tua',
      'Perubahan wilayah',
    ],
  },
  {
    rule: 'prepositions',
    bad: [
      'Dimana file disimpan?',
      'Pergi kemana?',
      'Klik disini',
      'Ada disana',
      'Tinggal dirumah',
      'Lihat diatas',
      'Simpan diluar folder',
      'Data di simpan otomatis',
      'Undangan di kirim ulang',
    ],
    good: [
      'Di mana file disimpan?',
      'Data dimasukkan dan dikirim ke sana',
      'Ia keluar dari rumah, lalu kemari',
      'Ditambahkan di atas, di luar, di sini',
      'Kemarin dan dimanfaatkan',
    ],
  },
  {
    rule: 'money',
    bad: ['Rp 1.234.567', 'Rp. 5.000', 'Rp.5.000', 'Sisa Rp {amount}', 'RP5.000'],
    good: ['Rp1.234.567', 'Sumbangan Rp{amount}', 'Rp1.234.567,00', 'Total -Rp5.000'],
  },
  {
    rule: 'times',
    bad: ['Coba lagi pukul 14:30', 'Sampai {time} wib', 'Mulai 07.00 Wib'],
    good: ['Coba lagi pukul 14.30 WIB', 'Sampai {time} WIB', 'Skala 1:10.000'],
  },
  {
    rule: 'reduplication',
    bad: ['Data anak2', 'Hati2 di jalan', 'Kata2 sulit'],
    good: ['Data anak-anak', 'Kertas A4', 'Lulusan S1', 'Kelas 2'],
  },
  {
    rule: 'pronoun',
    bad: ['Dokumen anda tersimpan.', 'Kunci AI milik anda'],
    good: ['Dokumen Anda tersimpan.', 'Ayahanda dan ibunda'],
  },
  {
    rule: 'pun',
    bad: [
      'Apapun pilihannya',
      'Siapapun boleh',
      'Tidak ada satupun',
      'Walau pun lelah',
      'Murid mau pun guru',
    ],
    good: [
      'Apa pun pilihannya',
      'Walaupun lelah, meskipun sibuk, adapun, maupun, bagaimanapun',
      'Sekalipun teman, belum sekali pun datang',
      'Rumpun ilmu',
      'Sekolah mana pun',
    ],
  },
  {
    rule: 'label_period',
    sampleKey: 'sample.actions.save',
    bad: ['Simpan.', 'Unduh PDF.', 'Data diri.'],
    good: ['Simpan', 'No.', 'Keluar dari SIGRAK?', 'Memuat…', 'dll.'],
  },
  {
    rule: 'label_capitals',
    sampleKey: 'sample.actions.save',
    bad: ['Hari Ini', 'Pengaturan Sekolah', 'Simpan Perubahan', 'Kembali ke Tahun Ajaran'],
    good: [
      'Hari ini',
      'Buka Dokumen Saya',
      'Unduh PDF',
      'Kunci AI Anda',
      'Kesepakatan Kabupaten {name}',
      'Simpan perubahan',
    ],
  },
  {
    rule: 'spacing',
    bad: ['Keluar ?', 'Halo , {name}', 'Sesi :{title}', 'Selesai !', 'Halo,{name}'],
    good: ['Keluar?', 'Halo, {name}.', 'Sesi: {title}', 'Nilai 1,5', 'https://sekolah.sch.id'],
  },
  {
    rule: 'abbreviations',
    bad: ['Buku, pensil, dll', 'Kelas 1 s/d 6', 'Lihat hlm 3'],
    good: ['Buku, pensil, dll.', 'Kelas 1 s.d. 6', 'Lihat hlm. 3', 'Kelas 1 sampai 6'],
  },
]

test.group('EYD: lang/id values', () => {
  test('every value follows the mechanical EYD checks', ({ assert }) => {
    const problems: string[] = []
    for (const [key, value] of Object.entries(loadLang())) {
      for (const problem of problemsOf(EYD_CHECKS, value, key)) {
        problems.push(`${key}: ${problem.rule}: ${problem.detail}`)
      }
    }
    assert.deepEqual(problems, [])
  })

  test('every EYD rule has samples', ({ assert }) => {
    assert.sameMembers(
      SAMPLES.map((sample) => sample.rule),
      EYD_CHECKS.map((check) => check.rule)
    )
  })

  for (const sample of SAMPLES) {
    test(`the ${sample.rule} check catches bad samples and passes good ones`, ({ assert }) => {
      const key = sample.sampleKey ?? 'sample.text'
      const checks = EYD_CHECKS.filter((check) => check.rule === sample.rule)
      for (const text of sample.bad) {
        assert.isNotEmpty(problemsOf(checks, text, key), `should flag: ${text}`)
      }
      for (const text of sample.good) {
        assert.isEmpty(problemsOf(checks, text, key), `should pass: ${text}`)
      }
    })
  }

  test('the label check reads key names', ({ assert }) => {
    assert.isTrue(isLabelKey('auth.titles.login'))
    assert.isTrue(isLabelKey('accounts.invitation.title'))
    assert.isTrue(isLabelKey('accounts.teachers.invite_title'))
    assert.isTrue(isLabelKey('common.actions.save'))
    assert.isTrue(isLabelKey('regions.directory.fields.name'))
    assert.isTrue(isLabelKey('nav.school_settings'))
    assert.isTrue(isLabelKey('nav.console.calendar'))
    assert.isFalse(isLabelKey('accounts.invitation.intro'))
    assert.isFalse(isLabelKey('common.toasts.saved'))
    assert.isFalse(isLabelKey('errors.general'))
    assert.isFalse(isLabelKey('auth.fields.password_hint'))
    // The one-line service descriptions of "Semua layanan" are sentences (D-569).
    assert.isFalse(isLabelKey('nav.console.descriptions.schools'))
    assert.isNotEmpty(labelCapitals('Ganti Peran', 'common.actions.switch'))
    assert.isEmpty(labelCapitals('Ganti Peran', 'common.toasts.switched'))
  })

  test('label capitals: proper names count only as whole words', ({ assert }) => {
    // "Admin" is a role name; "Administrasi" is not, so its capital is still flagged.
    assert.isNotEmpty(labelCapitals('Kelola Administrasi', 'common.actions.manage'))
    assert.isEmpty(labelCapitals('Menunggu Pemilik', 'configuration.status.pending_owner'))
    assert.isEmpty(labelCapitals('Hanya Pemilik dan Admin', 'common.actions.owner_admin'))
    assert.isNotEmpty(labelCapitals('Menunggu Pemiliknya', 'configuration.status.pending_owner'))
    assert.isEmpty(labelCapitals('Hubungi Tim SIGRAK', 'common.actions.contact'))
  })
})
