/*
|--------------------------------------------------------------------------
| Routes: minimal staff console on admin. (R1-05)
|--------------------------------------------------------------------------
|
| Schools, members, invitations, trials and the default trial length
| (D-182, D-459); the early-access settings and "Tambah hari akses
| awal" (RS-32, D-498). Each action checks the staff ability and scope
| (app/staff/access.ts); school-owned rows are read in a staff
| transaction.
| The sign-in routes stay in start/routes.ts.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts } from '#config/hosts'
import { featureCountThrottle, textChecksThrottle } from '#start/limiter'
import { accountChangesThrottle, usernameCheckThrottle } from '#accounts/throttles'

const SchoolsController = () => import('#controllers/staff/schools_controller')
const UsersController = () => import('#controllers/staff/users_controller')
const SettingsController = () => import('#controllers/staff/settings_controller')
const IpAllowlistController = () => import('#staff/controllers/ip_allowlist_controller')
const SettingChangesController = () => import('#controllers/staff/setting_changes_controller')
const SettingPackagesController = () => import('#controllers/staff/setting_packages_controller')
const FeaturesController = () => import('#controllers/staff/features_controller')
const TextsController = () => import('#controllers/staff/texts_controller')
const TemplatesController = () => import('#controllers/staff/templates_controller')

const id = router.matchers.number()
const uuid = router.matchers.uuid()
/** A feature's URL name: `help-requests` for `features.help_requests` (D-577). */
const featureName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

