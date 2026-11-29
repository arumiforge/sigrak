---
name: sigrak-web
description: Baseline rules for SIGRAK as a web app — security headers, cookies, CSRF, passwords and rate limits, 2FA, permission and ownership checks, safe uploads, UU PDP personal data (masking, retention, logs, staging), audit log, Indonesian identity fields (NIK, KK, NISN, NPSN, NSM, names, addresses, phones, WhatsApp, time zones), performance on current devices (supported browsers, Web Vitals targets), health checks, closed staging, minimum tests, required public pages, share previews, printing, offline resilience. Use when adding a feature that touches any of these, or reviewing a PR.
---

# Web baseline

> Copied from Fondasi `.claude/skills/fondasi-web`@`fe88569` (D-490). SIGRAK's own copy: SIGRAK may adapt it.
> SIGRAK changes: SIGRAK paths and decisions; a modern-device performance baseline instead of low-end phones (D-501). SIGRAK's `D-…` decisions win over `F-…` rules where they differ.

Read `docs/fondasi/web-baseline.md` (sections 1–12, incl. rich pages that work before decoration loads with skeletons,
printing on A4/F4, unique QR designs, visitor statistics; detailed student data: `docs/fondasi/school-data.md`;
school administration features: `docs/fondasi/school-admin.md`) and `docs/fondasi/assets.md` (minified served copies,
versioned assets) and apply the sections the change touches, with `docs/fondasi/conventions.md` (Indonesian for
everything users see, exports; D-149, D-150) and `docs/fondasi/ui.md` (design).

SIGRAK specifics that win over the copy: rate limits per account, IP limits only as loose flood brakes (D-479);
forward-only migrations (D-085); row-level security as the second tenancy wall and the app login as the default
connection (D-429, D-489); school chatbot data under the agreement (D-394); performance follows the modern-device
baseline in `docs/fondasi/web-baseline.md` §6 (D-501, D-392): the last two versions of evergreen browsers and current
Android/iOS, measured on a current mid-range phone and laptop (LCP ≤ 2.5 s, INP ≤ 200 ms phone / ≤ 100 ms laptop,
CLS ≤ 0.1, smooth 60 fps motion); sophistication first, no limits "for old devices", but every target measured. PR review: name the sections checked in
the PR body.
