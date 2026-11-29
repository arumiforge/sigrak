# RS-28 screenshots (dropdown sub-menu on a phone)

The account menu with an open sub-menu, after the fix in `inertia/components/ui/dropdown_menu.tsx` (RS-28). No page uses a sub-menu yet, so the shots were taken with a temporary "Tampilan" sub-menu (Ikuti perangkat, Terang, Gelap, Kontras tinggi untuk layar luar ruangan) added to `inertia/components/shell/account_menu.tsx` and removed before the commit. Playwright on the development server, device scale factor 1, reduced motion on, seen as the demo operator of SD Negeri Contoh 1 (`node ace db:seed`; invented data). The text of the unconfirmed-email banner was hidden for the shots.

On a phone (below 640 px) the sub-menu opens over the parent menu, just under the row that opened it; that row stays visible. From 640 px it opens beside the parent as before (unchanged).

| View | File |
|---|---|
| 360 px, light | [submenu-360-light.png](submenu-360-light.png) |
| 360 px, dark | [submenu-360-dark.png](submenu-360-dark.png) |
| 1280 px, light | [submenu-1280-light.png](submenu-1280-light.png) |

Measured positions are in `docs/agent/tasks/RS-28-submenu-phone.md`.
