# RS-24 screenshots (flash toast, icons without tinted circles)

After RS-24, taken with Playwright on the development server at device scale factor 1, reduced motion on. Demo data is invented (`node ace db:seed`); no real people. School pages are seen as the demo operator of SD Negeri Contoh 1, the console as the demo Support colleague (read-only support session banner at the top). File names: `<view>-<width>-<theme>.png`.

- Calendar: taken 1.5 s after "Tambahkan", past the deferred props reload; the success toast is still there.
- Console dashboard: the "Perlu ditindaklanjuti" cards show the label with a plain muted icon and the count in large type; the warning border marks waiting items (status), no tinted circle.
- Empty state (`EmptyState`, used on every list page): a plain muted icon, no tinted circle.
- Peran: the matrix marks are plain icons in the status colour, no tinted circle.

The error page (`errors/error`) changed the same way but only renders in production, so it is not shown here.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Kalender, toast after saving | [view](calendar-toast-360-light.png) | | [view](calendar-toast-1280-light.png) | |
| Console dashboard (Ringkasan) | [view](dashboard-360-light.png) | [view](dashboard-360-dark.png) | [view](dashboard-1280-light.png) | [view](dashboard-1280-dark.png) |
| Usulan (empty state) | [view](empty-state-360-light.png) | | [view](empty-state-1280-light.png) | |
| Peran (access matrix) | [view](access-matrix-360-light.png) | | [view](access-matrix-1280-light.png) | |

10 files.
