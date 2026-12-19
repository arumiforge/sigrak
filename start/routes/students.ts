/*
|--------------------------------------------------------------------------
| Routes: pupil data on app. (RS-91)
|--------------------------------------------------------------------------
|
| Impor data murid (part b, D-686, D-687), operator only: the page, the
| template download, the preview and *Simpan*. Both POSTs carry the
| `.xlsx` as the multipart field `file` and are limited per account
| (D-479). Every request runs in the operator's school context (R1-01).
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { studentImportThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'

const StudentImportController = () => import('../../app/students/controllers/import_controller.js')

router
  .group(() => {
    router
      .group(() => {
        router.get('/murid/impor', [StudentImportController, 'show']).as('show')
        router.get('/murid/impor/templat', [StudentImportController, 'template']).as('template')
        router
          .post('/murid/impor/pratinjau', [StudentImportController, 'preview'])
          .as('preview')
          .use(studentImportThrottle)
        router
          .get('/murid/impor/pratinjau', [StudentImportController, 'previewReload'])
          .as('preview_reload')
        router
          .post('/murid/impor', [StudentImportController, 'store'])
          .as('store')
          .use(studentImportThrottle)
      })
      .as('student_import')
  })
  .domain(hosts.app)
  .as('app')
  .use([
    middleware.translations(['auth']),
    middleware.auth({ guard: 'web' }),
    middleware.school(),
    middleware.translations(['students']),
  ])
