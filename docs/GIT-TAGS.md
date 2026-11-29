# Tag versi RbxDaily

Penomoran mengikuti Semantic Versioning (`vMAJOR.MINOR.PATCH`). `v1.0.0`
adalah rilis publik pertama (situs sudah di-deploy).

## 1. Daftar tag

| Tag      | Commit / titik                     | Isi                                                    | Status                   |
| -------- | ---------------------------------- | ------------------------------------------------------ | ------------------------ |
| `v0.1.0` | `0954ffa`                          | Tracker absensi, reward pribadi, dashboard             | sudah ada                |
| `v0.2.0` | `e55cb4a`                          | Tema terang/gelap, target Robux pribadi                | sudah ada                |
| `v0.3.0` | `1ca677a`                          | Sidebar, navbar, panel admin                           | sudah ada                |
| `v0.4.0` | `31ce0bf`                          | Ikon, tombol skeuomorphic, dialog HeroUI               | sudah ada                |
| `v0.5.0` | `5869d7b`                          | Validasi link, laporan map, verifikasi admin           | sudah ada                |
| `v0.6.0` | `47d767a`                          | Footer, tampil password, perbaikan form                | sudah ada                |
| `v0.7.0` | `7827ac3`                          | SEO, font Inter, siap deploy                           | sudah ada                |
| `v0.7.1` | `7e636b7`                          | Perbaikan word wrap                                    | cek: `git tag -l v0.7.1` |
| `v0.8.0` | commit docs saat itu               | Aturan reset, isi mundur, badge, fase map, ikon iPhone | sudah ada                |
| `v0.9.0` | commit ring fokus (bagian 3)       | Perbaikan focus ring                                   | **belum**                |
| `v1.0.0` | commit docs terakhir (bagian 4)    | Rilis publik pertama                                   | sudah ada                |
| `v1.0.1` | commit perbaikan iPhone (bagian 6) | Perbaikan zoom otomatis dan kolom tanggal              | **belum**                |

Cek apa saja yang sudah ada di tag `v0.8.0` (agar changelog akurat):

```powershell
git tag -n                                               # semua tag
git cat-file -e v0.8.0:public/apple-touch-icon.png; $LASTEXITCODE   # 0 = ikon iPhone sudah masuk
git show v0.8.0:actions/admin.ts | Select-String parentMapId        # ada hasil = fase map sudah masuk
```

Jika fase map atau ikon iPhone ternyata belum masuk `v0.8.0`, pindahkan barisnya
di `CHANGELOG.md` dari bagian 0.8.0 ke 0.9.0.

## 2. Mulai dari kondisi bersih

```powershell
git status
git log --oneline -n 5 --decorate
```

Yang belum di-commit saat ini: perbaikan ring (`lib/ui.ts`, `app/globals.css`)
dan seluruh perubahan v1.0.0. Keduanya dipisah supaya tag `v0.9.0` hanya berisi
perbaikan ring.

## 3. Commit dan tag v0.9.0 (perbaikan ring)

```powershell
git add lib/ui.ts app/globals.css
git commit -m "fix(ui): draw one uniform focus ring and neutralize the library ring" -m "HeroUI draws its own thick focus ring through Tailwind ring variables, which shadow-none does not reset. One global rule keyed on field-ring classes now draws a 2px outline with a 2px offset on every field."

git tag -a v0.9.0 HEAD -m "v0.9.0 - Perbaikan focus ring seragam"
```

## 4. Commit dan tag v1.0.0

Urutan di bawah menjaga tiap commit tetap bisa di-build.

```powershell
# 1. Admin: durasi bebas 1-60 hari, pesan galat dalam dialog, kembali ke daftar
git add actions/admin.ts actions/rewards.ts components/admin-map-edit-form.tsx components/admin-map-new-form.tsx app/admin/maps/page.tsx
git commit -m "fix(admin): accept durations from 1 to 60 days, show save errors in a dialog, and return to the list after saving" -m "Maps such as a 15-day event could not be saved because durations were limited to 7, 14, and 30."

# 2. Tombol Buka di Roblox + memuat data halaman detail secara paralel
git add lib/roblox.ts ':(literal)app/(public)/maps/[slug]/page.tsx'
git commit -m "feat(maps): add an Open in Roblox button that only trusts roblox.com links" -m "Detail page data (map, session, profile, tracker, rewards) is loaded in parallel stages."

# 3. Ikon panah dan garis hero di tema terang
git add components/dashboard-client.tsx components/map-card.tsx 'app/(public)/page.tsx' app/admin/users/page.tsx
git commit -m "style(ui): use arrow icons instead of text arrows and keep the hero divider visible in light theme"

# 4. Kecepatan check-in
git add actions/attendance.ts components/attendance-client.tsx vercel.json
git commit -m "perf(attendance): run independent queries together, relax transaction limits, and show progress on buttons" -m "Pins Vercel functions to hnd1 (Tokyo) to match the Supabase region."

# 5. Font SF Pro
git add app/layout.tsx public/fonts
git commit -m "feat(font): switch to SF Pro through next/font/local"

# 6. Dokumentasi
git add CHANGELOG.md docs/GIT-TAGS.md
git commit -m "docs: update changelog and tag guide for v0.9.0 and v1.0.0"

git tag -a v1.0.0 HEAD -m "v1.0.0 - Rilis publik pertama"
```

Catatan: `git add public/fonts` hanya bila berkas font memang ingin masuk repo
(lihat catatan lisensi di `docs/PATCH-FONT-SFPRO.md`).

## 5. Kirim ke GitHub dan buat rilis

```powershell
git push origin main
git push origin --tags
git tag -n          # pastikan v0.9.0 dan v1.0.0 muncul
```

Di GitHub: **Releases**, **Draft a new release**, pilih tag, tempel catatan dari
`CHANGELOG.md`. Centang **Set as a pre-release** untuk tag `0.x`; **jangan**
untuk `v1.0.0`.

Jika salah titik tag: `git tag -d v1.0.0`, lalu `git push origin :refs/tags/v1.0.0`,
dan buat ulang di commit yang benar.

Rilis berikutnya: `npm version patch -m "chore(release): %s"` (atau `minor`),
lalu `git push origin main --follow-tags`.

## 6. Perbaikan kecil: v1.0.1

Perbaikan kecil tanpa fitur baru, jadi naik PATCH (`1.0.0` menjadi `1.0.1`).

```powershell
git add app/globals.css lib/ui.ts components/attendance-client.tsx
git commit -m "fix(mobile): stop iOS input auto-zoom and size the date field like other fields" -m "iOS Safari zooms into inputs with a font size below 16px, which also hid Select popovers while zoomed. Fields use 16px on touch devices and narrow screens. The datetime-local field gets explicit height, width, and alignment."

git add CHANGELOG.md docs/GIT-TAGS.md
git commit -m "docs: update changelog and tag guide for v1.0.1"

git tag -a v1.0.1 HEAD -m "v1.0.1 - Perbaikan zoom otomatis dan kolom tanggal di iPhone"

git push origin main
git push origin --tags
git tag -n          # pastikan v1.0.1 muncul
```

Di GitHub, rilis `v1.0.1` **tidak** dicentang pre-release. Catatannya ambil dari
bagian `[1.0.1]` di `CHANGELOG.md`.
