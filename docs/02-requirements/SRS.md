# Software Requirements Specification (SRS)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `SRS-MRCXI-2027-001`
- **Sistem:** Website Resmi & Platform Event-Commerce MRC XI
- **Referensi BRD & PRD:** `BRD-MRCXI-2027-001`, `PRD-MRCXI-2027-001`
- **Kepatuhan & Stack:** Next.js 16 Strict TypeScript, OpenNext Cloudflare Workers Edge, Supabase PostgreSQL (`mrc` schema), Midtrans Core API, Resend, WCAG 2.2 Level AA, UU PDP No. 27 Tahun 2022.

---

## 1. Pendahuluan & Lingkup Sistem

Dokumen Spesifikasi Kebutuhan Perangkat Lunak (*Software Requirements Specification* - SRS) ini menetapkan kebutuhan teknis formal untuk pengembangan Platform Event-Commerce dan Manajemen Operasional Minangkabau Robot Contest XI (MRC XI) tahun 2027. Dokumen ini menjadi acuan tunggal dalam penyusunan Spesifikasi Arsitektur Perangkat Lunak (*Software Architecture Document* - SAD) dan skema basis data.

### 1.1 Batasan Arsitektur Edge Deploy
Sistem didesain untuk berjalan di atas runtime **Cloudflare Workers (OpenNext)** dengan batas waktu CPU (*CPU time limit*) sebesar $10\text{ ms}$ per *request* pada *Free Tier*. Seluruh pemrosesan komputasi berat (kompresi gambar, pembuatan berkas PDF, rendering ID Card, dan ekspor spreadsheet) dialihkan secara penuh ke sisi *client* (browser).

---

## 2. Kebutuhan Fungsional (Functional Requirements)

### 2.1 Modul Publik & Arsip Kompetisi
* **FR-PUB-001:** Sistem wajib menampilkan informasi resmi edisi berjalan MRC XI, meliputi tema, jadwal timeline (Batch 1, Batch 2, Technical Meeting, Hari Lomba), kategori lomba (LF Junior, LF Umum, Sumobot, SoccerBot), rincian biaya pendaftaran, FAQ, serta kontak panitia.
* **FR-PUB-002:** Sistem wajib menyediakan seksi **Hall of Fame** interaktif yang menampilkan daftar juara, dokumentasi foto riil, dan rekap statistik dari MRC X 2026.
* **FR-PUB-003:** Sistem wajib menyediakan tautan unduhan Rulebook resmi dalam format PDF dengan penomoran versi eksplisit (misalnya `v1.0`, `v1.1`) beserta checksum SHA-256 untuk memverifikasi keabsahan dokumen.

### 2.2 Modul Registrasi, Keranjang & Manajemen Kuota Dynamic Batch
* **FR-REG-001 (Multi-Team Cart):** Sistem wajib menyediakan fitur keranjang belanja multi-tim (*Cart*), memungkinkan calon pendaftar mendaftarkan lebih dari satu tim lintas kategori lomba dalam satu kali proses checkout dan satu nomor pembayaran.
* **FR-REG-002 (Quota & Dynamic Batch Price):** Sistem wajib mendukung konfigurasi dua gelombang pendaftaran (*Batch 1* dan *Batch 2*) per kategori lomba:
  * Harga pendaftaran *Batch 2* ditetapkan lebih tinggi dari *Batch 1*.
  * Kuota pendaftaran dibuka bertahap (alokasi *Batch 1* dan *Batch 2*).
  * **Quota Rollover:** Sisa kuota *Batch 1* yang tidak terisi saat periode *Batch 1* berakhir wajib secara otomatis dialokasikan menambah kuota *Batch 2* dengan menerapkan tarif *Batch 2*.
* **FR-REG-003 (Atomic Reservation):** Sistem wajib menerapkan reservasi kuota sementara selama 60 menit (`expires_at = now() + interval '1 hour'`) secara atomik menggunakan PostgreSQL `FOR UPDATE` saat transaksi Midtrans Core API berhasil diinisiasi di backend. Jika pembayaran tidak diselesaikan dalam 60 menit, kuota wajib dikembalikan otomatis ke kolom ketersediaan.