router
  .group(() => {
    router.get('/sekolah', [SchoolsController, 'index']).as('schools.index')
    router
      .get('/sekolah/:school', [SchoolsController, 'show'])
      .as('schools.show')
      .where('school', id)
    router
      .post('/sekolah/:school/undangan', [SchoolsController, 'invite'])
      .as('schools.invite')
      .where('school', id)
      .use(accountChangesThrottle)
    // Accounts in the ways the school allows (D-688), per-account limited.
    router
      .post('/sekolah/:school/undangan-whatsapp', [SchoolsController, 'inviteWhatsApp'])
      .as('schools.invite_whatsapp')
      .where('school', id)
      .use(accountChangesThrottle)
    router
      .post('/sekolah/:school/akun', [SchoolsController, 'createAccount'])
      .as('schools.create_account')
      .where('school', id)
      .use(accountChangesThrottle)
    router
      .get('/sekolah/:school/nama-pengguna', [SchoolsController, 'usernames'])
      .as('schools.usernames')
      .where('school', id)
      .use(usernameCheckThrottle)
    router
      .post('/sekolah/:school/undangan/:invitation/kirim-ulang', [SchoolsController, 'resend'])
      .as('schools.resend')
      .where('school', id)
      .where('invitation', uuid)
      .use(accountChangesThrottle)
    router
      .post('/sekolah/:school/undangan/:invitation/batal', [SchoolsController, 'cancel'])
      .as('schools.cancel')
      .where('school', id)
      .where('invitation', uuid)
    // Added school roles for an active teacher (D-691), per-account limited.
    router
      .post('/sekolah/:school/anggota/:membership/peran', [SchoolsController, 'giveRole'])
      .as('schools.give_role')
      .where('school', id)
      .where('membership', uuid)
      .use(accountChangesThrottle)
    router
      .post('/sekolah/:school/anggota/:membership/peran/:peran/cabut', [
        SchoolsController,
        'removeRole',
      ])
      .as('schools.remove_role')
      .where('school', id)
      .where('membership', uuid)
      .where('peran', /^(guru-piket|wakil-kepala|guru-bk)$/)
      .use(accountChangesThrottle)
    router
      .post('/sekolah/:school/uji-coba', [SchoolsController, 'updateTrial'])
      .as('schools.trial')
      .where('school', id)
    router
      .post('/sekolah/:school/akses-awal', [SchoolsController, 'extendBeta'])
      .as('schools.beta')
      .where('school', id)

    router.get('/pengguna', [UsersController, 'index']).as('users.index')
    router
      .post('/pengguna/:user/uji-coba', [UsersController, 'updateTrial'])
      .as('users.trial')
      .where('user', id)
    router
      .post('/pengguna/:user/akses-awal', [UsersController, 'extendBeta'])
      .as('users.beta')
      .where('user', id)
    router
      .post('/pengguna/:user/atur-ulang-kata-sandi', [UsersController, 'resetPassword'])
      .as('users.reset_password')
      .where('user', id)
      .use(accountChangesThrottle)

    router.get('/daftar-ip-sekolah', [IpAllowlistController, 'index']).as('ip_allowlist.index')
    router.post('/daftar-ip-sekolah', [IpAllowlistController, 'store']).as('ip_allowlist.store')
    router
      .post('/daftar-ip-sekolah/:entry/hapus', [IpAllowlistController, 'remove'])
      .as('ip_allowlist.remove')
      .where('entry', id)

    router.get('/pengaturan', [SettingsController, 'show']).as('settings.show')
    router.post('/pengaturan', [SettingsController, 'update']).as('settings.update')

    // Change flow (RS-73 part b): Ringkasan perubahan and Persetujuan.
    router
      .get('/pengaturan/ringkasan', [SettingChangesController, 'summary'])
      .as('setting_changes.summary')
    router
      .post('/pengaturan/ringkasan', [SettingChangesController, 'confirm'])
      .as('setting_changes.confirm')
      // A confirm may compile the sample page (D-586): within the checks' budget.
      .use(textChecksThrottle)
    router
      .post('/pengaturan/ringkasan/batal', [SettingChangesController, 'cancel'])
      .as('setting_changes.cancel')
    // History and restore (RS-73 part d).
    router
      .get('/pengaturan/riwayat', [SettingChangesController, 'history'])
      .as('setting_changes.history')
    router
      .post('/pengaturan/riwayat/:version/pulihkan', [SettingChangesController, 'restoreVersion'])
      .as('setting_changes.restore_version')
      .where('version', id)
    router
      .post('/pengaturan/riwayat/perubahan/:request/pulihkan', [
        SettingChangesController,
        'restoreRequest',
      ])
      .as('setting_changes.restore_request')
      .where('request', id)
    // Paket pengaturan (RS-73 part f, D-575): export on staging, import on production.
    router
      .get('/pengaturan/paket', [SettingPackagesController, 'index'])
      .as('setting_packages.index')
    router
      .post('/pengaturan/paket/ekspor', [SettingPackagesController, 'export'])
      .as('setting_packages.export')
    router
      .post('/pengaturan/paket/impor', [SettingPackagesController, 'import'])
      .as('setting_packages.import')
    router.get('/persetujuan', [SettingChangesController, 'approvals']).as('approvals.index')
    router
      .post('/persetujuan/setujui', [SettingChangesController, 'approve'])
      .as('approvals.approve')
    router.post('/persetujuan/tolak', [SettingChangesController, 'reject']).as('approvals.reject')
    // The phone detail page of one usulan (RS-77 part d, D-592).
    router
      .get('/persetujuan/:request', [SettingChangesController, 'approval'])
      .as('approvals.show')
      .where('request', id)
    router
      .post('/persetujuan/:request/tarik', [SettingChangesController, 'withdraw'])
      .as('approvals.withdraw')
      .where('request', id)
  })
  .domain(hosts.admin)
  .as('admin')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations([
      'auth',
      'areas',
      'accounts',
      'console',
      'early_access',
      'configuration',
      // Switch items on Ringkasan and Persetujuan are labelled `features.<name>.label` (RS-74).
      'features',
      'settings',
      'setting_packages',
      // Role-power items on Ringkasan, Riwayat and Persetujuan name the role as `staff.roles.<role>` (D-578).
      'staff',
      // Schools' own role powers name the role, power and scope (`school_roles.*`), D-690.
      'school_roles',
      // Staff scope items name their regions with the kind word (Kabupaten, Kecamatan…), D-580.
      'regions',
      // Text items on Ringkasan, Riwayat, Paket and Persetujuan use `texts.item.*` (D-583).
      'texts',
      // Template items show their body changes with `templates.*` (D-585).
      'templates',
      // The added school roles on a school's member list (D-691).
      'school_roles',
      // Resource pages and the log component (RS-77 part c).
      'console_resource',
      'activity',
      // The settings editor on /pengaturan (RS-83, D-589).
      'settings_editor',
      // The Persetujuan inbox and its detail page (RS-77 part d, D-592).
      'console_approvals',
    ]),
  ])

