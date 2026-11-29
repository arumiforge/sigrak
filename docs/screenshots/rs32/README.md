# RS-32 screenshots (early access)

The early-access pages of RS-32 (D-498): the public application and invitation pages on `app.`, the waiting list, one application, the decline sheet, the invitation links and the settings in the console, and the free-month banner and Akun page. Playwright (Chromium) on the development server, device scale factor 1, reduced motion on, light and dark from `prefers-color-scheme`. File names: `<view>-<width>-<theme>.png`; long pages are full-page shots.

Data is invented: the demo seed (`node ace db:seed`), plus a few applications and invitations for Kabupaten Kudus written for the shots (names and `contoh.test` addresses are made up; the schools are rows of the NPSN directory copy). Console pages are seen as a Penjualan colleague scoped to Kabupaten Kudus, Pengaturan as the demo owner, the banner and Akun as the demo operator of SD Negeri Contoh 1 (its school given a running free month). The unconfirmed-email banner of the demo operator shows above the early-access banner.

| View | 360 light | 1280 light | Dark |
|---|---|---|---|
| Application, school with a directory NPSN (`/daftar`) | [view](apply-school-360-light.png) | [view](apply-school-1280-light.png) | [360](apply-school-360-dark.png) |
| Application, teacher with the school by NPSN and WhatsApp (`/daftar`, D-502) | [view](apply-teacher-360-light.png) | [view](apply-teacher-1280-light.png) | |
| Invitation link, teacher, limited to Kabupaten Kudus (D-502) | [view](invitation-teacher-360-light.png) | [view](invitation-teacher-1280-light.png) | |
| Result page (`/daftar/terkirim`) | [view](sent-360-light.png) | [view](sent-1280-light.png) | |
| Invitation link, school (`/daftar/undangan/…`) | [view](invitation-school-360-light.png) | [view](invitation-school-1280-light.png) | [360](invitation-school-360-dark.png) |
| Invitation link used, revoked or expired | [view](invitation-unavailable-360-light.png) | [view](invitation-unavailable-1280-light.png) | [360](invitation-unavailable-360-dark.png) |
| Console: Akses awal (waiting list) | [view](console-list-360-light.png) | [view](console-list-1280-light.png) | [1280](console-list-1280-dark.png) |
| Console: one application | [view](console-application-360-light.png) | [view](console-application-1280-light.png) | [1280](console-application-1280-dark.png) |
| Console: decline with a reason (sheet on phones) | [view](console-decline-360-light.png) | [view](console-decline-1280-light.png) | |
| Console: Undangan akses awal | [view](console-invitations-360-light.png) | [view](console-invitations-1280-light.png) | [1280](console-invitations-1280-dark.png) |
| Console: Pengaturan (early access, invitations vs quota, quotas on top) | [view](console-settings-360-light.png) | [view](console-settings-1280-light.png) | |
| Console: Integrasi, Turnstile section (D-502) | [view](console-turnstile-360-light.png) | [view](console-turnstile-1280-light.png) | |
| Console: Pengaturan › Tautan komunitas (D-502) | [view](console-community-links-360-light.png) | [view](console-community-links-1280-light.png) | |
| App: free-month banner (Kalender) | [view](banner-360-light.png) | [view](banner-1280-light.png) | |
| App: Akun (free month, then the trial; "Komunitas SIGRAK" since D-502) | [view](account-360-light.png) | [view](account-1280-light.png) | |

No page scrolled sideways at 360 px. Turnstile is off in development, so the widget does not show.

**D-502 update (2026-11-30).** Retaken in light at 360 and 1280: the school and teacher applications (WhatsApp, the teacher's school by NPSN), the teacher invitation link (region note), the waiting list (masked WhatsApp), one application (full WhatsApp for a decider), Undangan (region picker and "Berlaku di …"), Pengaturan (invitations vs quota), the Turnstile section of Integrasi, Tautan komunitas and Akun as the demo teacher in Kudus. Extra invented data: three applications, three links and five community links (`contoh.test`, made-up numbers `0812-0000-00xx`). The dark shots and the unchanged pages are from RS-32 and do not show the D-502 fields.
