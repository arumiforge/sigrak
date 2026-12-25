/*
|--------------------------------------------------------------------------
| Routes: sign-in and accounts on app. (R1-05)
|--------------------------------------------------------------------------
|
| Only sign-in, sign-up, password reset, invitation acceptance and the
| sign-up confirmation link work without a session (product concept,
| Access model; D-459, D-469). Everything
| else needs the "web" guard and runs in the school context of the
| active membership (R1-01); a teacher who signed up alone has no school
| yet and still reaches Akun and Ganti peran.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { letterheadUploadThrottle, loginIpThrottle, textChecksThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'
import { TOKEN_PATTERN } from '#accounts/tokens'
import {
  accountChangesThrottle,
  confirmEmailThrottle,
  firstPasswordThrottle,
  invitationThrottle,
  invitationUsernameIpThrottle,
  invitationUsernameThrottle,
  resendConfirmationThrottle,
  resetLinkThrottle,
  resetPasswordThrottle,
  signUpThrottle,
  usernameCheckThrottle,
} from '#accounts/throttles'

const SessionController = () => import('#controllers/school/session_controller')
const PasswordResetController = () => import('#controllers/school/password_reset_controller')
const SignUpController = () => import('#controllers/school/sign_up_controller')
const InvitationController = () => import('#controllers/school/invitation_controller')
const EmailConfirmationController = () =>
  import('#controllers/school/email_confirmation_controller')
const AccountController = () => import('#controllers/school/account_controller')
const FirstPasswordController = () => import('#controllers/school/first_password_controller')
const RoleSwitchController = () => import('#controllers/school/role_switch_controller')
const TeachersController = () => import('#controllers/school/teachers_controller')
const SchoolApprovalsController = () => import('#controllers/school/approvals_controller')
const TeacherRolesController = () => import('#controllers/school/teacher_roles_controller')
const SchoolRolesController = () => import('#controllers/school/school_roles_controller')
/** The URL names of the added school roles (D-149, D-690). */
const addedRoleSlug = /^(guru-piket|wakil-kepala|guru-bk)$/
const SchoolSettingsController = () => import('#controllers/school/school_settings_controller')
const SchoolPrintController = () => import('#controllers/school/school_print_controller')
const DisplaySettingsController = () => import('#accounts/controllers/display_settings_controller')

const token = { match: TOKEN_PATTERN }
const uuid = router.matchers.uuid()

