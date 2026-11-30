# UX-12c screenshots (contact form, demo, price calculator, console inbox)

Taken with Playwright (preinstalled Chromium) against the development server (`node ace serve`, SSR through Vite's module runner), device scale factor 2, light and dark from `prefers-color-scheme`. Page shots emulate reduced motion and are full-page after scrolling once (scroll-in sections in their final state); interaction shots run with full motion. Colours reduced to a 256-colour palette to keep the files small. Demo data (`node ace db:seed`) plus a Support staff account for the inbox; early access off, Turnstile off. File names: `<view>-<width>-<theme>.png`.

| View | 360 light | 360 dark | 1280 light | 1280 dark |
|---|---|---|---|---|
| Kontak `/kontak` | [view](contact-360-light.png) | [view](contact-360-dark.png) | [view](contact-1280-light.png) | [view](contact-1280-dark.png) |
| Kontak, refused fields (summary focused) | — | [view](contact-errors-360-dark.png) | [view](contact-errors-1280-light.png) | — |
| Kontak, sent (result panel focused) | — | [view](contact-sent-360-dark.png) | [view](contact-sent-1280-light.png) | — |
| Demo `/demo`, step 1 (server poster) | [view](demo-360-light.png) | [view](demo-360-dark.png) | [view](demo-1280-light.png) | [view](demo-1280-dark.png) |
| Demo, step 2 Jawab pertanyaan | [view](demo-answer-360-light.png) | — | [view](demo-answer-1280-light.png) | — |
| Demo, step 3 SIGRAK menyusun | [view](demo-build-360-light.png) | — | [view](demo-build-1280-light.png) | — |
| Demo, "Perbaiki bagian ini" working | [view](demo-fixing-360-light.png) | — | [view](demo-fixing-1280-light.png) | — |
| Demo, step 4 after a fix, an edit and Unduh PDF | [view](demo-review-360-light.png) | — | [view](demo-review-1280-light.png) | [view](demo-review-1280-dark.png) |
| Hitung biaya `/harga/hitung` (teacher) | [view](calculator-360-light.png) | [view](calculator-360-dark.png) | [view](calculator-1280-light.png) | [view](calculator-1280-dark.png) |
| Hitung biaya, school with 12 teachers and 3 add-ons | [view](calculator-school-360-light.png) | [view](calculator-school-360-dark.png) | [view](calculator-school-1280-light.png) | [view](calculator-school-1280-dark.png) |
| Hitung biaya, teacher at a subscribing school | — | — | [view](calculator-teacher-school-1280-light.png) | — |
| Hitung biaya, pengawas (no decided price) | — | — | [view](calculator-supervisor-1280-light.png) | — |
| Konsol `admin.…/pesan-kontak` | — | [view](inbox-360-dark.png) | [view](inbox-1280-light.png) | — |
| Konsol, one message | — | [view](inbox-message-360-dark.png) | [view](inbox-message-1280-light.png) | — |
| Konsol, marked answered (toast) | — | — | [view](inbox-message-answered-1280-light.png) | — |

Checked by script on the same server: no console or hydration errors (Vite's own websocket notices in development aside), no horizontal scroll at 360 px, no cookie set on sigrak.com after sending the form, focus moves as described in the task Result (keyboard walk). Retake when the public layout (UX-12b navbar and footer) changes.
