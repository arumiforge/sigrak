/*
|--------------------------------------------------------------------------
| Routes: data review on admin. (RS-62)
|--------------------------------------------------------------------------
|
| Tinjauan data (D-700…D-703): the reference data in portions, reviewed
| by Tim Validasi and Pemilik. Each action checks its ability
| (`data_review.view|decide|release`) or the owner role in the
| controller and again in the service.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts } from '#config/hosts'

const DataReviewsController = () =>
  import('../../app/curriculum/controllers/data_reviews_controller.js')

router
  .group(() => {
    router.get('/tinjauan-data', [DataReviewsController, 'index']).as('index')
    router
      .group(() => {
        router.get('/', [DataReviewsController, 'show']).as('show')
        router.post('/mulai', [DataReviewsController, 'claim']).as('claim')
        router.post('/lepas', [DataReviewsController, 'release']).as('release')
        router.post('/putuskan', [DataReviewsController, 'decide']).as('decide')
        router.post('/setujui-pemilik', [DataReviewsController, 'ownerApprove']).as('owner_approve')
        router.post('/hentikan', [DataReviewsController, 'stop']).as('stop')
        router.post('/pakai-lagi', [DataReviewsController, 'resume']).as('resume')
        router.post('/tunggu-perbaikan', [DataReviewsController, 'wait']).as('wait')
        router.post('/buka-lagi', [DataReviewsController, 'reopen']).as('reopen')
      })
      .prefix('/tinjauan-data/:unit')
      .where('unit', router.matchers.number())
  })
  .domain(hosts.admin)
  .as('admin.data_review')
  .use([
    middleware.auth({ guard: 'staff' }),
    middleware.translations(['auth', 'areas', 'console', 'staff', 'curriculum', 'data_review']),
  ])
