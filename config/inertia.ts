import { defineConfig } from '@adonisjs/inertia'

/**
 * Page folders rendered on the server (D-503, UX-12): the public site on
 * sigrak.com, the sign-in and sign-up pages and the error pages, for
 * search engines, share previews and a fast first paint. Everything
 * behind a sign-in stays client-rendered (D-389): SSR adds server load
 * without benefit there. inertia/ssr.tsx bundles exactly these folders
 * (tests/unit/ssr_pages.spec.ts keeps the two lists equal).
 */
export const SSR_PAGE_FOLDERS = ['public/', 'auth/', 'errors/'] as const

export function rendersOnServer(page: string) {
  return SSR_PAGE_FOLDERS.some((folder) => page.startsWith(folder))
}

const inertiaConfig = defineConfig({
  ssr: {
    enabled: true,
    pages: (_ctx, page) => rendersOnServer(page),
    /**
     * Built by Vite into build/ssr (vite.config.ts, config/vite.ts) and
     * evaluated through Vite's module runner in development and tests.
     */
    entrypoint: 'inertia/ssr.tsx',
  },
})

export default inertiaConfig
