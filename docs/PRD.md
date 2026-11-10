# Product Requirements Document (PRD)
## Minangkabau Robot Contest (MRC) XI — Official Competition Website & Registration System

- **Project Code:** `mrc-robotik-pnp`
- **Domain:** `mrc.robotik-pnp.com`
- **Official Event Name:** Minangkabau Robot Contest XI (MRC XI)
- **Organizer:** Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang
- **Target Audience:** Guru Pembina, Dosen Pembimbing, Peserta Lomba (SD/SMP/SMA/SMK/Mahasiswa/Umum), Pengunjung Publik, Panitia Pelaksana & Super Admin
- **Infrastructure Target:** Next.js 16 (App Router) + Supabase 2 (Fresh Instance) + Vercel (Hobby Tier) + Midtrans Payment Gateway
- **Status:** Approved Baseline Architecture & Operational Phasing (Fase 1: Official Portal & Hall of Fame -> Fase 2: Event-Commerce & Registration Platform)

---

## 1. Executive Summary & Visi Produk

**Minangkabau Robot Contest (MRC) XI** adalah kompetisi robotika tahunan bergengsi berskala nasional yang diselenggarakan oleh **UKM Robotik Politeknik Negeri Padang** dengan karakteristik budaya luhur Minangkabau.

Platform `mrc.robotik-pnp.com` dirancang sebagai:
1. **Official Competition Website:** Etalase publik kredibel sepanjang tahun, dokumentasi arsip juara (Hall of Fame), transparansi regulasi (Rulebook resmi ber-versi), dan portofolio kesiapan kurasi Puspresnas (Pusat Prestasi Nasional - Kemendikbudristek).
2. **Event-Commerce & Operational Platform:** Sistem pendaftaran multi-tim dalam satu transaksi (Hybrid Guest Checkout via Access Token tanpa auth.users), penegakan integritas data ketat dengan batas beku **H-14**, serta operasional meja registrasi hybrid (digital check-in + tanda tangan fisik) pada hari-H di Gedung PKM PNP.

---

## 2. Prinsip Integritas Data & Aturan Personel (Deduplikasi Kanonik)

Berdasarkan evaluasi MRC X dan keputusan operasional MRC XI:

1. **Pemisahan Identitas Personel (*Canonical Person*) dan Penugasan Tim (*Team Assignment*):**
   - Satu orang fisik memiliki tepat satu `person_id` unik per edisi.
   - Perbedaan penulisan nama atau gelar pembina (misal: "Budi Santoso" dan "Budi Santoso, S.Pd.") dinormalisasi ke identitas kanonik yang sama, bukan menjadi dua entitas orang berbeda.
   - Pendaftar wajib memverifikasi pratinjau tampilan sertifikat/kokarde sebelum diajukan (*submit*).
2. **Entitlement & Hak Operasional Per Orang:**
   - **Kokarde & Kredensial Masuk:** Tepat 1 per orang aktif.
   - **Konsumsi Hari-H:** Tepat 1 jatah konsumsi per sesi makan per orang, terlepas dari berapa tim yang dibimbing atau diikuti.
   - **Pembimbing Multi-Tim:** Pembimbing yang mendampingi banyak tim hanya mendapatkan **1 Sertifikat Pembimbing per acara/edisi**.
   - **Peserta Multi-Kategori:** Peserta diizinkan terdaftar pada lebih dari satu tim/kategori. Jadwal bentrok menjadi konsekuensi mandiri peserta (dengan klausul persetujuan terekam). **Sertifikat partisipasi peserta diterbitkan 1 per tim**, namun kokarde dan jatah konsumsi tetap 1 per orang.
3. **Hard Data Freeze (H-14):**
   - Tepat 14 hari kalender sebelum hari-H acara pukul 23:59 WIB, seluruh mutasi mandiri peserta/pembina ditutup total.
   - Seluruh data dibekukan (*locked*) sebagai dasar pencetakan lembar tanda tangan presensi resmi, kartu kokarde fisik, alokasi konsumsi katering, dan penerbitan sertifikat digital.
   - Perubahan darurat pasca H-14 hanya melalui prosedur pengecualian (*Emergency Change Request*) via Super Admin dengan jejak audit permanen.

---

## 3. Kontrol Akses Venue & Protokol Keamanan Gedung PKM

Sesuai SOP Keamanan Penyelenggaraan:

