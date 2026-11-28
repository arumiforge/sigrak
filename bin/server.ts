/*
|--------------------------------------------------------------------------
| HTTP server entrypoint
|--------------------------------------------------------------------------
|
| The "server.ts" file is the entrypoint for starting the AdonisJS HTTP
| server. Either you can run this file directly or use the "serve"
| command to run this file and monitor file changes
|
*/

import { createServer, type Server } from 'node:http'

await import('reflect-metadata')
const { Ignitor, prettyPrintError } = await import('@adonisjs/core/ignitor')

/**
 * URL to the application root. AdonisJS need it to resolve
 * paths to file and directories for scaffolding commands
 */
const APP_ROOT = new URL('../', import.meta.url)

/**
 * The importer is used to import files in context of the
 * application.
 */
const IMPORTER = (filePath: string) => {
  if (filePath.startsWith('./') || filePath.startsWith('../')) {
    return import(new URL(filePath, APP_ROOT).href)
  }
  return import(filePath)
}

/**
 * Graceful stop on SIGTERM (docker stop, rolling deploys): the server
 * stops taking connections and lets running requests finish. Server-sent
 * event streams never end on their own, so they are closed first (the
 * browser reconnects to another replica), and whatever still hangs after
 * SHUTDOWN_GRACE_MS is cut off, well inside the container's stop grace
 * period.
 */
const SHUTDOWN_GRACE_MS = 8_000
let nodeServer: Server | undefined

new Ignitor(APP_ROOT, { importer: IMPORTER })
  .tap((app) => {
    app.booting(async () => {
      await import('#start/env')
    })
    app.listen('SIGTERM', async () => {
      setTimeout(() => nodeServer?.closeAllConnections(), SHUTDOWN_GRACE_MS).unref()
      if (app.container.hasBinding('transmit')) {
        const transmit = await app.container.make('transmit')
        transmit.closeAllStreams()
      }
      await app.terminate()
    })
    app.listenIf(app.managedByPm2, 'SIGINT', () => app.terminate())
  })
  .httpServer()
  .start((handler) => {
    nodeServer = createServer(handler)
    return nodeServer
  })
  .catch((error) => {
    process.exitCode = 1
    prettyPrintError(error)
  })
