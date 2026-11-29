# RS-28 — Dropdown sub-menus on a phone

Status: done · Branch: `rs/rs-28-submenu-phone`

## Goal
At 360 px a dropdown sub-menu (`DropdownMenuSubContent`) ran past the right edge of the screen: the parent menu (`min-w-56`; the account menu is `w-64`, aligned to the end) and a 12rem sub-menu do not fit side by side. Keep sub-menus inside the screen, readable, and usable with touch and keyboard, without changing desktop.

## Result
- First fix (68f6592): sub-menu capped at the available width, main menu capped at `100vw - 1.5rem`, items `py-2`. Checked in a real browser with a temporary "Tampilan" sub-menu (4 radio items, the longest "Kontras tinggi untuk layar luar ruangan") in the account menu: inside the screen, but not good enough. Radix flipped it to the left, where only 83 px was left at 360 px (113 at 390, 135 at 412) and items wrapped into rows up to 148 px tall.
- Final fix in `inertia/components/ui/dropdown_menu.tsx`: below 640 px (`useIsDesktop`) the sub-menu opens over the parent menu, just under the row that opened it, 12 px in from that row's left edge and as wide as the rest of the row. `DropdownMenuSub` shares the trigger row through a context; the content measures it (ResizeObserver) and sets Radix `sideOffset` (negative row width + 12) and `alignOffset` (row height). The trigger row stays in view.
- Covering the parent rows made Chrome report the pointer leaving the covered row, and Radix then focused the parent menu, which closed the sub-menu right after a tap or after ArrowRight. Parent items (`Item`, `CheckboxItem`, `RadioItem`) now ignore a pointer leave into an open overlay sub-menu; moving to another row works as before.
- From 640 px nothing changes: same position and width as 68f6592 (pixel positions below are identical before and after).
- Checked with Playwright (Chromium) at 360, 390, 412 and 1280 px, light and dark: touch (tap opens, tapping the row again keeps it open, choosing an item closes both menus, focus on another row closes it), keyboard (ArrowRight opens and focuses the first item, ArrowDown moves, ArrowLeft closes and returns to the row, Enter opens, Escape closes), mouse hover at 360 px (hover opens, moving into the sub-menu keeps it, moving to another row closes it).
- Screenshots: `docs/screenshots/rs28/`.

### Measured boxes (getBoundingClientRect, px)
Viewport height 780 (phones) and 800 (1280). Parent menu at 360: left 88, right 344, top 56, bottom 416.

| Width | Before (68f6592): left–right, width, side | After: left–right, top–bottom, width, side | Margin to the screen edge after |
|---|---|---|---|
| 360 | 12–95, 83, left | 107–337, 352–558, 230, over the parent | 23 right, 107 left |
| 390 | 12–125, 113, left | 137–367, 352–558, 230, over the parent | 23 right |
| 412 | 12–147, 135, left | 159–389, 352–558, 230, over the parent | 23 right |
| 1280 | 669–1007, 338, left | 669–1007, 308–498, 338, left (unchanged) | 669 left |

Item heights after at 360: 44, 44, 44 and 60 (the long item wraps to two lines); before: 60, 44, 44, 148. Light and dark measured the same.
