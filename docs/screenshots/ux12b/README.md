# UX-12b screenshots (role, level, company and trust pages; mega menu and footer)

Taken with Playwright (preinstalled Chromium) against the **production build** (`node ace build`, SSR from
`build/ssr`), device scale factor 2, light and dark from `prefers-color-scheme`, reduced motion emulated (the drifting
colour fields and the shine stand still; scroll-in sections appear without movement), early access on (the main call
to action reads "Daftar akses awal"). Full-page shots after scrolling once, so the scroll-in sections show in their
final state. Colours reduced to a 256-colour palette to keep the files small (slight banding in the gradients). The
hero scenes and side panels are the CSS placeholders until brief 009 is delivered (`ai/prompts/009-peran-jenjang.md`).
File names: `<view>-<width>-<theme>.png`.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Untuk guru `/untuk-guru` | [view](for-teachers-360-light.png) | [view](for-teachers-360-dark.png) | [view](for-teachers-1280-light.png) | [view](for-teachers-1280-dark.png) |
| Untuk kepala sekolah `/untuk-kepala-sekolah` | [view](for-principals-360-light.png) | [view](for-principals-360-dark.png) | [view](for-principals-1280-light.png) | [view](for-principals-1280-dark.png) |
| Untuk operator `/untuk-operator` | [view](for-operators-360-light.png) | [view](for-operators-360-dark.png) | [view](for-operators-1280-light.png) | [view](for-operators-1280-dark.png) |
| Untuk pengawas `/untuk-pengawas` | [view](for-supervisors-360-light.png) | [view](for-supervisors-360-dark.png) | [view](for-supervisors-1280-light.png) | [view](for-supervisors-1280-dark.png) |
| SD `/sd` | [view](level-sd-360-light.png) | [view](level-sd-360-dark.png) | [view](level-sd-1280-light.png) | [view](level-sd-1280-dark.png) |
| Madrasah `/madrasah` | [view](level-madrasah-360-light.png) | [view](level-madrasah-360-dark.png) | [view](level-madrasah-1280-light.png) | [view](level-madrasah-1280-dark.png) |
| Tentang `/tentang` | [view](about-360-light.png) | [view](about-360-dark.png) | [view](about-1280-light.png) | [view](about-1280-dark.png) |
| Keamanan `/keamanan` | [view](security-360-light.png) | [view](security-360-dark.png) | [view](security-1280-light.png) | [view](security-1280-dark.png) |
| Kebijakan AI `/kebijakan-ai` | [view](ai-policy-360-light.png) | [view](ai-policy-360-dark.png) | [view](ai-policy-1280-light.png) | [view](ai-policy-1280-dark.png) |
| Bantuan `/bantuan` | [view](help-360-light.png) | [view](help-360-dark.png) | [view](help-1280-light.png) | [view](help-1280-dark.png) |

Interaction shots (full motion allowed): Produk mega menu open ([light](menu-product-1280-light.png),
[dark](menu-product-1280-dark.png)), Perusahaan menu open ([light](menu-company-1280-light.png),
[dark](menu-company-1280-dark.png)), phone menu sheet with the open/close groups ([light](menu-phone-360-light.png),
[dark](menu-phone-360-dark.png)).

Checked by script on the same build: no console errors on any page other than the browser's note that the
Cross-Origin-Opener-Policy header is ignored on plain HTTP (local only); no horizontal scroll at 360 px; keyboard order
skip link → wordmark → Produk → Harga → Sumber → Perusahaan → Masuk → call to action → the hero's buttons; Produk opens
with Enter on its first item, ArrowDown walks Guru → Kepala sekolah → Operator → Pengawas → SD → Madrasah (MI) →
Fitur → "Satu hari mengajar dengan SIGRAK", Esc closes it and returns focus to the trigger. 46 files. Retake when the
public layout changes or brief 009 is installed.
