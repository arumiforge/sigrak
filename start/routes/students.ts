/*
|--------------------------------------------------------------------------
| Routes: pupil data on app. (RS-91)
|--------------------------------------------------------------------------
|
| Impor data murid (part b, D-686, D-687), operator only: the page, the
| template download, the preview and *Simpan*. Both POSTs carry the
| `.xlsx` as the multipart field `file` and are limited per account
| (D-479).
|
| Data murid (part b2, D-694): the list and a pupil's page, both by the
| reader's scope, and for the operator the correction of NISN and NIS
| and the export, which shares the import's limit per account. `:student`
| is a public id, so it never takes `/murid/impor` or `/murid/ekspor`.
|
| Every request runs in the school context (R1-01); a pupil of another
| school is a 404.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { studentImportThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'

const StudentImportController = () => import('../../app/students/controllers/import_controller.js')
const StudentsController = () => import('../../app/students/controllers/students_controller.js')

const uuid = router.matchers.uuid()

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

    router
      .group(() => {
        router.get('/murid', [StudentsController, 'index']).as('index')
        router
          .get('/murid/ekspor', [StudentsController, 'export'])
          .as('export')
          .use(studentImportThrottle)
        router
          .get('/murid/:student', [StudentsController, 'show'])
          .as('show')
          .where('student', uuid)
        router
          .post('/murid/:student/nomor-induk', [StudentsController, 'numbers'])
          .as('numbers')
          .where('student', uuid)
      })
      .as('students')
  })
  .domain(hosts.app)
  .as('app')
  .use([
    middleware.translations(['auth']),
    middleware.auth({ guard: 'web' }),
    middleware.school(),
    middleware.translations(['students']),
  ])