1. **Akses Area Utama Gedung PKM (Pit Stop, Arena Lomba, Ruang Teknis):**
   - Hanya diizinkan bagi pemilik kredensial resmi terdaftar: Peserta, Pembimbing, Panitia, Juri/Wasit, Tamu Undangan, Media Resmi, Sponsor, dan Vendor.
   - Setiap personel wajib mengenakan kokarde terverifikasi saat berada di area utama.
2. **Akses Pengunjung Umum (Tribun Atas):**
   - Pengunjung tanpa kokarde dilarang memasuki area steril lapangan/arena utama.
   - Pengunjung umum hanya diperbolehkan mengakses **Tribun Atas** melalui pintu masuk khusus penonton.
   - Akses tribun atas diwajibkan membeli **Paket Resmi (Tiket Masuk Tribun + Merchandise MRC XI)** tanpa batasan kuota maksimal (penjualan dibuka fleksibel selama kapasitas ruang fisik memungkinkan). Struk digital/tiket fisik paket menjadi izin pemeriksaan di pintu tribun.

---

## 4. Alur Presensi Hari-H (Hybrid Digital + Tanda Tangan Fisik)

Untuk menjamin kecepatan verifikasi lapangan sekaligus keabsahan hukum Laporan Pertanggungjawaban (LPJ):

1. **Prapelaksanaan:**
   - Sistem mencetak **Lembar Daftar Hadir Resmi per Meja Registrasi** (disusun global berdasarkan nomor urut/antrean tim pendaftar atau alokasi meja fleksibel, tanpa pengelompokan kaku per kategori lomba). Lembar memuat kode registrasi, nama tim, kategori, instansi, nama personil, kolom kehadiran, kolom serah terima kokarde, kolom perwakilan, dan kolom tanda tangan fisik basah.
2. **Operasional di Meja Check-in:**
   - Petugas mencari tim via pemindaian QR Tiket atau pencarian instan (kode/nama/sekolah) di meja mana pun yang kosong. Petugas tidak dibatasi oleh kategori lomba tertentu.
   - Petugas memverifikasi fisik personil yang hadir dan mencatat status di sistem admin (`/admin/checkin`).
   - Penyerahan kokarde dan kehadiran personil dicatat terpisah: jika ketua mengambilkan kokarde anggota yang belum tiba, kokarde berstatus `DISERAHKAN (Diwakilkan Ketua)` namun presensi anggota tetap `BELUM_HADIR`.
   - Peserta atau pembimbing menandatangani lembar fisik presensi resmi di meja registrasi.
3. **Rekonsiliasi Pasca-Sesi:**
   - Lembar fisik yang telah ditandatangani dipindai (*scan*) dan diunggah ke sistem admin sebagai arsip digital audit LPJ yang terikat dengan sesi meja check-in.

---

## 1. Executive Summary & Vision

Platform **MRC Portal (`mrc.robotik-pnp.com`)** adalah sistem pendaftaran dan operasional kompetisi robotik tahunan yang dirancang ulang dengan paradigma **Event-Commerce**. Sistem ini memisahkan diri sepenuhnya dari sistem operasional harian internal UKM Robotik PNP untuk menjamin kebersihan basis data, isolasi kuota media penyimpanan, dan keandalan sistem saat menghadapi lonjakan pendaftaran (*traffic spike / war ticket*).

Sistem ini mengadopsi pendekatan **Hybrid Guest Checkout**: pembina/pendaftar dapat mendaftarkan beberapa tim sekaligus dalam satu transaksi tanpa beban registrasi akun `auth.users`, menyelesaikan pembayaran instan via Midtrans (QRIS/VA) dengan reservasi kuota 1 jam, melengkapi berkas secara mandiri (*self-service draft*), hingga verifikasi panitia dan penerbitan QR Code kehadiran pada hari-H.

---

## 2. Problem Statement & Key Solutions

