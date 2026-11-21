# Engineering Task Checklist & Work Breakdown Structure

## Minangkabau Robot Contest XI 2027

- **Dokumen ID:** `TASK-MRCXI-2027-001`
- **Tujuan:** Melacak pekerjaan dari portal informasi publik hingga platform pendaftaran dan operasional kompetisi.
- **Status saat ini:** Implementasi berfokus pada portal publik; platform event-commerce masih dalam tahap perencanaan.
- **Terakhir diperbarui:** 22 November 2026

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
| Fase 2 — Pendaftaran dan operasional | Belum dimulai | Checkout, portal peserta, integrasi pembayaran, admin, dan operasional hari-H belum tersedia di aplikasi. |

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
- [ ] Integrasikan Midtrans Snap/Core API dan validasi signature webhook.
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

- [ ] Implementasikan dashboard, pencarian pendaftar, verifikasi berkas, dan ekspor LPJ.
- [ ] Implementasikan check-in QR, pencatatan kehadiran, serta serah-terima kokarde.
- [ ] Implementasikan pembuatan dan arsip lembar presensi fisik.
- [ ] Implementasikan pencatatan pelanggaran, keputusan, konflik kepentingan, dan keberatan.
- [ ] Siapkan alur kasir tiket tribun OTS hanya jika tetap termasuk ruang lingkup aplikasi setelah validasi keputusan bisnis.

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
