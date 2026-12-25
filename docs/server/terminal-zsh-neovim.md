# Terminal yang nyaman: zsh dan Neovim

Untuk kerja harian di terminal server lewat Bitvise: memeriksa server (`free -h`, `df -h`, `docker ps`), melihat log, menjalankan deploy. Bukan untuk mengedit kode aplikasi; kode dan konfigurasi diubah lewat repo dan PR.

zsh dan Neovim hanya memakai beberapa MB RAM per sesi, jadi tidak memberatkan server.

## Aturan

- Dipasang untuk **akun admin pribadi** ([akun-admin.md](akun-admin.md)), **bukan root**. Shell root tetap bash.
- Skrip (`setup.sh`, `check.sh`, `sigrak-setup.sh`, deploy, backup) tetap berjalan dengan bash karena baris pertamanya `#!/usr/bin/env bash`. Shell yang Anda pakai tidak mengubah perilaku skrip.
- Plugin dari paket Ubuntu (apt), bukan dari `curl | sh`. Oh My Zsh boleh di akun pribadi bila pembaruan otomatisnya dimatikan.
- Neovim dengan konfigurasi minimal, tanpa plugin manager (LazyVim dan sejenisnya hanya di laptop).

## Pasang (sekali, dari akun admin)

```bash
sudo apt install -y zsh zsh-autosuggestions zsh-syntax-highlighting neovim
chsh -s /usr/bin/zsh            # your own account only, never root
```

Isi `~/.zshrc`:

```bash
# history
HISTFILE=~/.zsh_history
HISTSIZE=5000
SAVEHIST=5000
setopt HIST_IGNORE_SPACE HIST_IGNORE_DUPS SHARE_HISTORY INTERACTIVE_COMMENTS

# plugins from Ubuntu packages
source /usr/share/zsh-autosuggestions/zsh-autosuggestions.zsh
source /usr/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh

# prompt with the server label, so nobody types on the wrong server
PROMPT='%F{cyan}[sigrak-1]%f %F{yellow}%n%f %~ %# '

export EDITOR=nvim

# idle logout outside tmux (terminal-safety.md)
[ -z "$TMUX" ] && TMOUT=900

# short commands
alias dps='sudo docker compose ps'
alias dlogs='sudo docker compose logs -f --tail=100'
alias check='sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh'
alias check-app='sudo /opt/apps/sigrak/check-app'
alias deploy='sudo /opt/apps/sigrak/src/deploy/server/deploy.sh'
latest-tag() {
  sudo git -C /opt/apps/sigrak/src pull --quiet --ff-only || return
  sudo git -C /opt/apps/sigrak/src log -1 --format='%H %s' | sed -E 's/^(.{12}).{28}/\1/'
}
# production only (sigrak-1, sigrak-2)
reset-password() {
  [[ -n $1 ]] || { echo 'usage: reset-password <email>' >&2; return 2; }
  sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
    -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
    run --rm web node ace staff:reset-password --email "$1"' _ "$1"
}
reset-2fa() {
  [[ -n $1 ]] || { echo 'usage: reset-2fa <email>' >&2; return 2; }
  sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
    -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
    run --rm web node ace staff:reset-2fa --email "$1"' _ "$1"
}
ops() {
  sudo bash -c 'o=/opt/apps/sigrak/ops d=/opt/apps/sigrak/src/deploy
    f=(-f $d/ops/compose.yaml -f $d/backup/backrest/compose.backrest.yaml)
    [[ -e $o/compose.apps.yaml ]] && f+=(-f $o/compose.apps.yaml)
    [[ -e $o/backrest/config.json ]] && f+=(--profile backup)
    exec docker compose -p sigrak-ops "${f[@]}" --env-file $o/stack.env "$@"' _ "$@"
}
# end of short commands
```

Ganti `[sigrak-1]` dengan label servernya: `[sigrak-2]` untuk VPS cadangan, dan `[sigrak-staging]` untuk VPS staging. Di VPS staging, lewati baris dari `# production only` sampai sebelum `# end of short commands` (`reset-password`, `reset-2fa`, dan `ops`), karena semuanya memakai folder produksi atau `sigrak-ops`, yang tidak ada di VPS staging.

