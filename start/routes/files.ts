/*
|--------------------------------------------------------------------------
| Routes: stored files (R3-08, D-484)
|--------------------------------------------------------------------------
|
| Private downloads go through a signed link from downloadUrl() that
| needs the same signed-in user on app. or admin.; public Kabar images
| are served on the public site, and on app. to signed-in users (every
| app. route needs a session), so img-src 'self' allows them.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts, publicHost } from '#config/hosts'

const FilesController = () => import('#services/storage/files_controller')

router
  .get('/berkas/unduh', [FilesController, 'app'])
  .as('app.files.download')
  .domain(hosts.app)
  .use(middleware.auth({ guard: 'web' }))

router
  .get('/berkas/unduh', [FilesController, 'admin'])
  .as('admin.files.download')
  .domain(hosts.admin)
  .use(middleware.auth({ guard: 'staff' }))

router
  .get('/berkas/umum/*', [FilesController, 'publicFile'])
  .as('public.files.public')
  .domain(publicHost)

router
  .get('/berkas/umum/*', [FilesController, 'publicFile'])
  .as('app.files.public')
  .domain(hosts.app)
  .use(middleware.auth({ guard: 'web' }))