### 2.3 Modul Integrasi Pembayaran Midtrans Core API (Custom UI)
* **FR-PAY-001 (Custom Payment UI):** Sistem wajib menyatukan seluruh alur pembayaran di dalam domain `mrc.robotik-pnp.com` menggunakan **Midtrans Core API** tanpa membuka popup/iframe Snap eksternal. Halaman `/pembayaran/[order_code]` wajib merender kustom UI untuk penayangan QRIS atau Nomor Virtual Account (BCA, BRI, BNI, Mandiri, Permata) beserta tombol salin dan timer hitung mundur.
* **FR-PAY-002 (Dynamic Service Fee Calculation):** Sistem wajib menghitung dan menampilkan biaya layanan (*Service Fee*) secara eksplisit di halaman `/keranjang` sesuai metode pembayaran yang dipilih pendaftar:
  * **Virtual Account (Flat):** Membebankan biaya tetap Rp 4.500 per transaksi.
  * **QRIS (Gross-Up Percentage):** Membebankan biaya transaksi $0,7\%$ menggunakan rumus *gross-up* persis agar dana bersih yang diterima panitia sesuai tarif pendaftaran:
    $$\text{gross\_amount} = \left\lceil \frac{\text{subtotal}}{1 - 0.007} \right\rceil$$
  * Biaya layanan wajib dimasukkan sebagai *line item* terpisah di dalam payload `item_details` Core API.
* **FR-PAY-003 (Webhook Idempotency & Signature Verification):** Endpoint Webhook Midtrans (`/api/v1/payments/notification`) wajib memverifikasi tanda tangan `signature_key` (SHA-512) dari Midtrans dan menerapkan pemrosesan idempoten. Status pesanan hanya berubah dari `PENDING` menjadi `PAID` jika Webhook menerima status `settlement` atau `capture`.

### 2.4 Modul Portal Mandiri & Pengelolaan Personel
* **FR-PORT-001 (Zero Guest Auth):** Pendaftar mengakses portal pengelolaan data tim secara mandiri tanpa membuat akun/password, menggunakan tautan token UUID v4 rahasia (`/portal/[token]`) yang dikirimkan langsung ke email pendaftar via Magic Link (Resend API).
* **FR-PORT-002 (Deduplikasi Personel Soft-Matching):** Sistem wajib memisahkan data induk personel (`mrc.persons`) dari tabel penugasan tim (`mrc.team_members`):
  * **Pembina:** Pendataan menggunakan normalisasi nomor WhatsApp/Email. Jika pembina yang sama didaftarkan pada tim lain dalam pesanan yang sama/berbeda, sistem menawarkan opsi penautan data.
  * **Peserta:** Pendataan menggunakan kombinasi *soft-matching* (Nama Lengkap + Tanggal Lahir + Instansi).
* **FR-PORT-003 (Validasi Usia LF Junior):** Untuk kategori Line Follower Junior, sistem wajib melakukan validasi tanggal lahir peserta (usia wajib $< 19$ tahun pada hari penyelenggaraan kompetisi) serta mewajibkan pengunggahan kartu identitas (NISN/Kartu Pelajar).
* **FR-PORT-004 (Live Digital Card Preview):** Sistem wajib menyediakan pratinjau kartu digital di portal pembina sebelum pengajuan berkas (*Submit*), yang menayangkan ejaan teks final Nama Lengkap, Gelar Akademik (khusus Pembina), Peran, Nama Tim, dan Instansi untuk mencegah kesalahan cetak sertifikat dan kokarde.

### 2.5 Modul Persetujuan Legal, Privasi & Retensi Data (UU PDP)
* **FR-CNS-001 (Active Checkbox & Parent Consent):** Sebelum mengajukan berkas tim, Pembina/PJ wajib meninjau pernyataan persetujuan dan memberi tanda centang aktif (*Active Checkbox*) pada syarat & ketentuan, kode etik, serta pernyataan izin orang tua/wali untuk anggota tim berusia $< 19$ tahun.
* **FR-CNS-002 (Append-Only Consent Log):** Setiap aksi persetujuan wajib dicatat dalam tabel `mrc.consent_logs` secara *append-only* (tidak dapat diubah/dihapus) dengan merekam ID Personel, versi dokumen Rulebook/Syarat, stempel waktu UTC, IP address, *User-Agent*, dan *Correlation ID*.
* **FR-CNS-003 (Retensi Data UU PDP):** Berkas identitas pribadi (foto peserta, scan kartu pelajar) wajib menerapkan jadwal pemusnahan/penghapusan otomatis dari Supabase Storage $30\text{ hari}$ setelah seluruh rangkaian event dan pertanggungjawaban LPJ selesai.

