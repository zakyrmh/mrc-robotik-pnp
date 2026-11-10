# Engineering Task Checklist & Work Breakdown Structure (WBS)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `TASK-MRCXI-2027-001`
- **Metodologi:** Phased SDLC (Fase 1: Official Portal & Hall of Fame -> Fase 2: Event-Commerce & Registration Platform)
- **Status Proyek:** Fase 1 Sedang Berjalan (Planning, Design, & Initial UI Scaffolding)
- **Terakhir Diperbarui:** November 2026

---

## 1. Ringkasan Progres SDLC

| Tahap SDLC | Status | Kelulusan Quality Gate |
| :--- | :--- | :--- |
| **Tahap 1: Planning & Business Analysis** | [x] Selesai | `BRD.md`, `PRD.md`, Aturan H-14, Canonical Person dikunci. |
| **Tahap 2: Requirements Engineering** | [x] Selesai | `SRS.md`, pemetaan FR & NFR terukur, audit rulebook resmi MRC X. |
| **Tahap 3: System & Architecture Design** | [x] Selesai | `SAD.md`, 6 ADR kunci (termasuk ADR-06 Isolasi Supabase), `database-design.md` (DDL skema relasional). |
| **Tahap 4: UI/UX & Information Architecture** | [x] Selesai | `sitemap.md`, `user-flows.md`, `wireframes.md`, `DESIGN.md`. |
| **Tahap 5: Security & Test Planning** | [x] Selesai | `security-compliance-plan.md`, `MTP-STP.md`, `DTR.md` (Traceability). |
| **Tahap 6: Implementasi Fase 1 (Official Website)** | [/] Sedang Berjalan | Data Hall of Fame selesai; perakitan halaman landing sedang disiapkan. |
| **Tahap 7: Implementasi Fase 2 (Event-Commerce)** | [ ] Menunggu | Menjelang pendaftaran resmi dibuka. |

---

## 2. Rincian Task Breakdown per Fase

### FASE 1: Official Portal, Arsip Juara & Kesiapan Kurasi Puspresnas *(Fokus Saat Ini)*

#### Sprint 1.1: Penataan Data Historis & Model Kontrak (Selesai)
- [x] Ekstraksi 4 PDF rulebook MRC X ke Markdown (`docs/rules-mrc-x/`).
- [x] Definisi TypeScript model `types/hall-of-fame.ts`.
- [x] Penyusunan data rekam jejak juara 1, 2, 3 di `data/hall-of-fame-data.ts`.
- [x] Pembuatan komponen `components/hall-of-fame/champion-card.tsx`.
- [x] Pembuatan komponen `components/hall-of-fame/hall-of-fame-section.tsx`.
- [x] Verifikasi build TypeScript strict (`tsc --noEmit` & `npm run build` lulus).

#### Sprint 1.2: Perakitan Halaman Publik Utama (`/`)
- [x] **Task 1.2.1:** Pembuatan Navbar & Header Resmi (Logo PNP, UKM Robotik, MRC XI, navigasi menu).
- [x] **Task 1.2.2:** Pembuatan Hero Section Editorial (Judul resmi Minangkabau Robot Contest XI, tanggal, lokasi Gedung PKM PNP, CTA ganda).
- [x] **Task 1.2.3:** Integrasi Komponen `HallOfFameSection` ke dalam `app/page.tsx`.
- [x] **Task 1.2.4:** Pembuatan Seksi Katalog 4 Cabang Lomba (LF Junior, LF Umum, Soccer, Sumo) dengan tautan unduh Rulebook resmi.
- [x] **Task 1.2.5:** Pembuatan Seksi Timeline Kegiatan (Pendaftaran, TM, Hari Pertandingan).
- [x] **Task 1.2.6:** Pembuatan Seksi FAQ Interaktif Accordion & Seksi Kontak Sekretariat.
- [x] **Task 1.2.7:** Pembuatan Footer Institusional resmi (Kebijakan Privasi, Hak Cipta, Media Sosial terverifikasi).

#### Sprint 1.3: Halaman Detail & Regulasi Publik
- [ ] **Task 1.3.1:** Halaman detail per kategori lomba (`/kategori/[slug]`) dengan ringkasan teknis dimensi robot.
- [ ] **Task 1.3.2:** Halaman direktori regulasi resmi (`/regulasi`) dengan akses PDF dan viewer web.
- [ ] **Task 1.3.3:** Halaman statis kebijakan privasi (`/privasi`) dan syarat ketentuan (`/syarat-ketentuan`).
- [ ] **Task 1.3.4:** Halaman aturan dan penegakan (`/regulasi/penegakan`) berisi ringkasan wajib baca, matriks pelanggaran, komite, dan keberatan.