| Masalah di Sistem Sebelumnya | Solusi pada Arsitektur Baru MRC |
| :--- | :--- |
| **Pencemaran Data & Akun Zombie:** Ratusan peserta luar mengotori tabel `auth.users` Supabase organisasi untuk akun sekali pakai. | **Zero Guest Auth:** Pendaftar tidak membuat akun. Akses menggunakan **Token Link Ticket** (`/portal/[secure-token]`) berkriptografi tinggi. |
| **Kalah Cepat Berebut Kuota (*War Ticket*):** Pendaftar terhambat harus unggah foto/KTM saat checkout, menyebabkan kuota habis di tengah form. | **Bayar Dulu, Berkas Belakangan:** Checkout murni data teks dalam 60 detik. Pengunggahan berkas dilakukan santai di portal setelah kuota aman. |
| **Pendaftar Mengisi Asal & Minta Revisi Manual:** Admin dibanjiri tiket permohonan ubah nama/foto yang typo di WhatsApp. | **Self-Service Draft Status:** Sebelum diajukan (*submit*), pembina bebas edit nama/foto berkali-kali tanpa perlu persetujuan admin. |
| **Multi-Transaksi Terpisah:** Pembina yang membawa 3 tim harus checkout dan transfer bank 3 kali terpisah. | **Keranjang Belanja (*Cart*):** 1 pendaftar bisa memasukkan banyak tim (kategori sama/beda) dan membayar dalam 1 invoice Midtrans. |
| **Kuota Overbooking / Terkunci Mati:** Transaksi yang belum dibayar mengunci kuota selamanya atau overbooking. | **1-Hour Quota Hold:** Kuota dikunci persis 1 jam sejak klik bayar. Jika gagal/kedaluwarsa, kuota otomatis kembali dilepas ke publik. |

---

## 3. User Personas & Roles

1. **Pembina / Koordinator Pendaftar (Eksternal):**
   - Guru pembina SMA/SMK atau ketua delegasi perguruan tinggi.
   - Bertanggung jawab memilih kategori, membayar tagihan kolektif, mengumpulkan berkas siswa, dan mencetak ID card/QR tiket.
2. **Panitia Verifikator (Internal UKM Robotik):**
   - Panitia divisi pendaftaran/lomba yang bertugas memeriksa validitas berkas (kartu pelajar, batasan usia, keaslian dokumen).
   - Memiliki wewenang: *Lolos Verifikasi* atau *Minta Revisi* (dengan catatan perbaikan).
3. **Operator Registrasi Hari-H (Internal UKM Robotik):**
   - Panitia meja registrasi di lokasi lomba yang bertugas memindai QR Code peserta, mencatat kehadiran fisik tim, dan menyerahkan kokarde.
4. **Super Admin:**
   - Mengelola kategori lomba, harga tiket, batas kuota, pembagian hak akses panitia, rekonsiliasi keuangan Midtrans, dan audit sistem.

---

## 4. End-to-End User Journey & Workflows

### 4.0. Arsitektur Halaman Publik & Landing Page (`/`)
Landing page `mrc.robotik-pnp.com` dirancang sebagai etalase konversi utama dengan performa tinggi (ISR, loading cepat) dan informasi komprehensif:
1. **Hero Section:**
   - Judul & Tema Resmi MRC tahun berjalan.
   - Countdown timer dinamis menuju penutupan pendaftaran.
   - Call-to-Action (CTA) ganda: *"Daftar Sekarang"* (scroll ke katalog lomba) dan *"Cek Status Tiket"* (modal **Magic Link Lookup** via Email/WA).
   - Modal lookup dilindungi Cloudflare Turnstile dan rate limit maksimal 5 percobaan/menit. Sistem tidak menampilkan URL `/portal/[secure-token]`, token, maupun data tim di layar; sistem hanya mengirim ulang tautan rahasia ke Email dan/atau WhatsApp yang telah terdaftar lalu menampilkan respons generik: *"Jika data terdaftar, tautan akses portal telah dikirimkan ke Email/WhatsApp Anda"*.
2. **Katalog Kategori Lomba & Kuota Realtime:**
   - Kartu interaktif untuk setiap cabang lomba (Line Follower, Robot Sumo, dll).
   - Informasi biaya pendaftaran, jenjang peserta (SD/SMP/SMA/Umum), dan batas personil tim.
   - **Indikator Kuota Realtime:** Progress bar kuota (tersedia, direservasi, penuh) dengan badge dinamis: `Tersedia`, `Sisa Sedikit`, atau `Penuh`.
   - Tombol *"Pilih Kategori"* untuk membuka drawer form input tim ke keranjang.
3. **Timeline & Jadwal Kompetisi:**
   - Roadmap tahapan waktu: Pendaftaran Early/Reguler $\rightarrow$ Batas Pengunggahan Berkas $\rightarrow$ Technical Meeting (TM) $\rightarrow$ Hari-H Pertandingan.