### 2.6 Modul Penegakan Batas Beku Data (Hard Data Freeze H-14)
* **FR-FRZ-001 (Automatic Data Locking):** Tepat pada H-14 pukul 23:59 WIB, sistem wajib secara otomatis mengunci **seluruh mutasi form tim** (termasuk status `DRAFT_BERKAS`, `REVISION_REQUIRED`, `SUBMITTED`, dan `VERIFIED`) menjadi status *Read-Only* permanen di portal pendaftar.
* **FR-FRZ-002 (Non-Auto-Disqualification):** Tim berstatus lunas yang belum melengkapi berkas saat H-14 **tidak digugurkan secara otomatis oleh sistem**. Status berkas tetap terkunci dan keputusan diskualifikasi/izin susulan menjadi wewenang operasional panitia.
* **FR-FRZ-003 (Super Admin Emergency Override):** Perubahan data pasca H-14 hanya dapat dilakukan oleh Super Admin melalui Back-Office dengan mengisikan alasan penyesuaian yang akan direkam ke dalam tabel `mrc.audit_logs`.

### 2.7 Modul Presensi & Rekonsiliasi Hari-H (Check-in Desk)
* **FR-CHK-001 (Check-in Scanner & Search):** Sistem wajib menyediakan modul pemindaian Kode QR Ticket dan pencarian cepat tim di `/admin/checkin` dengan target waktu respons pencarian p95 $\le 500\text{ ms}$.
* **FR-CHK-002 (Separasi Status Hadir vs Kokarde):** Sistem wajib memisahkan pencatatan **Status Hadir Personel** (`attended_at`) dan **Status Serah Terima Kokarde** (`badge_delivered_at`).
* **FR-CHK-003 (Delegasi Pengambilan Kokarde):** Penyerahan kokarde fisik dapat diwakilkan kepada Ketua Tim atau Pembina tanpa menandai anggota tim lainnya telah hadir di lokasi. Nama dan peran penerima perwakilan wajib dicatat oleh sistem.
* **FR-CHK-004 (Ekspor Lembar Presensi LPJ Per Hari & Kategori):** Sistem wajib dapat mengekspor berkas lembar presensi fisik dalam format PDF/Cetak yang dikelompokkan **per hari lomba dan per kategori lomba** (Hari 1: LF Junior & Sumobot; Hari 2: LF Umum & SoccerBot) yang dilengkapi kolom tanda tangan basah.
* **FR-CHK-005 (Unggah Scan Presensi LPJ):** Sistem wajib menyediakan fitur unggah berkas hasil pindaian (*scan*) lembar presensi yang telah ditandatangani untuk arsip digital laporan pertanggungjawaban panitia.

### 2.8 Modul Back-Office, Autentikasi SSO & Administrasi Event
* **FR-ADM-001 (SSO Integration & Open Redirect Protection):** Back-Office `/admin` tidak menyediakan form login lokal. Otentikasi dialihkan ke `robotik-pnp.com/login?next=...` dengan validasi ketat *whitelist* domain untuk mencegah *Open Redirect Vulnerability*. Sesi dibaca via cookie `.robotik-pnp.com`.
* **FR-ADM-002 (RBAC & Schema Isolation):** Seluruh data operasional MRC XI diisolasi dalam PostgreSQL schema `mrc`. Akses administrator diverifikasi via *Row Level Security* (RLS) berdasarkan tabel `mrc.admin_profiles` dengan role `SUPER_ADMIN`, `VERIFICATOR`, dan `CHECKIN_DESK`.
* **FR-ADM-003 (KPI Dashboard & Verifikasi Berkas):** Back-Office wajib menyajikan dashboard ringkasan kuota real-time, statistik pendapatan per kategori, filter daftar pendaftar, serta antarmuka verifikasi berkas dengan opsi persetujuan (`VERIFIED`) atau penolakan dengan catatan revisi (`REVISION_REQUIRED`).
* **FR-ADM-004 (Diskualifikasi & Berita Acara):** Administrator/Juri berwenang mengubah status tim menjadi `DISQUALIFIED` dengan memasukkan catatan keputusan juri/panitia dan mengunggah berkas bukti Berita Acara.

---

## 3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

### 3.1 Kinerja & Arsitektur Cloudflare Workers Edge
* **NFR-PERF-001 (CPU Limit Mitigation):** Mengingat batasan $10\text{ ms}$ CPU time pada Cloudflare Workers Free Tier, seluruh pemrosesan komputasi berikut **wajib dieksekusi di sisi client (browser)**:
  * Kompresi dan penyesuaian ukuran foto peserta (`browser-image-compression`).
  * Rendering dan pembuatan PDF Lembar Presensi LPJ, ID Card, dan Sertifikat (menggunakan HTML Canvas / PDF.js client-side).
  * Ekspor data ke format Excel / CSV.
