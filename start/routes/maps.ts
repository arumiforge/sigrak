/*
|--------------------------------------------------------------------------
| Routes: Peta uji coba on admin. (RS-14 spike, D-437)
|--------------------------------------------------------------------------
|
| The trial map page, its tile archives (Range requests) and the region
| search. The controller checks the ability (system_health.view).
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { hosts } from '#config/hosts'

const MapTrialController = () => import('#maps/controllers/map_trial_controller')

router
  .group(() => {
    router.get('/peta-uji-coba', [MapTrialController, 'index']).as('map_trial.index')
    router
      .get('/peta-uji-coba/ubin/:file', [MapTrialController, 'tiles'])
      .as('map_trial.tiles')
      .where('file', /^[a-z0-9][a-z0-9-]{0,120}\.(pmtiles|bounds\.json)$/)
    router.get('/peta-uji-coba/wilayah', [MapTrialController, 'regions']).as('map_trial.regions')
  })
  .domain(hosts.admin)
  .as('admin')
  .use([middleware.auth({ guard: 'staff' }), middleware.translations(['maps'])])
