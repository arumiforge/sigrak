/*
|--------------------------------------------------------------------------
| Routes: development-only pages on app. (UX-02)
|--------------------------------------------------------------------------
|
| The components gallery (`/komponen`) shows the base components and
| patterns with sample data, for building screens and taking the
| screenshots kept in docs/screenshots/ (D-475). Never registered in
| production (staging runs in production mode too), so the sample data
| never reaches real users.
|
*/

import app from '@adonisjs/core/services/app'
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts } from '#config/hosts'

if (!app.inProduction) {
  router
    .group(() => {
      router
        .get('/komponen', ({ inertia }) => inertia.render('dev/components', {}))
        .as('components')
    })
    .domain(hosts.app)
    .as('app.dev')
    .use([
      middleware.translations(['auth', 'dev_gallery']),
      middleware.auth({ guard: 'web' }),
      middleware.school({ optional: true }),
    ])
}
