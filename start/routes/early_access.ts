/*
|--------------------------------------------------------------------------
| Routes: early access (RS-32, D-498)
|--------------------------------------------------------------------------
|
| app.: while early access is on, /daftar (start/routes/auth.ts) is the
| beta application; its result page, the NPSN lookup and the special
| invitation links live here, for guests only.
| admin.: the waiting list, the invitation links and the community
| links (D-502, Pengaturan › Tautan komunitas). Each action checks
| its ability and region scope in the controller
| (app/early_access/access.ts). Settings and "Tambah hari akses awal"
| sit with the console routes (start/routes/console.ts).
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts } from '#config/hosts'
import { TOKEN_PATTERN } from '#accounts/tokens'
import { earlyAccessInvitationThrottle, npsnLookupThrottle } from '#accounts/throttles'

const ApplyController = () => import('#early_access/controllers/apply_controller')
const InvitationController = () => import('#early_access/controllers/invitation_controller')
const ApplicationsController = () => import('#early_access/controllers/applications_controller')
const InvitationsController = () => import('#early_access/controllers/invitations_controller')
const CommunityLinksController = () => import('#publishing/controllers/community_links_controller')

const token = { match: TOKEN_PATTERN }
const uuid = router.matchers.uuid()
const id = router.matchers.number()

router
  .group(() => {
    router.get('/daftar/terkirim', [ApplyController, 'sent']).as('sent')
    router
      .get('/daftar/npsn/:npsn', [ApplyController, 'npsn'])
      .as('npsn')
      .where('npsn', /^\d{8}$/)
      .use(npsnLookupThrottle)
    router
      .get('/daftar/undangan/:token', [InvitationController, 'show'])
      .as('invitation')
      .where('token', token)
    router
      .post('/daftar/undangan/:token', [InvitationController, 'store'])
      .as('invitation.accept')
      .where('token', token)
      .use(earlyAccessInvitationThrottle)
  })
  .domain(hosts.app)
  .as('app.early_access')
  .use([middleware.guest({ guard: 'web' }), middleware.translations(['auth', 'early_access'])])

router
  .group(() => {
    router.get('/akses-awal', [ApplicationsController, 'index']).as('index')
    router.get('/akses-awal/undangan', [InvitationsController, 'index']).as('invitations.index')
    router.post('/akses-awal/undangan', [InvitationsController, 'store']).as('invitations.store')
    router
      .get('/akses-awal/undangan/wilayah', [InvitationsController, 'regions'])
      .as('invitations.regions')
    router
      .post('/akses-awal/undangan/:invitation/cabut', [InvitationsController, 'revoke'])
      .as('invitations.revoke')
      .where('invitation', uuid)
    router
      .get('/akses-awal/:application', [ApplicationsController, 'show'])
      .as('show')
      .where('application', uuid)
    router
      .post('/akses-awal/:application/setujui', [ApplicationsController, 'approve'])
      .as('approve')
      .where('application', uuid)
    router
      .post('/akses-awal/:application/tolak', [ApplicationsController, 'decline'])
      .as('decline')
      .where('application', uuid)

    // Community links (D-502): Pengaturan › Tautan komunitas.
    router
      .get('/pengaturan/tautan-komunitas', [CommunityLinksController, 'index'])
      .as('community_links.index')
    router
      .post('/pengaturan/tautan-komunitas', [CommunityLinksController, 'store'])
      .as('community_links.store')
    router
      .get('/pengaturan/tautan-komunitas/wilayah', [CommunityLinksController, 'regions'])
      .as('community_links.regions')
    router
      .post('/pengaturan/tautan-komunitas/:link', [CommunityLinksController, 'update'])
      .as('community_links.update')
      .where('link', id)
    router
      .post('/pengaturan/tautan-komunitas/:link/hapus', [CommunityLinksController, 'destroy'])
      .as('community_links.destroy')
      .where('link', id)
  })
  .domain(hosts.admin)
  .as('admin.early_access')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations(['auth', 'areas', 'console', 'early_access', 'regions']),
  ])