router
  .group(() => {
    /*
    | Guests only.
    */
    router
      .group(() => {
        router.get('/masuk', [SessionController, 'create']).as('login')
        router.post('/masuk', [SessionController, 'store']).as('login.store').use(loginIpThrottle)

        router.get('/lupa-kata-sandi', [PasswordResetController, 'create']).as('password.forgot')
        router
          .post('/lupa-kata-sandi', [PasswordResetController, 'store'])
          .as('password.email')
          .use(resetLinkThrottle)
        router
          .get('/kata-sandi-baru/:token', [PasswordResetController, 'edit'])
          .as('password.reset')
          .where('token', token)
        router
          .post('/kata-sandi-baru/:token', [PasswordResetController, 'update'])
          .as('password.update')
          .where('token', token)
          .use(resetPasswordThrottle)

        // While early access is on, /daftar is the beta application (RS-32, D-498).
        router
          .get('/daftar', [SignUpController, 'create'])
          .as('sign_up')
          .use(middleware.translations(['early_access']))
        router
          .post('/daftar', [SignUpController, 'store'])
          .as('sign_up.store')
          .use([signUpThrottle, middleware.translations(['early_access'])])
      })
      .use(middleware.guest({ guard: 'web' }))

    /*
    | With or without a session: a signed-in teacher who signed up alone
    | accepts with the open session; a confirmation link may be opened
    | on another device.
    */
    router
      .group(() => {
        router
          .get('/undangan/:token', [InvitationController, 'show'])
          .as('invitations.show')
          .where('token', token)
        router
          .post('/undangan/:token', [InvitationController, 'store'])
          .as('invitations.accept')
          .where('token', token)
          .use(invitationThrottle)
        // Username suggestion and availability on a WhatsApp link (D-688): own budgets per link and per IP.
        router
          .get('/undangan/:token/nama-pengguna', [InvitationController, 'usernames'])
          .as('invitations.usernames')
          .where('token', token)
          .use([invitationUsernameIpThrottle, invitationUsernameThrottle])

        router
          .get('/konfirmasi-email/:token', [EmailConfirmationController, 'show'])
          .as('email_confirmation.show')
          .where('token', token)
        router
          .post('/konfirmasi-email/:token', [EmailConfirmationController, 'store'])
          .as('email_confirmation.confirm')
          .where('token', token)
          .use(confirmEmailThrottle)
      })
      .use(middleware.translations(['accounts']))

    /*
    | Signed in; a school is optional.
    */
    router
      .group(() => {
        router.post('/keluar', [SessionController, 'destroy']).as('logout')
        // The initial password's change (D-611); the auth middleware sends every other page here first.
        router
          .get('/akun/kata-sandi-awal', [FirstPasswordController, 'show'])
          .as('account.first_password.show')
        router
          .post('/akun/kata-sandi-awal', [FirstPasswordController, 'update'])
          .as('account.first_password.update')
          .use(firstPasswordThrottle)
        router.get('/akun', [AccountController, 'show']).as('account.show')
        router.post('/akun', [AccountController, 'updateProfile']).as('account.update')
        router
          .post('/akun/kata-sandi', [AccountController, 'updatePassword'])
          .as('account.password')
        router.post('/akun/tampilan', [DisplaySettingsController, 'update']).as('account.display')
        router
          .post('/akun/tampilan/sidebar', [DisplaySettingsController, 'sidebar'])
          .as('account.display.sidebar')
        router
          .post('/akun/konfirmasi-email', [EmailConfirmationController, 'resend'])
          .as('account.confirmation')
          .use(resendConfirmationThrottle)
        router.get('/ganti-peran', [RoleSwitchController, 'show']).as('role_switch.show')
        router.post('/ganti-peran', [RoleSwitchController, 'store']).as('role_switch.store')
      })
      .use([
        middleware.auth({ guard: 'web' }),
        middleware.school({ optional: true }),
        middleware.translations(['accounts']),
      ])

    /*
    | Operator only: Guru (D-182, D-688): make a teacher account in the ways the school allows
    | (email invitation, WhatsApp link, username with an initial password), send again, cancel,
    | reset a password. Making, sending again and resets share a per-account limit.
    */
    router
      .group(() => {
        router.get('/guru', [TeachersController, 'index']).as('index')
        router
          .post('/guru/undangan', [TeachersController, 'invite'])
          .as('invite')
          .use(accountChangesThrottle)
        router
          .post('/guru/undangan-whatsapp', [TeachersController, 'inviteWhatsApp'])
          .as('invite_whatsapp')
          .use(accountChangesThrottle)
        router
          .post('/guru/akun', [TeachersController, 'createAccount'])
          .as('create_account')
          .use(accountChangesThrottle)
        router
          .get('/guru/nama-pengguna', [TeachersController, 'usernames'])
          .as('usernames')
          .use(usernameCheckThrottle)
        router
          .post('/guru/:membership/atur-ulang-kata-sandi', [TeachersController, 'resetPassword'])
          .as('reset_password')
          .where('membership', uuid)
          .use(accountChangesThrottle)
        router
          .post('/guru/undangan/:invitation/kirim-ulang', [TeachersController, 'resend'])
          .as('resend')
          .where('invitation', uuid)
          .use(accountChangesThrottle)
        router
          .post('/guru/undangan/:invitation/batal', [TeachersController, 'cancel'])
          .as('cancel')
          .where('invitation', uuid)
        // Guru piket, Wakil kepala, Guru BK (D-691): never on the operator's own account.
        router
          .post('/guru/:membership/peran', [TeacherRolesController, 'give'])
          .as('give_role')
          .where('membership', uuid)
          .use(accountChangesThrottle)
        router
          .post('/guru/:membership/peran/:peran/cabut', [TeacherRolesController, 'remove'])
          .as('remove_role')
          .where('membership', uuid)
          .where('peran', addedRoleSlug)
          .use(accountChangesThrottle)
      })
      .as('teachers')
      .use([
        middleware.auth({ guard: 'web' }),
        middleware.school(),
        middleware.translations(['accounts', 'school_roles']),
      ])

    /*
    | Operator and principal: Peran sekolah, the school power matrix (D-690). A change is drafted
    | here and confirmed on /pengaturan-sekolah/ringkasan.
    */
    router
      .group(() => {
        router.get('/peran-sekolah', [SchoolRolesController, 'index']).as('index')
        router
          .post('/peran-sekolah/ubah', [SchoolRolesController, 'draft'])
          .as('draft')
          .use(textChecksThrottle)
      })
      .as('school_roles')
      .use([
        middleware.auth({ guard: 'web' }),
        middleware.school(),
        middleware.translations([
          'accounts',
          'configuration',
          'school_roles',
          'settings_editor',
          'templates',
        ]),
      ])

    /*
    | Principal: Persetujuan of operators' important setting changes (RS-73 part b).
    */
    router
      .group(() => {
        router.get('/persetujuan', [SchoolApprovalsController, 'index']).as('index')
        router.get('/log-pengaturan', [SchoolApprovalsController, 'log']).as('log')
        router
          .post('/persetujuan/:request/setujui', [SchoolApprovalsController, 'approve'])
          .as('approve')
          .where('request', router.matchers.number())
          // An approval may compile a document's sample page (D-586): the per-account check budget.
          .use(textChecksThrottle)
        router
          .post('/persetujuan/:request/tolak', [SchoolApprovalsController, 'reject'])
          .as('reject')
          .where('request', router.matchers.number())
          .use(textChecksThrottle)
        // Perubahan peran (D-691): "Tandai sudah dibaca".
        router
          .post('/persetujuan/perubahan-peran/tandai-dibaca', [
            SchoolApprovalsController,
            'markRoleChangesSeen',
          ])
          .as('role_changes_seen')
      })
      .as('school_approvals')
      .use([
        middleware.auth({ guard: 'web' }),
        middleware.school(),
        middleware.translations([
          'accounts',
          'configuration',
          'school_roles',
          'settings',
          'settings_editor',
          'staff',
          'templates',
          'texts',
        ]),
      ])

    /*
    | Operator and principal: Pengaturan sekolah, propose, withdraw, cancel a schedule (RS-73 part e).
    */
    router
      .group(() => {
        router.get('/pengaturan-sekolah', [SchoolSettingsController, 'index']).as('index')
        router.post('/pengaturan-sekolah/ubah', [SchoolSettingsController, 'draft']).as('draft')
        router
          .get('/pengaturan-sekolah/ringkasan', [SchoolSettingsController, 'summary'])
          .as('summary')
        router
          .post('/pengaturan-sekolah/ringkasan', [SchoolSettingsController, 'confirm'])
          .as('confirm')
          // A confirm may compile the sample page (D-586): within the checks' budget.
          .use(textChecksThrottle)
        router
          .post('/pengaturan-sekolah/ringkasan/batal', [SchoolSettingsController, 'cancel'])
          .as('cancel')
        router
          .post('/pengaturan-sekolah/usulan/:request/tarik', [SchoolSettingsController, 'withdraw'])
          .as('withdraw')
          .where('request', router.matchers.number())
        router
          .post('/pengaturan-sekolah/istilah/periksa', [SchoolSettingsController, 'checkTerm'])
          .as('check_term')
          .use(textChecksThrottle)
        router
          .post('/pengaturan-sekolah/istilah/pratinjau', [SchoolSettingsController, 'previewTerm'])
          .as('preview_term')
          .use(textChecksThrottle)
        router
          .post('/pengaturan-sekolah/istilah/pratinjau/akhiri', [
            SchoolSettingsController,
            'endTermPreview',
          ])
          .as('end_term_preview')
        /*
        | Kop dan tanda tangan (RS-76 part b, D-586): the sample page preview compiles with Typst
        | and takes the per-account check budget; an upload is stored, 10 an hour per account.
        */
        router
          .get('/pengaturan-sekolah/kop-dan-tanda-tangan', [SchoolPrintController, 'index'])
          .as('print')
        router
          .post('/pengaturan-sekolah/kop-dan-tanda-tangan/pratinjau', [
            SchoolPrintController,
            'preview',
          ])
          .as('print_preview')
          .use(textChecksThrottle)
        router
          .post('/pengaturan-sekolah/kop', [SchoolPrintController, 'letterhead'])
          .as('letterhead')
          .use(letterheadUploadThrottle)
        router
          .post('/pengaturan-sekolah/penanda-tangan', [SchoolPrintController, 'signers'])
          .as('signers')
          .use(textChecksThrottle)
        router
          .get('/pengaturan-sekolah/kop/:sha256/gambar', [SchoolPrintController, 'image'])
          .as('letterhead_image')
          .where('sha256', /^[0-9a-f]{64}$/)
      })
      .as('school_settings')
      .use([
        middleware.auth({ guard: 'web' }),
        middleware.school(),
        middleware.translations([
          'accounts',
          'configuration',
          // Peran sekolah cells on the Ringkasan (D-690).
          'school_roles',
          'settings',
          'settings_editor',
          'staff',
          'templates',
          'texts',
        ]),
      ])
  })
  .domain(hosts.app)
  .as('app')
  .use(middleware.translations(['auth']))
