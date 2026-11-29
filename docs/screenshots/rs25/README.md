# RS-25 screenshots (design tokens, Apple system colours)

Representative pages after the design tokens moved to the shadcn/studio contract with Apple system colours (RS-25, D-495), taken with Playwright on the development server at device scale factor 1, reduced motion on, light and dark from `prefers-color-scheme`. Demo data is invented (`node ace db:seed`); no real people. School pages are seen as the demo operator of SD Negeri Contoh 1; console pages as demo colleagues: Support (home, school list; a read-only support session banner at the top), Marketing (event form) and Teknis (Peta uji coba). File names: `<view>-<width>-<theme>.png`. Long pages are full-page shots, so the bottom navigation on phones appears where the viewport ended.

Peta uji coba shows its "map files not built yet" state: the tile archives (`scripts/data/boundaries/tiles.sh`) need Docker, which the session did not have. The legend and map colours (a sequential blue ramp from the primary colour) are not in these shots.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Sign-in (`/masuk`) | [view](login-360-light.png) | [view](login-360-dark.png) | [view](login-1280-light.png) | [view](login-1280-dark.png) |
| Console home (Ringkasan) | [view](console-home-360-light.png) | [view](console-home-360-dark.png) | [view](console-home-1280-light.png) | [view](console-home-1280-dark.png) |
| List: Sekolah (console) | [view](list-schools-360-light.png) | [view](list-schools-360-dark.png) | [view](list-schools-1280-light.png) | [view](list-schools-1280-dark.png) |
| List and form: Kelas | [view](list-classes-360-light.png) | [view](list-classes-360-dark.png) | [view](list-classes-1280-light.png) | [view](list-classes-1280-dark.png) |
| List: Guru | [view](list-teachers-360-light.png) | [view](list-teachers-360-dark.png) | [view](list-teachers-1280-light.png) | [view](list-teachers-1280-dark.png) |
| Form: Tambah acara (console) | [view](form-event-360-light.png) | [view](form-event-360-dark.png) | [view](form-event-1280-light.png) | [view](form-event-1280-dark.png) |
| Kalender | [view](calendar-360-light.png) | [view](calendar-360-dark.png) | [view](calendar-1280-light.png) | [view](calendar-1280-dark.png) |
| Ubah acara (dialog; bottom sheet on phones) | [view](dialog-360-light.png) | [view](dialog-360-dark.png) | [view](dialog-1280-light.png) | [view](dialog-1280-dark.png) |
| Tahun ajaran | [view](school-years-360-light.png) | [view](school-years-360-dark.png) | [view](school-years-1280-light.png) | [view](school-years-1280-dark.png) |
| Peta uji coba (console, first screen) | [view](map-trial-360-light.png) | [view](map-trial-360-dark.png) | [view](map-trial-1280-light.png) | [view](map-trial-1280-dark.png) |

40 files. Compared with the shots from the starting commit (teal, kept outside the repository): same layout, new colours (grey grouped page with white cards; black page with dark grey cards in dark mode), cards and inputs with the studio radius and a subtle shadow, menus and dialogs on the popover surface, the active sidebar item on the blue accent, and no icons in tinted circles (console home, empty states, error page). Retake when the tokens change visibly.
