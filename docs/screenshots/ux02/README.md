# UX-02 screenshots (base components and patterns)

Taken with Playwright 1.63 (preinstalled Chromium) on the development server after UX-02, on the components gallery `/komponen` (development and test only, `start/routes/dev.ts`), signed in as the demo teacher of SD Negeri Contoh 1 (`node ace db:seed`). Device scale factor 1, light and dark from `prefers-color-scheme`, reduced motion emulated so the shots show final states (no frame of an animation). Sample data is invented. File names: `<view>-<width>-<theme>.png`; the gallery is a full-page shot (the fixed header and bottom navigation appear once, where the page was scrolled to).

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Gallery: every component and pattern | [view](gallery-360-light.png) | [view](gallery-360-dark.png) | [view](gallery-1280-light.png) | [view](gallery-1280-dark.png) |
| Combobox open, search "pen", second match active | [view](combobox-360-light.png) | [view](combobox-360-dark.png) | [view](combobox-1280-light.png) | [view](combobox-1280-dark.png) |
| Multi-select open: chips, checkbox list, "Kosongkan" | [view](multi-select-360-light.png) | [view](multi-select-360-dark.png) | [view](multi-select-1280-light.png) | [view](multi-select-1280-dark.png) |
| Date picker: bottom sheet on phones, popover on laptops (Indonesian calendar) | [view](date-picker-360-light.png) | [view](date-picker-360-dark.png) | [view](date-picker-1280-light.png) | [view](date-picker-1280-dark.png) |
| Side sheet with a vertical stepper | [view](sheet-360-light.png) | [view](sheet-360-dark.png) | [view](sheet-1280-light.png) | [view](sheet-1280-dark.png) |
| Tooltip with a shortcut (`kbd`) on hover (laptops only) | — | — | [view](tooltip-1280-light.png) | [view](tooltip-1280-dark.png) |

22 files. Checked by script at 360 px: no horizontal scroll on the gallery (`scrollWidth` 360). Retake when the components change visibly or the shell is redesigned (UX-03).