4. **Buku Panduan & Aturan (Rulebook):**
   - Tautan unduh PDF Rulebook resmi per cabang lomba.
   - Ringkasan aturan teknis dan dimensi robot.
5. **Frequently Asked Questions (FAQ):**
   - Accordion interaktif seputar pembayaran Midtrans, alur revisi dokumen, dan fasilitas hari-H.
6. **Lokasi & Kontak Panitia:**
   - Embed denah lokasi kampus PNP dan kontak WhatsApp resmi panitia pendaftaran.
7. **Floating Cart Button:**
   - Tombol melayang di pojok kanan bawah yang menampilkan badge jumlah tim di keranjang dan total tagihan akumulatif.

---

### 4.1. Alur Pendaftaran & Pembayaran (Front-Office)
1. **Pengecekan Kuota Realtime:**
   - Pengunjung membuka `mrc.robotik-pnp.com`.
   - Melihat daftar cabang lomba beserta informasi sisa kuota yang terbarui secara realtime/revalidasi cepat.
2. **Pengisian Form Tim:**
   - Memilih kategori (misal: *Line Follower Analog*).
   - Mengisi data teks: Nama Tim, Nama Ketua, Nama Anggota (1-3 orang sesuai batas kategori).
   - Klik **"Masukkan ke Keranjang"**.
3. **Multi-Tim & Keranjang Belanja:**
   - Pendaftar dapat menambah tim lain (kategori sama atau berbeda).
   - Halaman `/keranjang` menyimpan state tim di `localStorage` (anti-hilang jika browser me-refresh).
   - Total tagihan terakumulasi secara otomatis.
4. **Checkout Kolektif:**
   - Pendaftar mengisi data kontak penanggung jawab satu kali: Nama Pembina, WhatsApp, Email, dan Asal Instansi/Sekolah.
   - Pendaftar menyelesaikan validasi Cloudflare Turnstile (pencegah bot).
   - Menekan tombol **"Checkout & Bayar"**.
5. **Reservasi Kuota & Payment Gateway (Midtrans):**
   - Sistem membuat record `orders` dan `order_items` di Supabase 2 dengan status `PENDING`.
   - Kuota kategori masing-masing tim direservasi dengan batas waktu **1 jam** dan `expires_at = now() + interval '1 hour'`.
   - Payload pembuatan transaksi Midtrans Snap wajib menyertakan `expiry` dengan `duration: 60` dan `unit: 'minutes'` agar masa berlaku pembayaran persis sinkron dengan `expires_at` di database.
   - `snap_token` dan `snap_redirect_url` disimpan pada order. Selama order masih `PENDING` dan belum melewati `expires_at`, pendaftar yang menutup atau me-refresh halaman dapat melanjutkan pembayaran menggunakan transaksi Snap yang sama tanpa membuat reservasi baru.
   - Menampilkan antarmuka Midtrans Snap / Core API (pilihan: QRIS atau Virtual Account bank utama).
   - Jika pembayaran berhasil: Webhook Midtrans memperbarui status order menjadi `PAID` secara instan, kuota permanen terpotong, keranjang di `localStorage` dihapus, serta tautan portal dan konfirmasi lunas dikirim melalui Email/WhatsApp.
   - Pada `finish redirect URL` Midtrans, sesi browser yang baru saja menyelesaikan checkout wajib menampilkan tombol darurat **"Salin Link Portal Tiket"** dan **"Buka Portal Sekarang"**. Akses fallback hanya diberikan setelah sesi checkout tervalidasi server-side dan berfungsi sebagai cadangan jika email masuk Spam atau pengiriman WhatsApp masih mengantre.
   - Jika waktu 1 jam habis tanpa pembayaran: fungsi pembersihan atomik yang dijalankan `pg_cron` setiap 5 menit mengubah status `PENDING` menjadi `EXPIRED` dan melepaskan seluruh reservasi kuota terkait dalam satu transaksi database, termasuk ketika webhook Midtrans gagal atau browser telah ditutup.

---