* **NFR-PERF-002 (In-App Browser WebView Fallback):** Sistem portal pendaftar wajib mendeteksi *User-Agent* *In-App Browser* (Instagram, Facebook, TikTok). Jika Web Worker gagal saat kompresi foto di WebView, sistem wajib mengaktifkan *fallback* unggah langsung (*direct upload*) untuk file $\le 2\text{ MB}$ tanpa memblokir pendaftar.
* **NFR-PERF-003 (Check-in Latency):** Pencarian data tim dan presensi scanner pada Hari-H wajib merespons dalam $\le 500\text{ ms}$ pada p95 dalam kondisi 500 tim dan 5 sesi petugas aktif bersamaan.

### 3.2 Optimasi Media & Storage
* **NFR-STO-001 (Cloudflare Free Tier Image Tag):** Pemanggilan berkas gambar pendaftar dari Supabase Storage dilarang menggunakan Vercel Image Optimization. Sistem wajib menggunakan tag HTML `<img>` native atau `<Image unoptimized />` untuk menghemat penggunaan kuota Cloudflare/Vercel.
* **NFR-STO-002 (Private Storage & Short-Lived Signed URL):** Supabase Bucket `mrc-documents` wajib diset *Private*. Pengunggahan dan pembacaan berkas dokumen peserta wajib menggunakan Signed URL dengan masa berlaku singkat ($\le 2\text{ menit}$).

### 3.3 Keamanan, Autentikasi & Anti-IDOR
* **NFR-SEC-001 (Anti-IDOR Portal Token):** Endpoint API pencarian status publik dilarang mengekspos token portal (`/portal/[token]`). Tautan portal mandiri hanya boleh dikirimkan secara langsung ke alamat email terdaftar pendaftar via Magic Link.
* **NFR-SEC-002 (QR Ticket Display):** Tampilan QR Code tiket di portal pendaftar wajib dirender sebagai komponen SVG/HTML native agar tetap dapat ditampilkan dan di-*screenshot* secara jelas di berbagai jenis layar smartphone.

### 3.4 Aksesibilitas & UI/UX
* **NFR-A11Y-001 (WCAG 2.2 Level AA):** Seluruh halaman publik mematuhi standar WCAG 2.2 Level AA pada tampilan Light Mode permanen dengan rasio kontras warna minimal $4.5:1$ dan navigasi keyboard yang responsif.

### 3.5 Integritas Data & Audit Logging
* **NFR-AUD-001 (Immutability Log):** Setiap aksi pembatalan pesanan, override data pendaftar oleh Super Admin, dan verifikasi manual wajib dicatat ke dalam tabel `mrc.audit_logs` yang bersifat *append-only* (tidak dapat diubah atau dihapus).

---

## 4. Matriks Traceability SRS ke BRD/PRD

| ID SRS | Sub-modul | Referensi BRD/PRD | Status Alignment |
| :--- | :--- | :--- | :--- |
| **`FR-PUB-001..003`** | Publik & Arsip | BRD-BUS-001, PRD-PUB-01 | Fully Aligned |
| **`FR-REG-001..003`** | Cart, Batch & Quota | BRD-BUS-002, PRD-REG-01 | Fully Aligned (Batch 1/2 Rollover & Atomic Lock) |
| **`FR-PAY-001..003`** | Midtrans Core API | BRD-TEC-001, PRD-PAY-01 | Fully Aligned (Custom UI + Dynamic Service Fee) |
| **`FR-PORT-001..004`** | Portal & Deduplikasi | BRD-BUS-003, PRD-REG-02 | Fully Aligned (Zero Guest Auth + Soft Matching) |
| **`FR-CNS-001..003`** | Legal & UU PDP | BRD-GOV-001, PRD-CNS-01 | Fully Aligned (Active Checkbox & Append-only Logs) |
| **`FR-FRZ-001..003`** | Hard Freeze H-14 | BRD-GOV-002, PRD-FRZ-01 | Fully Aligned (Absolute H-14 Locking) |
| **`FR-CHK-001..005`** | Presensi Hari-H | BRD-OPS-001, PRD-CHK-01 | Fully Aligned (Attended vs Badge Separation) |
| **`FR-ADM-001..004`** | Back-Office & SSO | BRD-TEC-002, PRD-ADM-01 | Fully Aligned (`.robotik-pnp.com` SSO & Schema `mrc`) |
| **`NFR-PERF-001..003`** | Performance & Edge | BRD-NFR-001, PRD-NFR-01 | Fully Aligned (Client-side Heavy Compute for Cloudflare) |