---

### FASE 2: Event-Commerce, Portal Berkas Pembina & Admin Hari-H *(Menjelang Kompetisi)*

#### Sprint 2.1: Basis Data & Infrastruktur Supabase 2 (Project Terpisah)
- [ ] **Task 2.1.1:** Setup instance Supabase baru terisolasi dari web inti UKM (`ADR-06`) & eksekusi migrasi DDL (`categories`, `orders`, `persons`, `teams`, `team_members`).
- [ ] **Task 2.1.2:** Implementasi RPC penguncian kuota atomik 1 jam (`FOR UPDATE`).
- [ ] **Task 2.1.3:** Setup `pg_cron` untuk pembersihan order `PENDING` kedaluwarsa setiap 5 menit.
- [ ] **Task 2.1.4:** Konfigurasi Private Storage Bucket `mrc-documents` dan kebijakan Signed URL.
- [ ] **Task 2.1.5:** Migrasi dokumen berversi, bukti consent PJ/wali, laporan pelanggaran, putusan komite, dan keberatan dengan RLS/append-only audit.

#### Sprint 2.2: Alur Checkout Multi-Tim & Midtrans
- [ ] **Task 2.2.1:** State management keranjang belanja (`localStorage` sync) di `/keranjang`.
- [ ] **Task 2.2.2:** Form pendaftaran penanggung jawab (pembina) + Cloudflare Turnstile.
- [ ] **Task 2.2.3:** Integrasi Server Action pembayaran Midtrans Snap API.
- [ ] **Task 2.2.4:** Route Handler webhook Midtrans (`/api/webhooks/midtrans`) dengan verifikasi signature SHA-512.
- [ ] **Task 2.2.5:** Integrasi email konfirmasi e-tiket via Resend.
- [ ] **Task 2.2.6:** Ringkasan wajib baca, pertanyaan pemahaman, checkbox granular, OTP Pembina/PJ, dan bukti consent berversi.
- [ ] **Task 2.2.7:** Tautan + OTP persetujuan orang tua/wali untuk peserta junior/belum dewasa, termasuk expiry, retry limit, dan anti-replay.

#### Sprint 2.3: Portal Mandiri Pembina & Kunci Data H-14
- [ ] **Task 2.3.1:** Halaman `/portal/[token]` (Zero Guest Auth via UUID v4).
- [ ] **Task 2.3.2:** Form input berkas dengan deteksi pembina kanonik (pencegahan nama ganda).
- [ ] **Task 2.3.3:** Kompresi foto client-side (`< 300 KB`) sebelum upload langsung via Signed URL.
- [ ] **Task 2.3.4:** Modal pratinjau live tampilan sertifikat dan kartu kokarde.
- [ ] **Task 2.3.5:** Penegakan otomatis batas beku data H-14 (kunci read-only total).

#### Sprint 2.4: Meja Registrasi Ulang Hybrid & Kasir OTS Tribun
- [ ] **Task 2.4.1:** Panel admin `/admin/checkin` dengan scanner kamera QR code dan pencarian instan (p95 $\le 500\text{ ms}$).
- [ ] **Task 2.4.2:** Fitur checklist serah-terima kokarde fisik per personil (termasuk pencatatan perwakilan ketua).
- [ ] **Task 2.4.3:** Fitur ekspor Lembar Daftar Hadir Fisik resmi bernomor register untuk tanda tangan basah LPJ.
- [ ] **Task 2.4.4:** Fitur unggah pindaian (*scan*) lembar daftar hadir fisik pasca penutupan meja registrasi.
- [ ] **Task 2.4.5:** Modul kasir OTS penjualan tiket tribun penonton + merchandise (`/admin/ots-tribun`).
- [ ] **Task 2.4.6:** Modul laporan pelanggaran, quorum komite minimal tiga orang, putusan tertulis, konflik kepentingan, dan keberatan berbatas waktu.

---

## 3. Definisi Kriteria Selesai (Definition of Done - DoD)

Sebuah task dinyatakan selesai jika:
1. **Kode:** Mematuhi Next.js 16 App Router, TypeScript strict (tanpa `any`), dan token desain `DESIGN.md` (Light Mode Only).
2. **Kualitas:** `npx tsc --noEmit` bersih dari error dan `npm run build` sukses.
3. **Traceability:** Mengacu pada ID persyaratan di `SRS.md` dan tercatat pada matriks `DTR.md`.
4. **Dokumentasi:** Status task diperbarui di `docs/TASK.md`.