### 4.2. Alur Pengelolaan Berkas Mandiri (Portal Tiket Pembina)
1. **Akses Portal Tiket:**
   - Setelah lunas, pembina menerima email/WhatsApp berisi **Tautan Unik Tiket** (misal: `mrc.robotik-pnp.com/portal/[token-uuid-v4]`).
   - Menu **"Cek Status Pendaftaran"** menggunakan **Magic Link Lookup**: pembina memasukkan Email atau Nomor WhatsApp, menyelesaikan Cloudflare Turnstile, lalu sistem menerapkan rate limit maksimal 5 percobaan/menit dan mengirim ulang tautan rahasia portal ke Email dan/atau WhatsApp yang terdaftar.
   - Hasil lookup dilarang keras menampilkan URL `/portal/[secure-token]`, nilai token, atau data tim secara langsung. Untuk mencegah enumerasi akun/IDOR, respons layar selalu generik: *"Jika data terdaftar, tautan akses portal telah dikirimkan ke Email/WhatsApp Anda"*.
   - Khusus pada `finish redirect URL` setelah checkout berhasil, browser dengan sesi checkout yang tervalidasi dapat memakai tombol darurat **"Salin Link Portal Tiket"** atau **"Buka Portal Sekarang"** tanpa menunggu notifikasi.
2. **Pengisian Dokumen Mandiri (Status: `DRAFT_BERKAS`):**
   - Di halaman portal, pembina melihat kartu seluruh tim yang didaftarkan.
   - Pembina dapat mengubah nama siswa jika ada typo, mengunggah kartu pelajar/KTM, dan pas foto anggota.
   - Bucket Supabase Storage `mrc-documents` bersifat **Private** dan tidak memberikan izin `INSERT` kepada role `anon`.
   - Foto dikompresi otomatis di browser (`browser-image-compression`). Setelah pembina memilih file, klien memanggil **Next.js Server Action** dengan menyertakan `access_token` tiket. Server Action mencocokkan token dengan order, memastikan tim terkait berstatus `DRAFT_BERKAS` atau `REVISION_REQUIRED`, menentukan path objek yang diizinkan, lalu menerbitkan **Supabase Signed Upload URL** yang berlaku singkat selama **2 menit**.
   - Browser mengunggah file terkompresi langsung ke `mrc-documents` melalui Signed Upload URL tersebut tanpa meneruskan payload file melalui Vercel. Pembacaan dokumen di portal pembina maupun dashboard admin menggunakan **Signed Read URL** berdurasi terbatas, bukan URL publik.
   - Pembina bebas mengedit berkas berkali-kali tanpa persetujuan panitia.
3. **Penguncian & Pengajuan Verifikasi (Status: `SUBMITTED`):**
   - Setelah semua anggota dan berkas lengkap, pembina menekan tombol **"Ajukan Verifikasi Berkas"**.
   - Data tim langsung terkunci (*read-only*) dan masuk ke antrean periksa panitia.
4. **Penanganan Revisi (Status: `REVISION_REQUIRED`):**
   - Jika panitia menolak salah satu berkas (misal: kartu pelajar buram), status tim berubah menjadi `REVISION_REQUIRED` disertai catatan alasan panitia.
   - Akses edit terbuka kembali hanya untuk bagian yang diminta revisi.
   - Pembina memperbaiki berkas dan menekan tombol **"Ajukan Ulang Verifikasi"**.

---

### 4.3. Back-Office Admin & Dashboard Manajemen Panitia (`/admin/*`)
Dashboard admin diakses oleh Panitia Pelaksana dan Super Admin melalui otentikasi Supabase SSR di `/admin/login`. Terdiri dari 5 modul esensial:

1. **Dashboard Overview (`/admin/dashboard`):**
   - **Metrik Utama (KPI):** Total Transaksi Masuk, Nominal Pembayaran Lunas (Midtrans), Total Tim Terdaftar, dan Tim Siap Bertanding.
   - **Status Breakdown:** Grafik komposisi tim per kategori lomba dan status berkas (`Draft`, `Submitted`, `Verified`, `Revision Required`).
   - **Notifikasi Antrean:** Angka peringatan tim yang membutuhkan aksi verifikasi segera.
2. **Manajemen Verifikasi Berkas (`/admin/verifikasi`):**
   - Tabel filterable berdasarkan kategori lomba dan status pendaftaran.
   - Fitur pencarian instan nama tim, asal sekolah, atau nomor invoice.
   - **Modal Dokumen Preview:** Penampil kartu pelajar/KTM dan foto anggota tanpa memicu download manual.
   - Tombol Keputusan:
     - **"Lolos Verifikasi"** $\rightarrow$ Status tim menjadi `VERIFIED`, memicu terbitnya ID Card & Tiket QR.
     - **"Minta Revisi"** $\rightarrow$ Modal catatan koreksi yang langsung tampil di portal tiket pembina dan memicu notifikasi revisi melalui Resend (Email) serta WhatsApp Gateway API.
