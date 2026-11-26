# Engineering Task Checklist & Work Breakdown Structure

## Minangkabau Robot Contest XI 2027

- **Dokumen ID:** `TASK-MRCXI-2027-001`
- **Tujuan:** Melacak pekerjaan dari portal informasi publik hingga platform pendaftaran dan operasional kompetisi.
- **Status saat ini:** Beranda publik dan pratinjau lokal Dashboard, Pendaftar, Verifikasi Berkas, serta Transaksi tersedia. Integrasi event-commerce dan admin produksi masih direncanakan.
- **Terakhir diperbarui:** 27 November 2026

Status pada tabel dan checklist menunjukkan progres implementasi aplikasi. Keberadaan dokumen desain tidak berarti fitur terkait sudah tersedia di aplikasi.

## 1. Ringkasan progres

| Area | Status | Hasil atau pekerjaan tersisa |
| --- | --- | --- |
| Dasar bisnis dan aturan | Selesai | BRD dan arsip aturan MRC X tersedia di `01-business/`. |
| Kebutuhan produk dan sistem | Selesai | PRD dan SRS tersedia di `02-requirements/`. |
| Arsitektur dan rancangan data | Selesai | SAD, matriks integrasi, dan model basis data tersedia di `03-architecture/` dan `04-data/`. |
| UI/UX | Selesai | Sitemap, alur pengguna, wireframes, dan design system tersedia. |
| Keamanan, kepatuhan, dan rencana uji | Selesai | Dokumen tersedia di `06-security-compliance/` dan `07-testing/`; validasi lintas dokumen menjadi pekerjaan tata kelola berikutnya. |
| Fase 1 — Portal informasi publik | Sedang berjalan | Beranda satu halaman dan seksi utamanya sudah diimplementasikan; halaman detail dan dokumen publik belum dibuat. |
| Fase 2 — Pendaftaran dan operasional | Pratinjau admin tersedia | Dashboard, Pendaftar, Verifikasi Berkas, dan Transaksi memakai data simulasi. Checkout, portal peserta, integrasi pembayaran, admin produksi, dan operasional hari-H masih direncanakan. |

## 2. Fase 1 — Portal informasi publik dan arsip juara

### Sprint 1.1 — Arsip aturan dan Hall of Fame

- [x] Simpan empat PDF rulebook MRC X dan ekstraksi Markdown di `docs/01-business/domain-rules/`.
- [x] Definisikan model Hall of Fame di `types/hall-of-fame.ts`.
- [x] Siapkan data juara di `data/hall-of-fame-data.ts`.
- [x] Implementasikan kartu dan seksi Hall of Fame di `components/hall-of-fame/`.

### Sprint 1.2 — Beranda MRC XI (`/`)

- [x] Navbar dan identitas MRC XI, PNP, serta UKM Robotik.
- [x] Hero, countdown, dan CTA menuju katalog kategori.
- [x] Katalog kategori, statistik, dan arsip Hall of Fame.
- [x] Seksi regulasi, timeline, FAQ, kontak, dan footer.
- [x] Integrasikan seksi beranda melalui `app/page.tsx`.

### Sprint 1.3 — Halaman informasi lanjutan

- [ ] Buat halaman detail kategori lomba dengan aturan dan spesifikasi teknis yang sesuai rulebook.
- [ ] Buat direktori regulasi dengan tautan dokumen resmi.
- [ ] Buat halaman kebijakan privasi dan syarat/ketentuan, lalu tautkan dari footer.
- [ ] Buat halaman informasi penegakan aturan dan proses keberatan.
- [ ] Tinjau kesesuaian konten beranda dengan BRD, PRD, sitemap, dan aturan resmi.

## 3. Fase 2 — Pendaftaran dan operasional kompetisi

### Sprint 2.1 — Infrastruktur dan batas akses

- [ ] Siapkan deployment Cloudflare Workers menggunakan OpenNext sesuai SAD.
- [ ] Siapkan schema `mrc` pada proyek Supabase organisasi sesuai model data; jangan membuat sistem kredensial admin lokal.
- [ ] Rancang dan implementasikan SSO admin dengan sistem `robotik-pnp.com`, termasuk verifikasi sesi dan pemetaan role MRC.
- [ ] Terapkan RLS dan pemeriksaan otorisasi server-side untuk setiap aksi admin.
- [ ] Siapkan konfigurasi environment, rahasia layanan, dan lingkungan staging/produksi.

### Sprint 2.2 — Data pendaftaran, kuota, dan pembayaran

