# UX-12 screenshots (public site, sign-in and error pages, SSR)

Taken with Playwright (preinstalled Chromium) against the **production build** (`node ace build`, SSR from `build/ssr`), device scale factor 1, light and dark from `prefers-color-scheme`, reduced motion emulated (still frames: the drifting colour fields, the moving border and the shine stop; the globe shows its still frame facing Indonesia), early access on (the main call to action reads "Daftar akses awal"). Full-page shots after scrolling once, so the scroll-in sections are shown in their final state. Colours reduced to a 256-colour palette to keep the files small (slight banding in the gradients). Demo data only (`node ace db:seed`); the legal pages have no published version in the demo database, so they show the "sedang disiapkan" state. File names: `<view>-<width>-<theme>.png`.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Beranda `/` | [view](home-360-light.png) | [view](home-360-dark.png) | [view](home-1280-light.png) | [view](home-1280-dark.png) |
| Fitur `/fitur` | [view](features-360-light.png) | [view](features-360-dark.png) | [view](features-1280-light.png) | [view](features-1280-dark.png) |
| Harga `/harga` | [view](pricing-360-light.png) | [view](pricing-360-dark.png) | [view](pricing-1280-light.png) | [view](pricing-1280-dark.png) |
| Legal `/kebijakan-privasi` (no version yet) | [view](legal-360-light.png) | [view](legal-360-dark.png) | [view](legal-1280-light.png) | [view](legal-1280-dark.png) |
| Kabar `/kabar` (empty state) | [view](announcements-360-light.png) | — | — | [view](announcements-1280-dark.png) |
| 404 on sigrak.com | [view](site-404-360-light.png) | — | — | [view](site-404-1280-dark.png) |
| Masuk `app.…/masuk` | [view](login-360-light.png) | [view](login-360-dark.png) | [view](login-1280-light.png) | [view](login-1280-dark.png) |
| Daftar akses awal `app.…/daftar` | [view](sign-up-360-light.png) | [view](sign-up-360-dark.png) | [view](sign-up-1280-light.png) | [view](sign-up-1280-dark.png) |
| Lupa kata sandi | [view](forgot-password-360-light.png) | — | — | [view](forgot-password-1280-dark.png) |
| Konsol `admin.…/masuk` | — | [view](console-login-360-dark.png) | — | [view](console-login-1280-dark.png) |
| Simulasi TKA `ujian.…/masuk` (plain exam style) | [view](exam-login-360-light.png) | — | — | — |
| 404 on app. (error page) | [view](error-404-360-light.png) | [view](error-404-360-dark.png) | [view](error-404-1280-light.png) | [view](error-404-1280-dark.png) |

Interaction shots (full motion allowed): [phone menu sheet](menu-phone-360-light.png), [Produk menu open](menu-product-1280-light.png), [Harga after an Inertia visit, scrolled: header on `glass-strong`](pricing-scrolled-1280-light.png).

Checked by script on the same build: no console or hydration errors on any page; the globe animates with full motion and is still under reduced motion; Inertia visits between public pages keep the header and footer mounted and update the title; keyboard order skip link → wordmark → Produk → Sumber → Harga → Masuk → call to action; Produk opens with Enter, arrows move, Esc returns focus to the trigger; the phone menu moves focus into the sheet (close button first) and Esc closes it; price conditions open with Enter. 40 files. Retake when the public layout changes or the Codex visuals (briefs 001, 005–008) are installed.
