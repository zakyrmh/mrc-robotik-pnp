# Engineering Task Checklist & Work Breakdown Structure

## Minangkabau Robot Contest XI 2027

- **Dokumen ID:** `TASK-MRCXI-2027-001`
- **Tujuan:** Melacak pekerjaan dari portal informasi publik hingga platform pendaftaran dan operasional kompetisi.
- **Status saat ini:** Beranda publik dan pratinjau lokal Dashboard, Pendaftar, Verifikasi Berkas, Transaksi, Presensi Hari-H, Diskualifikasi, serta Rekap LPJ tersedia. Integrasi event-commerce dan admin produksi masih direncanakan.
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
| Fase 2 — Pendaftaran dan operasional | Pratinjau admin tersedia | Dashboard, Pendaftar, Verifikasi Berkas, Transaksi, Presensi Hari-H, Diskualifikasi, dan Rekap LPJ memakai data simulasi. Checkout, portal peserta, integrasi pembayaran, admin produksi, dan arsip operasional hari-H produksi masih direncanakan. |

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
- [x] Buat pratinjau lokal Presensi Hari-H (`/admin/checkin`) dengan simulasi pemindaian QR, pencatatan hadir fisik dan kokarde yang terpisah (perwakilan penerima, peringatan opt-out promosi, pembina multi-tim), penolakan tim non-`VERIFIED`, rekap per hari, dan cetak lembar presensi tanda tangan basah lewat `window.print()`.
- [x] Buat pratinjau lokal Diskualifikasi (`/admin/diskualifikasi`) dengan pencarian tim, Form Berita Acara (klasifikasi pelanggaran, pertimbangan juri, unggah berkas simulasi, komite sanksi, hak klarifikasi, deklarasi konflik kepentingan), gerbang due-process sebelum penguncian status permanen, arsip kasus, dan cetak lembar Berita Acara tanda tangan basah lewat `window.print()`.
- [x] Buat pratinjau lokal Rekap LPJ (`/admin/lpj`) dengan ringkasan kedua hari, rekap presensi per Jadwal × Kategori, Rekap Konsumsi LO berbasis identitas kanonik (satu identitas = satu jatah), generator lembar presensi bernomor register per Jadwal × Kategori lewat `window.print()`, serta ekspor CSV/XLSX seluruh baris rekap.
- [ ] Hubungkan Dashboard, Pendaftar, Verifikasi Berkas, Transaksi, Presensi Hari-H, Diskualifikasi, dan Rekap LPJ ke SSO, otorisasi, data operasional, dan ekspor LPJ produksi.
- [ ] Implementasikan check-in QR, pencatatan kehadiran, serta serah-terima kokarde.
- [ ] Implementasikan pembuatan dan arsip lembar presensi fisik.
- [ ] Implementasikan pencatatan pelanggaran, keputusan, konflik kepentingan, dan keberatan.
- [ ] Siapkan alur kasir tiket tribun OTS hanya jika tetap termasuk ruang lingkup aplikasi setelah validasi keputusan bisnis.

> **Catatan rancangan `/admin/transaksi`:** rute dan lingkup halaman merujuk [DESIGN.md](../DESIGN.md) §14 (*Rekonsiliasi Midtrans & ekspor CSV/Excel LPJ*) dan menu sidebar. [PRD](./02-requirements/PRD.md) §4.2 menaruh detail transaksi di `/admin/pendaftar` dan §4.7 menaruh *Manual Sync* di `/admin/pembayaran`. Karena pratinjau ini belum memiliki API pembayaran, halaman hanya menampilkan rekonsiliasi (baca data) dan tidak menyediakan aksi sinkronisasi manual; keputusan tersebut mengikuti dokumen pemilik untuk setiap area.
>
> **Catatan rancangan `/admin/checkin`:** komposisi mengikuti [wireframes](./05-ui-ux/wireframes.md) §4 dan [DESIGN.md](../DESIGN.md) §8.7. Demi pratinjau tanpa dependensi baru, cetak LPJ memakai lembar HTML + `window.print()` (bukan pustaka PDF *client-side*); kamera pemindai sungguhan dan Rekap Konsumsi LO belum dihadirkan, sedangkan alur diskualifikasi kini tersedia sebagai halaman `/admin/diskualifikasi`. Produksinya mengikuti [DESIGN.md](../DESIGN.md) §8.7, [sitemap](./05-ui-ux/sitemap.md), dan [SRS](./02-requirements/SRS.md) `FR-CHK-001`–`FR-CHK-005`.
>
> **Catatan rancangan `/admin/diskualifikasi`:** rute, peran `SUPER_ADMIN`, Form Berita Acara, Private Storage Uploader, dan Status Lock Override mengikuti [sitemap](./05-ui-ux/sitemap.md), [SRS](./02-requirements/SRS.md) `FR-ADM-004`, [BRD](./01-business/BRD.md) `BR-07`, [user flow 5](./05-ui-ux/user_flows.md), serta [POL-ENF](./06-security-compliance/policies/participant-rules-and-enforcement.md) §5–§7. Untuk pratinjau tanpa dependensi baru, unggah berkas hanya merekam nama file, status `DISQUALIFIED` disimulasikan di state klien, dan cetak memakai lembar HTML + `window.print()` (bukan PDF *client-side*). Signed URL `mrc-documents`, RLS, tabel `mrc.disqualifications`, `mrc.audit_logs`, mekanisme keberatan, dan override Super Admin tetap cakupan produksi.
>
> **Catatan rancangan `/admin/lpj`:** rute, peran `SUPER_ADMIN`, generator Jadwal × Kategori, dan ekspor CSV/Excel mengikuti [sitemap](./05-ui-ux/sitemap.md) §2, [DESIGN.md](../DESIGN.md) §8.7 dan §14, [PRD](./02-requirements/PRD.md) §4.2, [BRD](./01-business/BRD.md) `BG-03`/`BG-04`, serta [MTP/STP](./07-testing/MTP-STP.md) `TC-PER-002` dan `TC-CHK-004`. Rekap diturunkan dari data `data/admin-checkin-preview.ts`; deduplikasi kanonik pada pratinjau memakai nama + peran (produksi memakai `mrc.canonical_persons`). Untuk pratinjau tanpa dependensi baru, "Client-side PDF Generator" diwujudkan sebagai lembar HTML + `window.print()` (bukan jsPDF), sedangkan ekspor memakai `formatRegistrationCsv` dan `write-excel-file/browser` yang sudah ada. Unggahan pindaian lembar basah, SSO, RLS, dan nomor register produksi tetap cakupan produksi.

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
