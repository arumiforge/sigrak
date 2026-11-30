/*
|--------------------------------------------------------------------------
| Routes: saved views of the shared data table on app. and admin. (UX-05)
|--------------------------------------------------------------------------
|
| JSON only. A view belongs to the signed-in person (per school on app.,
| app/table_views/). Limits per account (start/limiter.ts). The POSTs
| keep the CSRF check: the browser sends the XSRF-TOKEN cookie back as
| `X-XSRF-TOKEN`.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { tableViewsThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'

const TableViewsController = () => import('#table_views/controllers/table_views_controller')

function tableViewRoutes() {
  router
    .group(() => {
      router.get('/tampilan-tabel', [TableViewsController, 'index']).as('index')
      router.post('/tampilan-tabel', [TableViewsController, 'store']).as('store')
      router.post('/tampilan-tabel/:view', [TableViewsController, 'update']).as('update')
      router.post('/tampilan-tabel/:view/hapus', [TableViewsController, 'destroy']).as('destroy')
    })
    .as('table_views')
    .use(tableViewsThrottle)
}

router
  .group(() => tableViewRoutes())
  .domain(hosts.app)
  .as('app')
  .use([middleware.auth({ guard: 'web' }), middleware.school({ optional: true })])

router
  .group(() => tableViewRoutes())
  .domain(hosts.admin)
  .as('admin')
  .use(middleware.auth({ guard: 'staff' }))
