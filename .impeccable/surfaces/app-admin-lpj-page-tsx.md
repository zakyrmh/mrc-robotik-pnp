---
version: 1
slug: "app-admin-lpj-page-tsx"
primary_target: "app/admin/lpj/page.tsx"
related_targets: ["components/admin/lpj-preview.tsx","lib/admin-lpj.ts"]
---

# Surface brief — /admin/lpj (Rekap LPJ & Presensi)

- **Mode:** Operate. Sekretariat/panitia menyusun arsip pertanggungjawaban yang harus cocok dengan data digital; keterbacaan angka, konsistensi dengan back-office, dan bukti tanpa duplikasi mengalahkan ekspresi.
- **Audience & job:** Sekretariat / Panitia (`SUPER_ADMIN`) pasca hari-H di Gedung PKM PNP, merekap presensi dan konsumsi, menerbitkan lembar tanda tangan basah, dan mengekspor LPJ ke kampus.
- **Action:** Pilih hari lomba → baca matriks presensi per Jadwal × Kategori → baca Rekap Konsumsi LO (satu identitas fisik = satu jatah) → pilih Jadwal × Kategori → cetak lembar presensi basah lewat `window.print()` → unduh rekap penuh CSV/Excel.
- **Proof/content:** Turunan `data/admin-checkin-preview.ts` (kode tim, kategori, `attendedAt`, `badgeDeliveredAt`, `promoOptOut`, `sharedBadgeTeam`); deduplikasi kanonik nyata `Ahmad Fauzi, S.Pd.` pada dua tim; `daySchedules` 6–7 Maret 2027; nomor register `MRCXI/LPJ/H{1|2}/{KODE}/____`; label "Preview · Data simulasi".
- **Constraints:** Pratinjau lokal (guard `MRC_ADMIN_PREVIEW=1` di server, 404 di produksi); tanpa dependensi baru (ekspor memakai `formatRegistrationCsv` + `write-excel-file/browser` yang sudah ada); tanpa `jsPDF`, tanpa `framer-motion`; Light Mode Only; tanpa `dark:*`; `tabular-nums` untuk kode/angka; tanpa SSO/RLS/API/unggahan pindaian. Lembar cetak tetap mounted (`hidden print:block`) dan diturunkan dari state yang sudah terkomit agar `window.print()` tidak balap React.
- **Must stay untouched:** `AdminSidebar` selain membuka item `Rekap LPJ`, `AdminPreviewShell` selain menambah union `currentPath`, token `app/globals.css` selain menambah `#lpj` ke `@media print`, `DESIGN.md`, `PRODUCT.md`, dan enam halaman admin lain.
- **Memorable moment:** Baris "Duplikasi dicegah" tidak pernah nol — satu pembina yang terdaftar di dua tim dicoret dari jatah konsumsi, dan coretan itu ikut tercetak di lembar tanda tangan basah, sehingga dokumen fisik membuktikan aturan BG-03, bukan sekadar mengklaimnya.
- **Unresolved decisions:** Tidak ada. Cakupan dipin "Lengkap sesuai dokumen"; generator PDF dipin "Cetak via browser" tanpa jsPDF.

## Direction contract

THESIS: Halaman ini bukan sekadar tabel yang bisa diunduh, melainkan bukti akuntabilitas bahwa satu identitas fisik hanya memperoleh satu jatah konsumsi dan satu kokarde. Menolak templat "kartu metrik generik + tombol unduh" dengan membuat duplikasi kanonik terlihat, terhitung per Jadwal × Kategori, dan ikut tercetak pada lembar tanda tangan basah.

OWN-WORLD: Kanvas `#f8fafc`, panel `#ffffff` berborder 1px `#e5e7eb` radius 10px, teks `#1f2937`, Navy Soft `#3b5b84` untuk aksi, sukses `#15803d`/`#dcfce7`, peringatan `#b45309`/`#fef3c7`, informasi `#0369a1`/`#e0f2fe`, bahaya `#b91c1c`/`#fee2e2`. Plus Jakarta Sans untuk judul, Inter untuk UI, `ui-monospace tabular-nums` untuk kode tim, nomor register, dan angka rekap. Ikon lucide 12/16/20, sudut tumpul, bayangan ber-offset lembut, tabel berborder tipis tanpa zebra.

STORY: Sekretariat memilih hari lomba, membaca matriks presensi per kategori, lalu matriks Rekap Konsumsi LO yang memperlihatkan baris personil mentah, identitas kanonik unik, dan selisih duplikasi yang dicegah. Ia melihat nama pembina multi-tim dihitung satu jatah saja, memilih Jadwal × Kategori, mencetak lembar presensi bernomor register untuk tanda tangan basah, dan mengekspor seluruh baris rekap ke CSV/Excel untuk LPJ kampus.

FIRST VIEWPORT: Header "Preview · Data simulasi", H1 "Rekap LPJ", badge role SUPER_ADMIN. Tepat di bawahnya strip empat angka — Tim terdaftar, Personil (baris), Identitas kanonik, Duplikasi dicegah — dengan angka terakhir disorot hijau sebagai tesis. Lalu tab Hari 1 / Hari 2, tabel Rekap presensi per kategori (Jadwal × Kategori), tabel Rekap Konsumsi LO dengan kolom jatah, dan panel "Generator & ekspor" berisi pemilih Jadwal × Kategori serta tombol Cetak / Unduh CSV / Unduh Excel. Tidak ada kicker, hero, atau kartu promosi di atas lipatan.

FORM: Ekstensi dari world admin incumbent, bukan world baru. `seed: none (pinned)` — komposisi dipin seluruhnya oleh baris "`/admin/lpj` · Rekap LPJ & Presensi · Sekretariat / Panitia · SUPER_ADMIN · Client-side PDF Generator (Jadwal x Kategori), Export CSV/Excel" (`docs/05-ui-ux/sitemap.md` §2) dan "Cetak/Ekspor LPJ Client-Side … Lembar Presensi LPJ Tanda Tangan Basah dan Rekap Konsumsi LO per hari/kategori" (`DESIGN.md` §8.7), diperkuat BRD BG-03/BG-04 dan TC-PER-002. Tanpa concept-seed, tanpa comp: surface Operate dibangun code-led.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