Di server yang sudah berjalan, `~/.zshrc` sudah ada dan tidak pernah ditimpa `sigrak-setup.sh`. Tambahkan perintah yang belum ada dari prompt zsh, bukan dengan menempelkannya ke nvim ([Menambah perintah singkat](#menambah-perintah-singkat)).

`HIST_IGNORE_SPACE`: perintah yang diawali spasi tidak disimpan di riwayat. Pakai ini bila suatu saat terpaksa mengetik sesuatu yang sensitif.

`INTERACTIVE_COMMENTS`: teks setelah `#` di baris perintah dianggap keterangan, sama seperti di bash. Banyak perintah di panduan diberi keterangan di akhir baris, misalnya `free -h   # memory`. Tanpa pilihan ini, zsh membaca keterangan itu sebagai bagian dari perintah. Perintahnya gagal, dan `<` atau `>` di keterangan bisa dibaca sebagai pengalihan berkas, misalnya `zsh: no such file or directory: you`.

Di server yang `~/.zshrc`-nya dibuat sebelum `INTERACTIVE_COMMENTS` ada di blok di atas, nyalakan pilihan ini dari prompt zsh:

```bash
grep -qiE '^[^#]*interactive_?comments' ~/.zshrc || echo 'setopt INTERACTIVE_COMMENTS' >> ~/.zshrc
source ~/.zshrc
```

Baris pertama hanya menambahkan `setopt INTERACTIVE_COMMENTS` di akhir `~/.zshrc` bila belum ada, jadi aman dijalankan lebih dari sekali. Periksa dengan `setopt | grep interactivecomments`: jawabannya `interactivecomments`. Lakukan di setiap server, karena setiap server punya `~/.zshrc` sendiri.

Konfigurasi Neovim minimal, `~/.config/nvim/init.lua`:

```lua
vim.opt.number = true
vim.opt.mouse = "a"
vim.opt.expandtab = true
vim.opt.shiftwidth = 2
vim.opt.undofile = false
vim.opt.swapfile = false
```

Keluar, lalu login lagi lewat Bitvise: prompt zsh langsung muncul.

## Bitvise

- Tab **Terminal**: emulasi `xterm-256color`, encoding **UTF-8**.
- Hindari tema prompt yang butuh "Nerd Font" (ikon khusus): terminal Bitvise tidak selalu menampilkannya.
- Ingin tampilan lebih bagus? Buka terminal lewat **Windows Terminal** dengan kunci yang sama (`ssh -p <port> arumi@<address>`), dan tetap pakai Bitvise untuk SFTP dan tunnel.

## Oh My Zsh (opsional, akun pribadi saja)

Bila ingin memakainya, pasang dari akun admin (bukan root), lalu matikan pembaruan otomatis di `~/.zshrc`:

```bash
zstyle ':omz:update' mode disabled
```

Pilih tema sederhana (misalnya `robbyrussell`) dan sedikit plugin (`git`, `docker`). Perbarui secara manual sesekali.

## Contoh kerja harian

```bash
free -h                     # memory
df -h                       # disk
dc ps                       # SIGRAK containers and their health
dc logs -f --tail=100 web   # follow the web logs
check                       # server check (base/check.sh), expect S9
tmux new -A -s deploy
latest-tag                  # pull the repo, print the newest tag and its title
deploy production <tag>     # only once the Actions Image run of that commit is green
```

Fungsi `dc` tidak ada di `~/.zshrc`: tempel dulu barisnya dari [compose-and-processes.md](compose-and-processes.md#satu-file-compose-dua-lingkungan) di setiap terminal baru. `dps` dan `dlogs` tidak bisa dipakai untuk SIGRAK, karena keduanya hanya membaca `compose.yaml` di folder tempat Anda berada, sedangkan folder produksi hanya bisa dibuka root. Pakai keduanya untuk aplikasi lain yang foldernya bisa Anda buka.

Deploy dan pekerjaan panjang selalu di dalam tmux ([terminal-safety.md](terminal-safety.md)).

## Perintah singkat

Perintah di blok `# short commands`, dan yang kemudian ditambahkan di akhir `~/.zshrc`, menjalankan perintah panjang yang sama persis dengan yang tertulis di panduan, hanya lebih pendek diketik. Semuanya sudah membawa `sudo`, jadi jangan tulis `sudo` lagi di depannya.

| Perintah singkat | Sama dengan | Panduan |
|---|---|---|
| `check` | `sudo bash /opt/apps/sigrak/src/deploy/server/base/check.sh` | [server-setup-flow.md](server-setup-flow.md) |
| `check-app` | `sudo /opt/apps/sigrak/check-app` | [server-setup-flow.md](server-setup-flow.md) |
| `deploy production <tag>`, `deploy production --rollback` | `sudo /opt/apps/sigrak/src/deploy/server/deploy.sh production …` (di VPS staging: `staging`) | [compose-and-processes.md](compose-and-processes.md#deploy) |
| `latest-tag` | `sudo git -C /opt/apps/sigrak/src pull --ff-only`, lalu tag dan judul commit terbaru | [panduan-sigrak-1.md](panduan-sigrak-1.md#memasang-versi-baru-setelah-ada-merge) |
| `reset-password <email>` | `staff:reset-password --email <email>` di produksi | [panduan-sigrak-1.md](panduan-sigrak-1.md#pemilik-lupa-kata-sandi-atau-kehilangan-authenticator) |
| `reset-2fa <email>` | `staff:reset-2fa --email <email>` di produksi | [panduan-sigrak-1.md](panduan-sigrak-1.md#pemilik-lupa-kata-sandi-atau-kehilangan-authenticator) |
| `ops <perintah compose>` | `sudo docker compose -p sigrak-ops -f …/ops/compose.yaml -f …/backup/backrest/compose.backrest.yaml …`, di produksi | [pemantauan.md](pemantauan.md#perintah-ops) |

`latest-tag` menulis satu baris, misalnya `b8059475da4f feat(staff): …`. Tag adalah 12 karakter pertama commit `main` terbaru, sama dengan tag image `ghcr.io/arumiforge/sigrak:<tag>`. Deploy tag itu hanya setelah run *Image* untuk commit itu berwarna hijau di tab Actions GitHub. Sebelum itu, image-nya belum ada di GHCR dan `deploy.sh` berhenti dengan `cannot pull`.

`reset-password` dan `reset-2fa` tanpa email hanya menulis `usage: …` dan tidak menjalankan apa pun.

### Melihat semua perintah singkat

```bash
alias                                        # every alias: dps, dlogs, check, check-app, deploy
grep -E '^(alias |[a-z0-9-]+\(\))' ~/.zshrc    # every alias and function in the file
which reset-password                         # what one short command runs
```

`alias` hanya menampilkan alias. `latest-tag`, `reset-password`, `reset-2fa`, dan `ops` adalah fungsi, karena menerima email, menjalankan dua langkah, atau memilih berkas compose. Perintah `grep` menampilkan baris pertama setiap alias dan fungsi di seluruh `~/.zshrc`, termasuk yang ditambahkan di akhir file, jadi tidak bergantung pada penanda `# end of short commands`. Isi lengkap satu perintah terlihat dengan `which <nama>`.

### Menambah perintah singkat

Ketik atau tempel di prompt zsh, bukan di nvim. Contoh ini menambahkan empat perintah dari blok di atas ke server yang `~/.zshrc`-nya masih berisi `dps`, `dlogs`, `check`, dan `check-app` saja:

```bash
cat >> ~/.zshrc <<'EOF'
alias deploy='sudo /opt/apps/sigrak/src/deploy/server/deploy.sh'
latest-tag() {
  sudo git -C /opt/apps/sigrak/src pull --quiet --ff-only || return
  sudo git -C /opt/apps/sigrak/src log -1 --format='%H %s' | sed -E 's/^(.{12}).{28}/\1/'
}
# production only (sigrak-1, sigrak-2)
reset-password() {
  [[ -n $1 ]] || { echo 'usage: reset-password <email>' >&2; return 2; }
  sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
    -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
    run --rm web node ace staff:reset-password --email "$1"' _ "$1"
}
reset-2fa() {
  [[ -n $1 ]] || { echo 'usage: reset-2fa <email>' >&2; return 2; }
  sudo bash -c 'cd /opt/apps/sigrak/production && docker compose \
    -p sigrak-production -f deploy/compose.yaml --env-file stack.env \
    run --rm web node ace staff:reset-2fa --email "$1"' _ "$1"
}
EOF
source ~/.zshrc
type reset-password
```

`type reset-password` harus menjawab `reset-password is a shell function from /home/<akun Anda>/.zshrc`.

- Semua baris di antara `cat` dan `EOF` ditambahkan apa adanya ke akhir `~/.zshrc`. Karena `'EOF'` diberi tanda kutip, `$1` dan `\` tidak diubah oleh shell.
- `EOF` penutup harus sendirian di barisnya, tanpa spasi di depan.
- Jalankan sekali saja. Bila dijalankan dua kali, barisnya tertulis dua kali.
- Sebelum menambah, pastikan namanya belum dipakai: `type <nama>` harus menjawab `<nama> not found`. Lewati perintah yang sudah ada.
- Untuk perintah lain, ganti isi di antara `cat` dan `EOF`.
- Baris baru berada di akhir file, di luar blok `# short commands`. Itu tidak apa-apa: perintah `grep` di atas tetap menemukannya.

Bila tempelan ke nvim sudah merusak `~/.zshrc` (baris yang tiba-tiba diawali `#`), hapus dulu semua baris hasil tempelan itu di nvim: kursor di baris pertama, tekan `V`, turun ke baris terakhir, tekan `d`, lalu `:wq`. Setelah itu, tambahkan lagi dengan cara di atas.

### Mengubah atau menghapus

1. Buka `~/.zshrc` dengan `nvim ~/.zshrc`. File ini milik akun Anda, jadi tanpa `sudo`.
2. Ubah barisnya:
   - mengganti nama: ubah nama sebelum `=` (alias) atau sebelum `()` (fungsi);
   - mengubah isi: ubah teks di dalam tanda kutip (alias) atau di antara `{` dan `}` (fungsi);
   - menghapus: hapus barisnya; untuk fungsi, dari baris nama sampai `}`.
3. Simpan, lalu muat ulang dengan `source ~/.zshrc`.

Untuk perubahan yang lebih dari beberapa kata, hapus perintah lama di nvim, lalu tambahkan versi barunya dengan `cat >> ~/.zshrc`. Bila tetap ingin menempel di nvim, ketik `:set paste` sebelum menempel dan `:set nopaste` sesudahnya. Tanpa itu, nvim menambah indentasi dan meneruskan `#` dari baris komentar ke baris-baris berikutnya; periksa bahwa tidak ada baris yang tiba-tiba diawali `#`.

`source ~/.zshrc` tidak menghapus perintah yang barisnya sudah dihapus atau namanya sudah diganti. Perintah lama itu tetap ada sampai terminal ditutup. Untuk menghapusnya dari terminal yang sedang terbuka, pakai `unalias <nama>` untuk alias atau `unfunction <nama>` untuk fungsi.

Setiap server punya `~/.zshrc` sendiri, jadi ubah di setiap server yang memakainya.

## Otomatis dari sigrak-setup.sh

`sigrak-setup.sh` dengan `ADMIN_USER=<nama akun>` memasang paket di atas dan menulis `~/.zshrc` serta `init.lua` untuk akun admin, dengan label server yang benar. Isi `~/.zshrc` sama dengan blok di [Pasang](#pasang-sekali-dari-akun-admin), termasuk semua perintah singkat. Di VPS staging, baris dari `# production only` sampai sebelum `# end of short commands` tidak ikut ditulis.

File itu hanya ditulis bila belum ada, jadi server yang sudah berjalan tidak ikut berubah. Di server itu, tambahkan perintah yang belum ada dari prompt zsh ([Menambah perintah singkat](#menambah-perintah-singkat); `ops`: [pemantauan.md](pemantauan.md#perintah-ops)), dan nyalakan `INTERACTIVE_COMMENTS` seperti di [Pasang](#pasang-sekali-dari-akun-admin).
