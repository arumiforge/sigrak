# Reference: Spensada source snapshot

This folder is a **read-only snapshot** of the code Spensada had built when
the pack was made (FASE-00 to part of FASE-03; see `../04-implementation-status.md`).
It is included so the target repo never needs access to the Spensada
repository.

**Do not copy it into the target repo.** It is written for another stack
(PHP / CodeIgniter 4 / MySQL / server-rendered HTML with vanilla JS). Use it
to:

- check the exact behavior and edge cases behind the algorithms described in
  `04-implementation-status.md` §3;
- reuse **test cases** (inputs and expected outputs) as acceptance tests in
  the target stack;
- reuse **data** that does not depend on the stack (format test cases,
  common-password list, Indonesian messages).

Paths in "Spensada reference:" lines of `04-implementation-status.md` point
into this folder.

## What is where

| Folder | Content |
|---|---|
| `app/Services/` | Business logic: accounts, login, password rules, rights and data scope (`Akun/`), school, school years, classes, students, placement, extra attributes, logs (`MasterData/`), files, images, spreadsheets, temporary uploads (`Berkas/`), clock, locks, transactions, system check (`Sistem/`). |
| `app/Config/HakAkses.php` | The rights map: every `HA-*` right with the roles and data scope that hold it. |
| `app/Config/Label.php`, `Menu.php` | Indonesian screen labels; panel menu with rights per entry. |
| `app/Helpers/format_helper.php` | Indonesian formats for dates, times, numbers, money, percent, WA numbers. |
| `app/Language/id/` | Indonesian validation and error messages. |
| `app/ThirdParty/password-umum/` | Common-password list (SecLists, with its license) used by the password rule. |
| `app/Database/Migrations/` | Table definitions built so far (accounts, settings, logs, school years, classes, students, placement, attributes). Read with docs/06. |
| `app/Controllers/`, `app/Views/`, `app/Filters/` | Pages, forms and request filters. Stack-specific; mostly useful for screen text. |
| `public/aset/js/` | Browser modules: the shared formatter (`format.js`), live student search, password field, photo preview, copy button. |
| `tests/kasus/format.json` | **Shared format test cases.** Both the server formatter and the browser formatter must pass them. Directly reusable. |
| `tests/unit/`, `tests/database/`, `tests/js/` | Unit, database and browser tests. Test names carry AC IDs from docs/04. |
| `tests/volume/buat-file-volume.php` | Generator for the 1,000-student import file and photos used by the volume test (L03-06). |

## Map from portable logic to files

| Logic (`04` §3) | Main source | Tests |
|---|---|---|
| Indonesian formatting | `app/Helpers/format_helper.php`, `public/aset/js/format.js` | `tests/kasus/format.json`, `tests/unit/FormatHelperTest.php`, `tests/unit/FormatCasesTest.php`, `tests/js/format.test.js` |
| Password rules | `app/Services/Akun/GantiPassword.php`, `Kredensial.php` | `tests/unit/AturanPasswordTest.php`, `tests/database/GantiPasswordTest.php` |
| Login limits | `app/Services/Akun/Login.php`, `PercobaanLogin.php` | `tests/database/LoginTest.php`, `tests/database/LoginSiswaTest.php` |
| Rights and data scope | `app/Config/HakAkses.php`, `app/Services/Akun/HakAkses.php`, `Peran.php` | `tests/unit/HakAksesTest.php`, `tests/database/MasterDataDasarTest.php`, `tests/database/MenuPanelTest.php` |
| Safe concurrent edits | `app/Services/Sistem/Transaction.php`, `NamedLock.php` | `tests/database/TransactionTest.php`, `tests/database/NamedLockTest.php` |
| School identity and logo | `app/Services/MasterData/IdentitasSekolah.php` | `tests/database/SekolahTest.php` |
| Students, active periods, search | `app/Services/MasterData/Siswa.php`, `DaftarSiswa.php` | `tests/database/SiswaTest.php`, `tests/js/cari-siswa.test.js` |
| Placement | `app/Services/MasterData/Penempatan.php` | `tests/database/PenempatanTest.php` |
| School years, classes, attributes | `app/Services/MasterData/TahunAjaran.php`, `Rombel.php`, `AtributSiswa.php` | `tests/database/TahunAjaranTest.php`, `RombelTest.php`, `AtributSiswaTest.php` |
| Student accounts and slips | `app/Services/Akun/AkunSiswa.php` | `tests/database/AkunSiswaTest.php` |
| Staff accounts and usernames | `app/Services/Akun/AkunStaf.php`, `Username.php` | `tests/database/AkunStafTest.php` |
| Spreadsheet import reader | `app/Services/Berkas/Tabel.php` | `tests/unit/TabelTest.php` |
| Temporary uploads | `app/Services/Berkas/BerkasSementara.php` | `tests/unit/BerkasSementaraTest.php` |
| Photo pipeline | `app/Services/Berkas/Gambar.php`, `app/Services/MasterData/FotoSiswa.php` | `tests/unit/BerkasTest.php`, `tests/unit/FotoOrientasiTest.php`, `tests/database/SiswaFotoTest.php` |
| Activity and student data logs | `app/Services/Akun/LogAktivitas.php`, `app/Services/MasterData/LogDataSiswa.php` | `tests/database/LogAktivitasPageTest.php`, `tests/database/LogDataSiswaPageTest.php` |