3. **Manajemen Transaksi & Keuangan (`/admin/transaksi`):**
   - Rekapitulasi seluruh invoice Midtrans (`order_code`, nama penanggung jawab, total bayar, metode pembayaran).
   - Sinkronisasi status manual dengan API Midtrans (jika terjadi keterlambatan webhook).
   - Tombol **"Ekspor Rekapitulasi (Excel/CSV)"** untuk pelaporan pertanggungjawaban panitia (LPJ).
4. **Meja Registrasi Hari-H / Check-in Desk (`/admin/checkin`):**
   - Modul scanner kamera langsung di browser untuk memindai QR Code tiket peserta.
   - Pencatatan kehadiran real-time (`CHECKED_IN`) dengan timestamp akurat.
   - Checklist serah terima kokarde fisik per personil pada `team_members`: Ketua, setiap Anggota, dan Guru Pembina, masing-masing dengan status serta timestamp penerimaan tersendiri.
   - Pencarian manual (fallback jika HP peserta kehabisan baterai).
5. **Pengaturan Master Lomba (`/admin/pengaturan` - Super Admin Only):**
   - Tambah/edit cabang kategori lomba, penyesuaian biaya pendaftaran, dan batasan kuota.
   - Toggle sakelar status pendaftaran (Buka / Tutup / Kuota Terkunci).
   - Manajemen akun panitia pelaksana (Role: `admin_verifikator`, `admin_checkin`, `super_admin`).

---

### 4.4. Alur Hari-H & Registrasi Ulang (Check-in Desk)
1. **Penerbitan QR Code & ID Card:**
   - Tim yang berstatus `VERIFIED` akan memunculkan tombol **"Unduh ID Card & Tiket QR"** di portal pembina.
   - QR Code berisi payload token unik kehadiran tim terenkripsi/terverifikasi.
2. **Pemindaian di Meja Registrasi (Check-in Scanner):**
   - Operator panitia membuka scanner kamera via `/admin/checkin`.
   - Mengarahkan kamera ke QR Code tim peserta.
   - Sistem mencatat timestamp kehadiran, menandai tim `CHECKED_IN`, dan menampilkan checklist serah-terima kokarde fisik per personil (Ketua, setiap Anggota, dan Pembina). Setiap aksi mencatat `badge_received = true` dan `badge_received_at` pada personil terkait tanpa mengubah status check-in tim secara keseluruhan.

---

## 5. Technical Architecture & Database Schema Overview

### 5.1. Tech Stack
- **Framework:** Next.js 16.2.x (App Router, Server Actions, TypeScript Strict)
- **Database & Storage:** Supabase 2 (PostgreSQL + RLS + `pg_cron` + Private Storage Bucket `mrc-documents` + Storage Bucket `mrc-badges`)
- **Payment Gateway:** Midtrans (Snap / Core API + Webhook Route Handler)
- **Notification & Messaging:** Resend (Transactional Email API) dan WhatsApp Gateway API (Fonnte / Watzap) untuk tautan portal, konfirmasi lunas, serta notifikasi revisi berkas
- **Security & Bot Protection:** Cloudflare Turnstile (`@marsidev/react-turnstile`)
- **Client Utilities:** `browser-image-compression`, `lucide-react`, `sonner`, `tailwind-merge`

### 5.2. Skema Entitas Inti Basis Data (Supabase 2)

