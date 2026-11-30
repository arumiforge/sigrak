# UX-03 screenshots (app shell)

Taken with Playwright (preinstalled Chromium) on the development server after UX-03, with the demo accounts from `node ace db:seed`: the operator of SD Negeri Contoh 1 (`operator@sd-contoh.test`), the teacher (`guru@sd-contoh.test`) on `app.`, and support staff Fajar Nugroho (`fajar.nugroho@sigrak.test`) on the team console (`admin.`). Device scale factor 1, light and dark from `prefers-color-scheme`, browser locale `id-ID`, viewport 360×780, 1280×800 and 1440×900 (expanded and collapsed app shell only). File names: `<view>-<width>-<theme>.png`; every shot shows the top of the page (not full page). Sample data is invented.

Reduced motion is emulated in every shot, so each one shows the final state. With motion on, the sliding highlight behind the active menu item and the sidebar column width animate; with reduced motion they change at once.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| App shell, operator on `/kelas`: sidebar open, breadcrumb "Sekolah › Kelas" (phones: header and bottom navigation) | [view](app-expanded-360-light.png) | [view](app-expanded-360-dark.png) | [view](app-expanded-1280-light.png) | [view](app-expanded-1280-dark.png) |
| Same at 1440 px | — | — | [1440 light](app-expanded-1440-light.png) | [1440 dark](app-expanded-1440-dark.png) |
| Icon rail after Control+B, tooltip on the hovered "Guru" item (1440: rail without tooltip) | — | — | [view](app-collapsed-1280-light.png) · [1440](app-collapsed-1440-light.png) | [view](app-collapsed-1280-dark.png) · [1440](app-collapsed-1440-dark.png) |
| Page below a menu item, `/jadwal/susun-draf`: breadcrumb "Sekolah › Jadwal › Susun draf jadwal" (phones: no breadcrumb, "Kembali ke Jadwal" link, "Jadwal" active in the bottom navigation) | [view](app-detail-breadcrumb-360-light.png) | [view](app-detail-breadcrumb-360-dark.png) | [view](app-detail-breadcrumb-1280-light.png) | [view](app-detail-breadcrumb-1280-dark.png) |
| Notifications open from the bell: bottom sheet on phones, popover on laptops | [view](notifications-open-360-light.png) | [view](notifications-open-360-dark.png) | [view](notifications-open-1280-light.png) | [view](notifications-open-1280-dark.png) |
| Account menu open ("Menu akun") | [view](account-menu-open-360-light.png) | [view](account-menu-open-360-dark.png) | [view](account-menu-open-1280-light.png) | [view](account-menu-open-1280-dark.png) |
| Bottom navigation, "Lainnya" sheet open (operator) | [view](bottom-nav-more-360-light.png) | [view](bottom-nav-more-360-dark.png) | — | — |
| Teacher on `/kalender`: short teacher menu (bottom navigation without "Lainnya" on phones) | [view](teacher-calendar-360-light.png) | [view](teacher-calendar-360-dark.png) | [view](teacher-calendar-1280-light.png) | [view](teacher-calendar-1280-dark.png) |
| Team console `/`, sidebar open (phones: header with "Buka menu") | [view](console-360-light.png) | [view](console-360-dark.png) | [view](console-expanded-1280-light.png) | [view](console-expanded-1280-dark.png) |
| Team console, icon rail after Control+B | — | — | [view](console-collapsed-1280-light.png) | [view](console-collapsed-1280-dark.png) |
| Team console menu: dark bottom sheet from "Buka menu" | [view](console-menu-360-light.png) | [view](console-menu-360-dark.png) | — | — |

36 files. The collapsed choice is saved per person on the server; the script pressed Control+B again after each collapsed shot, so the operator and the support staff both end with the sidebar expanded. Checked by script at 360 px: no horizontal scroll on any shot (`document.documentElement.scrollWidth` 360). Native time fields show "07:00 AM" because headless Chromium formats them from the operating system locale, not the page. Retake when the shell changes visibly.

## Follow-up: calendar view chips on phones

The teacher calendar's view chips (Bulan, Daftar, Tidak dipakai, Hari efektif) were cut off at the right edge at 360 px with no cue that more followed (`teacher-calendar-360-*` above still show it). They now sit in a 2 × 2 grid below 640 px and in one row above: [light](calendar-views-360-light.png), [dark](calendar-views-360-dark.png) (cropped). Checked: the tab list's `scrollWidth` equals its width at 360 and 1280 px.