- [ ] Buat migrasi schema `mrc`, relasi, indeks, constraint, dan kebijakan RLS.
- [ ] Implementasikan reservasi kuota atomik selama 60 menit, idempotensi, dan pelepasan reservasi kedaluwarsa.
- [ ] Integrasikan Midtrans Core API dan validasi signature webhook.
- [ ] Implementasikan pencatatan persetujuan legal berversi dan audit log.
- [ ] Integrasikan Turnstile di alur publik dan verifikasi token di server.
- [ ] Integrasikan email transaksi dan tautan portal melalui penyedia yang ditetapkan.

### Sprint 2.3 — Checkout dan portal mandiri pembina

- [ ] Implementasikan keranjang multi-tim dan formulir pendaftaran pembina.
- [ ] Implementasikan konfirmasi pembayaran dan penerbitan token akses portal yang aman.
- [ ] Implementasikan pengisian serta deduplikasi data pembina dan anggota.
- [ ] Implementasikan unggah berkas privat memakai signed URL dengan pemeriksaan akses server-side.
- [ ] Terapkan pembekuan data otomatis H-14 dan tampilan portal read-only setelah batas waktu.
- [ ] Implementasikan notifikasi status pembayaran, berkas, dan perubahan rulebook.

### Sprint 2.4 — Admin dan operasional hari-H

- [x] Buat pratinjau lokal Dashboard dengan KPI, grafik, kuota, dan skenario pembekuan H-14.
- [x] Buat sidebar admin responsif dan pratinjau lokal Pendaftar dengan pencarian, filter, detail tagihan dan persetujuan, serta ekspor simulasi CSV/XLSX.
- [x] Buat pratinjau lokal Verifikasi Berkas dengan antrean, split view data tim dan pratinjau dokumen, validasi usia di bawah 19 tahun, serta keputusan lolos/revisi (simulasi).
- [x] Buat pratinjau lokal Transaksi dengan ledger pesanan per order, filter status dan metode, flag PENDING lewat 60 menit, detail tagihan Midtrans dan log persetujuan, serta ekspor simulasi CSV/XLSX LPJ.
- [ ] Hubungkan Dashboard, Pendaftar, Verifikasi Berkas, dan Transaksi ke SSO, otorisasi, data operasional, dan ekspor LPJ produksi.
- [ ] Implementasikan check-in QR, pencatatan kehadiran, serta serah-terima kokarde.
- [ ] Implementasikan pembuatan dan arsip lembar presensi fisik.
- [ ] Implementasikan pencatatan pelanggaran, keputusan, konflik kepentingan, dan keberatan.
- [ ] Siapkan alur kasir tiket tribun OTS hanya jika tetap termasuk ruang lingkup aplikasi setelah validasi keputusan bisnis.

> **Catatan rancangan `/admin/transaksi`:** rute dan lingkup halaman merujuk [DESIGN.md](../DESIGN.md) §14 (*Rekonsiliasi Midtrans & ekspor CSV/Excel LPJ*) dan menu sidebar. [PRD](./02-requirements/PRD.md) §4.2 menaruh detail transaksi di `/admin/pendaftar` dan §4.7 menaruh *Manual Sync* di `/admin/pembayaran`. Karena pratinjau ini belum memiliki API pembayaran, halaman hanya menampilkan rekonsiliasi (baca data) dan tidak menyediakan aksi sinkronisasi manual; keputusan tersebut mengikuti dokumen pemilik untuk setiap area.

### Sprint 2.5 — Verifikasi dan kesiapan rilis

- [ ] Jalankan skenario unit, integrasi, keamanan, dan end-to-end pada `07-testing/MTP-STP.md`.
- [ ] Uji SSO, role yang tidak berwenang, sesi kedaluwarsa, dan akses langsung ke Server Action.
- [ ] Uji alur kritis pembayaran, kuota bersamaan, token portal, H-14, signed URL, dan check-in.
- [ ] Lakukan simulasi operasional panitia berdasarkan `08-operations/operator-training-plan.md`.
- [ ] Perbarui DTR/RTM dan checklist ini setelah hasil uji disetujui.

## 4. Definition of Done

Sebuah task implementasi dapat ditandai selesai ketika:

1. Perubahan memenuhi kebutuhan BRD/PRD/SRS dan aturan domain yang terkait.
2. Pemeriksaan otorisasi dilakukan di server dan pada lapisan data yang sesuai; route proxy bukan satu-satunya kontrol akses.
3. Antarmuka mengikuti `DESIGN.md` dan perilaku UI sesuai sitemap serta user flow.
4. Pemeriksaan relevan lulus: `pnpm run typecheck`, `pnpm run lint`, `pnpm run build`, dan skenario uji MTP/STP untuk fitur yang dibuat.
5. Referensi dokumen dan status pekerjaan terkait diperbarui, termasuk DTR/RTM bila ada kebutuhan yang berubah.