```
[ orders ] (1 transaksi pembayaran)
  ├── id (UUID, PK)
  ├── order_code (VARCHAR, unique: 'MRC-2026-XXXX')
  ├── access_token (UUID, unique: token rahasia portal pendaftar)
  ├── registrant_name (VARCHAR: nama pembina/pj)
  ├── registrant_email (VARCHAR)
  ├── registrant_phone (VARCHAR)
  ├── institution_name (VARCHAR)
  ├── total_amount (DECIMAL)
  ├── payment_status ('PENDING', 'PAID', 'EXPIRED', 'FAILED')
  ├── payment_method (VARCHAR: 'QRIS', 'VA_BCA', dll)
  ├── midtrans_transaction_id (VARCHAR)
  ├── snap_token (VARCHAR, nullable)
  ├── snap_redirect_url (TEXT, nullable)
  ├── expires_at (TIMESTAMPTZ: now() + 1 hour)
  └── paid_at (TIMESTAMPTZ)

[ order_items / teams ] (1 tim per cabang lomba)
  ├── id (UUID, PK)
  ├── order_id (UUID, FK -> orders.id)
  ├── category_id (UUID, FK -> categories.id)
  ├── team_name (VARCHAR)
  ├── price_at_purchase (DECIMAL: histori harga terkunci saat checkout)
  ├── team_status ('DRAFT_BERKAS', 'SUBMITTED', 'REVISION_REQUIRED', 'VERIFIED', 'DISQUALIFIED')
  ├── revision_notes (TEXT, catatan dari panitia)
  ├── checkin_status (BOOLEAN, default false)
  ├── checked_in_at (TIMESTAMPTZ)
  └── qr_checkin_code (VARCHAR, unique token scan hari-H)

[ team_members ] (Data personil tim)
  ├── id (UUID, PK)
  ├── team_id (UUID, FK -> teams.id)
  ├── role ('LEADER', 'MEMBER', 'ADVISOR')
  ├── full_name (VARCHAR)
  ├── identity_number (VARCHAR: NISN / NIM / NIK)
  ├── identity_card_url (TEXT: path supabase storage)
  ├── photo_url (TEXT: path supabase storage)
  ├── badge_received (BOOLEAN, default false)
  └── badge_received_at (TIMESTAMPTZ, nullable)

[ categories ] (Master kategori lomba)
  ├── id (UUID, PK)
  ├── name (VARCHAR: 'Line Follower Analog', 'Robot Sumo 3kg', dll)
  ├── slug (VARCHAR, unique)
  ├── registration_fee (DECIMAL)
  ├── max_quota (INTEGER)
  ├── current_reserved_quota (INTEGER)
  ├── current_paid_quota (INTEGER)
  ├── min_members (INTEGER)
  ├── max_members (INTEGER)
  └── is_active (BOOLEAN)

[ admin_profiles ] (Profil dan otorisasi panitia; relasi 1-to-1 dengan auth.users)
  ├── id (UUID, PK, FK -> auth.users.id)
  ├── full_name (VARCHAR)
  ├── role ('super_admin', 'admin_verifikator', 'admin_checkin')
  ├── is_active (BOOLEAN, default true)
  └── created_at (TIMESTAMPTZ)
```

Row Level Security (RLS) Supabase membatasi hak baca/tulis tabel operasional berdasarkan `role` dan `is_active` pada `admin_profiles`. Akun tamu tidak memperoleh akses langsung ke tabel atau bucket privat; seluruh operasi tamu yang sensitif divalidasi melalui Server Action/Route Handler server-side.

---

## 6. Non-Functional Requirements & Vercel Free Plan Optimization

1. **Efisiensi Kuota Vercel Free Plan:**
   - **Private Direct Client Upload:** Bucket `mrc-documents` wajib **Private** dan kebijakan Storage dilarang memberikan `INSERT` langsung kepada role `anon`.
   - **Signed Upload Flow:** Setelah kompresi dan pemilihan file, browser memanggil Next.js Server Action dengan `access_token` tiket. Server memvalidasi kecocokan token terhadap order, memastikan `team_status` adalah `DRAFT_BERKAS` atau `REVISION_REQUIRED`, menetapkan path objek yang diizinkan, lalu menerbitkan Supabase Signed Upload URL dengan TTL **2 menit**. File kemudian diunggah langsung dari browser ke Storage sehingga payload tidak melewati fungsi Vercel.
   - **Signed Read Flow:** Preview atau unduhan berkas pada portal pembina dan dashboard admin hanya menggunakan Signed Read URL berdurasi terbatas setelah otorisasi server-side; path Storage maupun bucket tidak dibuat publik.
   - **Kompresi Klien:** Seluruh foto dikompresi di browser ke resolusi maksimal 1280px dan ukuran < 300 KB sebelum diunggah.
   - **Bypass Vercel Image Optimization:** Gambar berkas di dashboard panitia menggunakan mode `unoptimized` atau tag `<img>` standar agar tidak memakan jatah 1.000 gambar/bulan.
   - **ISR Caching:** Halaman landing, detail cabang lomba, dan rulesbook menggunakan Incremental Static Regeneration (`revalidate = 3600`) sehingga ribuan pengunjung disajikan langsung dari Edge CDN Vercel.
