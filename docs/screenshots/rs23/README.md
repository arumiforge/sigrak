# RS-23 screenshots (shadcn/studio Pro components)

Representative pages after the base components in `inertia/components/ui/` were replaced by their shadcn/studio Pro `radix` versions (RS-23, D-494), taken with Playwright on the development server at device scale factor 1, reduced motion on. Demo data is invented (`node ace db:seed`); no real people. Pages are seen as the demo operator of SD Negeri Contoh 1, the console dashboard as the demo Support colleague (read-only support session banner at the top). File names: `<view>-<width>-<theme>.png`.

Before and after were compared pixel by pixel: sign-in, dashboard, calendar, school years, the account menu and the desktop dialog are unchanged. The toast now has its close button inside, on the right (it sat on the top-left corner before); the bottom sheet is 3 px taller. New variants (button tones and loading state, card `size`/`CardMedia`, `DialogBody`, side drawers, full dropdown parts, shimmer skeleton, soft status toasts) are not used by a page yet, so they do not show here.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Sign-in (`/masuk`) | [view](login-360-light.png) | | [view](login-1280-light.png) | |
| Console dashboard (Ringkasan) | [view](dashboard-360-light.png) | | [view](dashboard-1280-light.png) | |
| Kalender (cards, buttons) | [view](calendar-360-light.png) | | [view](calendar-1280-light.png) | |
| Tahun ajaran (cards, outline and text buttons) | [view](school-years-360-light.png) | | [view](school-years-1280-light.png) | |
| Account menu (dropdown) | [view](account-menu-360-light.png) | [view](account-menu-360-dark.png) | [view](account-menu-1280-light.png) | [view](account-menu-1280-dark.png) |
| Menu lainnya (bottom sheet, drawer) | [view](more-drawer-360-light.png) | [view](more-drawer-360-dark.png) | | |
| Ubah acara (dialog; bottom sheet on phones) | [view](dialog-360-light.png) | [view](dialog-360-dark.png) | [view](dialog-1280-light.png) | [view](dialog-1280-dark.png) |
| Toast after "Kirim ulang tautan" | [view](toast-360-light.png) | [view](toast-360-dark.png) | [view](toast-1280-light.png) | [view](toast-1280-dark.png) |

22 files. Retake when the components change visibly.
