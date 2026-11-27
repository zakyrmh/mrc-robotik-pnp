---
version: 1
slug: "app-admin-diskualifikasi-page-tsx"
primary_target: "app/admin/diskualifikasi/page.tsx"
related_targets: ["components/admin/diskualifikasi-preview.tsx"]
---

# Surface brief — /admin/diskualifikasi (Diskualifikasi / Berita Acara Juri)

- **Mode:** Operate. Juri/Super Admin menyelesaikan keputusan berat yang mengikat; keterbacaan, konsistensi dengan back-office, dan pencegahan putusan tanpa bukti mengalahkan ekspresi.
- **Audience & job:** Juri / Super Admin (`SUPER_ADMIN`) di meja Penanggung Jawab Lomba saat hari-H, menerbitkan Berita Acara Diskualifikasi dan mengunci status tim.
- **Action:** Cari tim → isi Form Berita Acara (klasifikasi pelanggaran, pertimbangan juri, unggah bukti, komite sanksi ≥3, hak klarifikasi, deklarasi konflik kepentingan) → lewati gerbang "Syarat sah putusan" → kunci `DISQUALIFIED` permanen → arsip & cetak lembar tanda tangan basah.
- **Proof/content:** Data simulasi tim MRC XI; `documentStatuses`; 5 klasifikasi pelanggaran POL-ENF §5; 4 peran komite BR-07; jendela keberatan `[DRAF — 60 MENIT]`; nomor register `MRCXI/BA/2027/___`; stempel WIB; label "Preview · Data simulasi".
- **Constraints:** Pratinjau lokal (guard `MRC_ADMIN_PREVIEW=1` di server, 404 di produksi); tanpa dependensi baru; tanpa `framer-motion`; Light Mode Only; tanpa `dark:*`; `tabular-nums` untuk kode/nomor/waktu; tanpa unggah sungguhan, SSO/RLS/API, atau `mrc.audit_logs`.
- **Must stay untouched:** `AdminSidebar` selain membuka item `Diskualifikasi`, `AdminPreviewShell`, token `app/globals.css`, `DESIGN.md`, `PRODUCT.md`, dan lima halaman admin lain.
- **Memorable moment:** Tombol "Kunci status DISQUALIFIED" tetap nonaktif sampai tujuh syarat due-process berubah menjadi centang hijau — bentuk UI-nya menolak putusan permanen yang tidak punya bukti, komite, klarifikasi, dan pengakuan tanpa-refund.

## Direction contract

THESIS: Halaman ini bukan sekadar form CRUD yang mengubah status, melainkan gerbang due-process. Karena `DISQUALIFIED` permanen dan menggugurkan refund, UI memaksa kelengkapan Berita Acara (bukti, alasan, komite, klarifikasi, konflik kepentingan) sebelum aksi destruktif tersedia. Menolak templat "satu tombol bahaya + dialog konfirmasi" dengan membuat syarat sah putusan terlihat, terhitung, dan hidup berdampingan dengan form.

OWN-WORLD: Kanvas `#f8fafc`, panel `#ffffff` berborder 1px `#e5e7eb` radius 10px, teks `#1f2937`, Navy Soft `#3b5b84` untuk aksi, sukses `#15803d`/`#dcfce7`, peringatan `#b45309`/`#fef3c7`, bahaya `#b91c1c`/`#fee2e2`, info `#0369a1`/`#e0f2fe`. Plus Jakarta Sans untuk judul, Inter untuk UI, `ui-monospace tabular-nums` untuk kode tim, nomor register, dan stempel WIB. Ikon lucide 12/16/20, sudut tumpul, bayangan ber-offset lembut.

STORY: Juri mencari tim yang dilaporkan, membaca SOP singkat (wewenang gabungan, hak klarifikasi, keberatan 60 menit, permanen & tanpa refund), lalu mengisi Berita Acara. Ia paham bahwa putusan hanya sah bila bukti terlampir, komite minimal tiga orang, pihak terlapor sudah diklarifikasi, dan konflik kepentingan dinyatakan. Setelah dikunci, tim tampil terkunci di arsip dan lembar BA bisa dicetak untuk tanda tangan basah.

FIRST VIEWPORT: Header "Preview · Data simulasi", H1 "Diskualifikasi", badge role SUPER_ADMIN. Di bawahnya satu panel SOP berisi daftar urut 4 langkah dan dua catatan (permanen/override, jendela keberatan), lalu grid dua kolom pada `xl`: kiri daftar tim yang bisa dicari dengan badge status, kanan Form Berita Acara. Gerbang "Syarat sah putusan" dengan tujuh baris centang dan tombol "Kunci status DISQUALIFIED" yang masih nonaktif duduk tepat di bawah form, sebelum arsip BA menutup halaman. Tidak ada kicker, tidak ada kartu metrik di atas lipatan.

FORM: Ekstensi dari world admin incumbent, bukan world baru. `seed: none (pinned)` — komposisi dipin seluruhnya oleh baris "`/admin/diskualifikasi` · Berita Acara Juri · Form Berita Acara, Private Storage Uploader, Status Lock Override" (`docs/05-ui-ux/sitemap.md`) dan oleh panel/checklist yang mengikuti `components/admin/checkin-preview.tsx`. Tanpa concept-seed, tanpa comp: surface Operate dibangun code-led.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
