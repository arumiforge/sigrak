# UX-01 screenshots (motion system, look tokens, page transitions)

Taken with Playwright (preinstalled Chromium) on the development server after UX-01, device scale factor 1, light and dark from `prefers-color-scheme`, reduced motion emulated unless noted (so the shots show the final state, not a frame of an animation). Demo data is invented (`node ace db:seed`); no real people. School pages as the demo teacher of SD Negeri Contoh 1; console pages as the demo Support colleague (a read-only support session banner at the top). File names: `<view>-<width>-<theme>.png`; long pages are full-page shots.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Akun with the new Tampilan section (*Animasi*) | [view](account-360-light.png) | [view](account-360-dark.png) | [view](account-1280-light.png) | [view](account-1280-dark.png) |
| Akun scrolled: content under the `glass-strong` header and bottom navigation | [view](account-scrolled-360-light.png) | [view](account-scrolled-360-dark.png) | [view](account-scrolled-1280-light.png) | [view](account-scrolled-1280-dark.png) |
| Konsol › Akun with Tampilan | [view](console-account-360-light.png) | [view](console-account-360-dark.png) | [view](console-account-1280-light.png) | [view](console-account-1280-dark.png) |
| Konsol › Sekolah (school names carry a `view-transition-name`) | [view](console-schools-360-light.png) | [view](console-schools-360-dark.png) | [view](console-schools-1280-light.png) | [view](console-schools-1280-dark.png) |
| Konsol › school detail after the shared-element transition | [view](console-school-360-light.png) | [view](console-school-360-dark.png) | [view](console-school-1280-light.png) | [view](console-school-1280-dark.png) |

Two extra shots: [Akun after saving "Kurangi"](account-reduce-saved-1280-light.png) (full motion allowed by the device, `html[data-motion="reduce"]` after a reload, transitions 0.01 ms) and [the unsupported-browser notice](browser-notice-360-light.png) (simulated by removing `document.startViewTransition` before the page loads).

22 files. What they show: the *Animasi* choices as three stacked radio cards with an icon box, a hint and a tick on the chosen one (the accent fill is not the only cue); the same section on app. and admin.; the header and bottom navigation on `glass-strong` (at 94 % / 92 % they read as nearly solid, with the blur showing at the edges of content passing under them); no layout change elsewhere. Motion itself (page slide, back direction, shared school name) was checked in the browser by script: forward visits run with `data-nav-direction="forward"`, the back button and the "Semua sekolah" link with `"back"`, the list row and the detail title share `school-name-<id>`, and the transitions end in about 0.2 s under reduced motion and 0.4 s with full motion. Retake when the shell changes (UX-03).
