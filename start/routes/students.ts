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
| Draf murid (part c1, D-695): entering, leaving, moving class, "Salah
| input" and deleting. The operator and the principal read drafts, the
| operator writes them, the principal applies or returns them; the
| writes are limited per account (D-479).
|
| Every request runs in the school context (R1-01); a pupil or
| draft of another school is a 404.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { studentImportThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'
import { movementThrottle } from '../../app/students/throttle.js'

const StudentImportController = () => import('../../app/students/controllers/import_controller.js')
const MovementsController = () => import('../../app/students/controllers/movements_controller.js')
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

    router
      .group(() => {
        router.get('/murid/draf', [MovementsController, 'index']).as('index')
        router
          .get('/murid/draf/:movement', [MovementsController, 'show'])
          .as('show')
          .where('movement', uuid)
        router
          .get('/murid/:student/draf/buat', [MovementsController, 'create'])
          .as('create')
          .where('student', uuid)
        router
          .get('/murid/draf/:movement/ubah', [MovementsController, 'edit'])
          .as('edit')
          .where('movement', uuid)
        router
          .post('/murid/:student/draf', [MovementsController, 'store'])
          .as('store')
          .where('student', uuid)
          .use(movementThrottle)
        router
          .post('/murid/draf/:movement', [MovementsController, 'update'])
          .as('update')
          .where('movement', uuid)
          .use(movementThrottle)
        router
          .post('/murid/draf/:movement/hapus', [MovementsController, 'destroy'])
          .as('destroy')
          .where('movement', uuid)
          .use(movementThrottle)
        router
          .post('/murid/draf/:movement/tetapkan', [MovementsController, 'apply'])
          .as('apply')
          .where('movement', uuid)
          .use(movementThrottle)
        router
          .post('/murid/draf/:movement/kembalikan', [MovementsController, 'return'])
          .as('return')
          .where('movement', uuid)
          .use(movementThrottle)
      })
      .as('students.movements')
  })
  .domain(hosts.app)
  .as('app')
  .use([
    middleware.translations(['auth']),
    middleware.auth({ guard: 'web' }),
    middleware.school(),
    middleware.translations(['students']),
  ])
