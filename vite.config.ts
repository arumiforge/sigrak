import { defineConfig } from 'vite'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import adonisjs from '@adonisjs/vite/client'

export default defineConfig({
  plugins: [
    react(),
    // React Compiler (D-389)
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    adonisjs({
      entryPoints: ['inertia/app.tsx', 'inertia/css/app.css'],
      // Public, sign-in and error pages render on the server (D-503).
      serverEntryPoints: ['inertia/ssr.tsx'],
      reload: ['resources/views/**/*.edge'],
    }),
  ],

  /**
   * The SSR bundle goes to build/ssr, next to the compiled server code
   * and outside public/ (config/vite.ts `serverBuildDirectory`).
   * Packages stay external and load from the production node_modules.
   */
  environments: {
    ssr: {
      build: {
        outDir: 'build/ssr',
      },
    },
  },

  resolve: {
    alias: {
      '~/': `${import.meta.dirname}/inertia/`,
      '@generated': `${import.meta.dirname}/.adonisjs/client/`,
    },
  },

  /**
   * Supported browsers (docs/fondasi/web-baseline.md §6, D-501): the
   * last two versions of Chrome, Edge, Firefox, Safari and Samsung
   * Internet, current and previous iOS (`browserslist` in package.json,
   * also the test matrix). The build target is a floor at or below all
   * of them (Samsung Internet runs on Chromium 136 or later), so modern
   * syntax ships as written; older browsers get the notice in
   * inertia_layout.edge, no polyfills.
   */
  build: {
    target: ['chrome136', 'edge136', 'firefox145', 'safari26', 'ios26'],
  },

  server: {
    // The dev server runs inside AdonisJS on app., admin. and ujian. hosts.
    allowedHosts: ['.sigrak.test'],
    watch: {
      ignored: ['**/storage/**', '**/tmp/**'],
    },
  },
})