// Teks dan istilah (RS-75 part b, D-583): `settings.view` or `texts.manage` to read, `texts.manage` to change.
router
  .group(() => {
    router.get('/teks-istilah', [TextsController, 'index']).as('console.texts.index')
    router.post('/teks-istilah', [TextsController, 'store']).as('console.texts.store')
    router
      .post('/teks-istilah/periksa', [TextsController, 'check'])
      .as('console.texts.check')
      .use(textChecksThrottle)
    router
      .post('/teks-istilah/pratinjau', [TextsController, 'preview'])
      .as('console.texts.preview')
      .use(textChecksThrottle)
    router
      .post('/teks-istilah/pratinjau/akhiri', [TextsController, 'endPreview'])
      .as('console.texts.end_preview')
  })
  .domain(hosts.admin)
  .as('admin')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations(['auth', 'areas', 'console', 'configuration', 'texts', 'settings']),
  ])

// Templat (RS-76 part a, D-585): `settings.view` or `message_templates.manage` to read,
// `message_templates.manage` to change; the print frame's parts (part b, D-586) also read
// with `document_templates.manage` and change with it.
router
  .group(() => {
    router.get('/templat', [TemplatesController, 'index']).as('console.templates.index')
    router.post('/templat', [TemplatesController, 'store']).as('console.templates.store')
    router
      .post('/templat/periksa', [TemplatesController, 'check'])
      .as('console.templates.check')
      .use(textChecksThrottle)
    router
      .post('/templat/pratinjau', [TemplatesController, 'preview'])
      .as('console.templates.preview')
      .use(textChecksThrottle)
    router
      .get('/templat/:key', [TemplatesController, 'show'])
      .as('console.templates.show')
      .where('key', /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/)
  })
  .domain(hosts.admin)
  .as('admin')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations(['auth', 'areas', 'console', 'configuration', 'templates', 'settings']),
  ])

// Sakelar fitur (RS-74 part b, D-577): `features.view` to read, `features.manage` to change.
router
  .group(() => {
    router.get('/sakelar-fitur', [FeaturesController, 'index']).as('console.features.index')
    // The searches before `:name`, so they are never read as a feature name.
    router
      .get('/sakelar-fitur/cari-wilayah', [FeaturesController, 'searchRegions'])
      .as('console.features.search_regions')
    router
      .get('/sakelar-fitur/cari-sekolah', [FeaturesController, 'searchSchools'])
      .as('console.features.search_schools')
    router
      .get('/sakelar-fitur/:name', [FeaturesController, 'show'])
      .as('console.features.show')
      .where('name', featureName)
    router
      .post('/sakelar-fitur/:name', [FeaturesController, 'update'])
      .as('console.features.update')
      .where('name', featureName)
    router
      .post('/sakelar-fitur/:name/hitung', [FeaturesController, 'count'])
      .as('console.features.count')
      .where('name', featureName)
      // Per account (D-479): each call evaluates the switch over many schools.
      .use(featureCountThrottle)
    router
      .post('/sakelar-fitur/:name/darurat', [FeaturesController, 'emergency'])
      .as('console.features.emergency')
      .where('name', featureName)
    router.post('/situs-publik', [FeaturesController, 'updateSite']).as('console.site.update')
  })
  .domain(hosts.admin)
  .as('admin')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations([
      'auth',
      'areas',
      'console',
      'configuration',
      'features',
      'settings',
      // Labels of `site.shipped` (`marketing.features.names.*`) and `site.links` (`marketing.nav.*`).
      'marketing',
    ]),
  ])
