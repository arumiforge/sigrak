/*
|--------------------------------------------------------------------------
| Routes: command palette on app. and admin. (UX-04, D-506)
|--------------------------------------------------------------------------
|
| JSON only: the server search (Cari) and Terakhir dibuka. The search
| checks each source's role or ability itself (app/palette/); the lists
| belong to the signed-in person (per school on app.). Limits per
| account (start/limiter.ts). The POSTs keep the CSRF check: the browser
| sends the XSRF-TOKEN cookie back as `X-XSRF-TOKEN`.
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { paletteSearchThrottle, recentItemsThrottle } from '#start/limiter'
import { hosts } from '#config/hosts'

const SearchController = () => import('#palette/controllers/search_controller')
const RecentItemsController = () => import('#palette/controllers/recent_items_controller')
const ConsoleContextController = () => import('#staff/controllers/console_context_controller')

function recentItemRoutes() {
  router
    .group(() => {
      router.get('/terakhir-dibuka', [RecentItemsController, 'index']).as('index')
      router.post('/terakhir-dibuka', [RecentItemsController, 'store']).as('store')
      router.post('/terakhir-dibuka/hapus', [RecentItemsController, 'clear']).as('clear')
    })
    .as('recent_items')
    .use(recentItemsThrottle)
}

router
  .group(() => {
    router.get('/cari', [SearchController, 'app']).as('search').use(paletteSearchThrottle)
    recentItemRoutes()
  })
  .domain(hosts.app)
  .as('app')
  .use([middleware.auth({ guard: 'web' }), middleware.school({ optional: true })])

router
  .group(() => {
    router.get('/cari', [SearchController, 'admin']).as('search').use(paletteSearchThrottle)
    // The console context picker's search (D-565, D-588), on the palette's budget.
    router
      .get('/konteks/cari', [ConsoleContextController, 'search'])
      .as('console.context.search')
      .use(paletteSearchThrottle)
    recentItemRoutes()
  })
  .domain(hosts.admin)
  .as('admin')
  .use(middleware.auth({ guard: 'staff' }))
