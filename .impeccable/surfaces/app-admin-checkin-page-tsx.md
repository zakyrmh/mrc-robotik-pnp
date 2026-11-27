---
version: 1
slug: "app-admin-checkin-page-tsx"
primary_target: "app/admin/checkin/page.tsx"
related_targets: ["components/admin/checkin-preview.tsx"]
---

# Surface brief — /admin/checkin (Presensi Hari-H)

- **Mode:** Operate. Petugas meja registrasi menyelesaikan tugas berulang dengan cepat; konsistensi, keterbacaan, dan pola yang sudah dikenal mengalahkan ekspresi.
- **Audience & job:** Operator `CHECKIN_DESK` di Gedung PKM PNP, berdiri, sering memakai tablet, memproses antrean tim dengan target ≤ 90 detik per tim.
- **Action:** Pindai/cari tim → catat kehadiran fisik per personil → serahkan kokarde (bisa diwakilkan) → cetak lembar presensi basah per hari/kategori.
- **Proof/content:** Data simulasi tim MRC XI; status `VERIFIED`/`DISQUALIFIED`; payload QR `MRC11-TEAM-[KODE]`; stempel WIB; label "Preview · Data simulasi".
- **Constraints:** Pratinjau lokal (guard `MRC_ADMIN_PREVIEW=1` di server, 404 di produksi); tanpa dependensi baru; tanpa `framer-motion`; Light Mode Only; tanpa `dark:*`; `tabular-nums` untuk kode/jam/angka; tidak ada API atau kamera sungguhan.
- **Must stay untouched:** `AdminSidebar` selain membuka item `Presensi hari-H`, `AdminPreviewShell`, token `app/globals.css`, `DESIGN.md`, dan empat halaman admin lain.
- **Memorable moment:** Satu baris anggota memuat dua status yang sengaja tidak saling menyimpulkan — kokarde sudah diambil Ketua, tetapi anggota itu masih "Belum hadir".

## Direction contract

THESIS: Meja registrasi hari-H bukan dashboard metrik, melainkan bench dua tangan: pemindaian di kiri, keputusan per-orang di kanan. Menolak templat hero-metric dan kartu statistik seragam dengan membiarkan dua fakta berbeda (hadir fisik / kokarde diserahkan) hidup berdampingan pada satu baris anggota, tanpa pernah saling menyimpulkan.

OWN-WORLD: Kanvas `#f8fafc`, panel `#ffffff` berborder 1px `#e5e7eb` radius 10px, teks `#1f2937`, Navy Soft `#3b5b84` untuk aksi, sukses `#15803d`/`#dcfce7`, peringatan `#b45309`/`#fef3c7`, opt-out `#b91c1c`/`#fee2e2`. Plus Jakarta Sans untuk judul, Inter untuk UI, `ui-monospace tabular-nums` untuk kode tim dan jam. Ikon lucide 16/20/24, sudut tumpul, bayangan ber-offset lembut.

STORY: Petugas memindai atau mencari kode tim, melihat siapa yang benar-benar hadir dan siapa yang kokardenya sudah diambil (bisa diwakilkan), lalu mencetak lembar presensi basah per hari. Ia paham bahwa kokarde yang diwakilkan bukan kehadiran, bahwa pembina multi-tim tidak boleh menerima kokarde kedua, dan bahwa opt-out promosi menuntut stiker merah sebelum kokarde diserahkan.

FIRST VIEWPORT: Header "Preview · Data simulasi", H1 "Presensi Hari-H", badge role CHECKIN_DESK. Di bawahnya grid dua kolom pada `xl`: kiri panel pemindai dengan bingkai reticle geometris dan input kode manual; kanan panel detail tim berisi identitas tim, daftar anggota dengan dua status per baris, pemilih penerima kokarde, dan dua tombol aksi terpisah. Aksi utama "Catat Hadir Fisik" dan "Serahkan Kokarde" duduk tepat di bawah daftar anggota; rekap per hari dan tombol cetak menutup halaman. Tidak ada kicker, tidak ada kartu metrik di atas lipatan.

FORM: Ekstensi dari world admin incumbent, bukan world baru. `seed: none (pinned)` — komposisi dipin seluruhnya oleh "Layar Scanner Presensi Meja Registrasi (`/admin/checkin`)" (`docs/05-ui-ux/wireframes.md` §4) dan "Check-in Desk Hari-H (`/admin/checkin`)" (`DESIGN.md` §8.7). Tanpa concept-seed, tanpa comp: surface Operate dibangun code-led.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