2. **Ketahanan Transaksi & Anti-Race Condition:**
   - Pengurangan kuota dan masa tahan kuota 1 jam dijalankan melalui PostgreSQL Stored Procedure / Function dengan row locking (`FOR UPDATE`) untuk mencegah dua tim merebut sisa 1 slot terakhir secara bersamaan (*overbooking protection*).
   - Payload transaksi Midtrans Snap wajib memakai `expiry.duration = 60` dan `expiry.unit = 'minutes'`, sinkron dengan nilai `orders.expires_at` yang ditetapkan saat reservasi dibuat.
   - Ekstensi PostgreSQL `pg_cron` pada Supabase dijadwalkan setiap **5 menit** untuk memanggil fungsi cleanup atomik. Fungsi tersebut mengunci order kedaluwarsa, mengubah hanya `payment_status = 'PENDING'` dengan `expires_at < now()` menjadi `EXPIRED`, lalu mengurangi `categories.current_reserved_quota` berdasarkan jumlah tim pada order terkait dalam transaksi database yang sama.
   - Fungsi cleanup wajib idempoten dan terserialisasi terhadap handler webhook: reservasi hanya dilepas jika transisi `PENDING` $\rightarrow$ `EXPIRED` berhasil, sehingga retry cron atau webhook terlambat tidak menyebabkan kuota dikurangi dua kali.
3. **Keamanan Token Tiket:**
   - Akses portal tiket `/portal/[secure-token]` menggunakan UUID v4 yang tidak berurutan secara sekuensial untuk mencegah enumerasi IDOR.
   - Fitur **Magic Link Lookup** menerima Email atau Nomor WhatsApp, dilindungi Cloudflare Turnstile dan Upstash Redis Rate Limiting (maksimal 5 percobaan/menit), lalu hanya mengirim ulang tautan portal ke Email dan/atau WhatsApp yang sudah tercatat.
   - Endpoint dan UI lookup dilarang keras mengembalikan atau menampilkan URL `/portal/[secure-token]`, token, keberadaan akun, maupun data tim. Semua hasil memakai respons generik: *"Jika data terdaftar, tautan akses portal telah dikirimkan ke Email/WhatsApp Anda"*.
   - Token portal hanya boleh diterima melalui tautan rahasia yang dikirim provider notifikasi atau fallback `finish redirect URL` untuk sesi checkout yang baru tervalidasi; token tidak dicatat pada log aplikasi, analytics, maupun pesan error.

---

## 7. Delivery Milestones & Phasing

- **Fase 1: Setup Proyek & Master Database (Minggu 1)**
  - Inisialisasi repo `mrc-robotik-pnp` Next.js 16.
  - Setup instance Supabase 2 & eksekusi migrasi skema tabel `categories`, `orders`, `teams`, `team_members`, dan `admin_profiles` beserta kebijakan RLS berbasis role panitia.
  - Konfigurasi ekstensi `pg_cron`, jadwal cleanup order kedaluwarsa setiap 5 menit, serta fungsi pelepasan kuota atomik.
  - Konfigurasi bucket Private `mrc-documents`, kebijakan akses Signed Upload/Read URL, dan validasi Server Action untuk upload tamu tanpa `auth.users`.
  - Integrasi Resend dan WhatsApp Gateway API (Fonnte / Watzap) untuk pengiriman tautan portal, konfirmasi lunas, serta notifikasi revisi.
  - Integrasi SDK Midtrans Snap & webhook test.
- **Fase 2: Keranjang Belanja & Checkout Midtrans (Minggu 2)**
  - Halaman katalog lomba & sisa kuota realtime.
  - State management keranjang belanja (`localStorage` sync).
  - Alur checkout kolektif & penguncian kuota 1 jam.
  - Handler webhook sukses Midtrans $\rightarrow$ penerbitan akses token portal.
- **Fase 3: Portal Tiket Mandiri & Upload Berkas (Minggu 3)**
  - Halaman portal pendaftar `/portal/[token]`.
  - Form draft tim, ganti nama, dan *direct upload* berkas kompresi.
  - Tombol penguncian data (*Submit Verifikasi*).
- **Fase 4: Back-Office Panitia & Scanner Hari-H (Minggu 4)**
  - Panel admin verifikasi berkas panitia (`/admin/verifikasi`).
  - Fitur *"Lolos"* / *"Minta Revisi"*.
  - Generator QR Code ID Card peserta.
  - Modul pemindai kamera registrasi ulang hari-H (`/admin/checkin`).
