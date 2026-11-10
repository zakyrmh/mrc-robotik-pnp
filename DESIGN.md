# Minangkabau Robot Contest (MRC) — Design System & Style Guide

> **Sistem Desain Tunggal (Single Source of Truth)** untuk Portal Event-Commerce, Pendaftaran Kompetisi, Portal Mandiri Pembina, dan Back-Office Panitia **Minangkabau Robot Contest (`mrc.robotik-pnp.com`)** oleh UKM Robotik Politeknik Negeri Padang.
> Mengusung konsep **Clean Institutional Event-Commerce** dengan arsitektur **100% Light Mode Only** untuk menjamin kejelasan transaksi pembayaran, ketajaman verifikasi berkas identitas, dan akurasi pemindaian QR Code kehadiran hari-H.

## Daftar Isi

- [1. Prinsip Desain](#1-prinsip-desain)
- [2. Brand Identity](#2-brand-identity)
- [3. Warna (Light-Only Color Palette)](#3-warna-light-only-color-palette)
- [4. Tipografi & Angka Tabular](#4-tipografi--angka-tabular)
- [5. Layout & Grid](#5-layout--grid)
- [6. Spacing System](#6-spacing-system)
- [7. Border Radius & Elevation](#7-border-radius--elevation)
- [8. Komponen UI & Event-Commerce](#8-komponen-ui--event-commerce)
- [9. Ikon & Ilustrasi](#9-ikon--ilustrasi)
- [10. Gambar, Berkas Peserta & Optimasi Kuota Vercel](#10-gambar-berkas-peserta--optimasi-kuota-vercel)
- [11. Motion & Animasi](#11-motion--animasi)
- [12. Responsive & Breakpoints](#12-responsive--breakpoints)
- [13. Aksesibilitas (a11y)](#13-aksesibilitas-a11y)
- [14. Voice & Tone (Microcopy Event-Commerce)](#14-voice--tone-microcopy-event-commerce)
- [15. Penamaan File & Struktur Aset](#15-penamaan-file--struktur-aset)
- [16. Do's & Don'ts](#16-dos--donts)
- [17. Referensi & Tools](#17-referensi--tools)

---

## 1. Prinsip Desain

1. **Clean Institutional Event-Commerce** — Memadukan wibawa akademik Politeknik Negeri Padang dengan kecepatan konversi *e-commerce* modern: tata letak lapang (*generous whitespace*), alur checkout bebas distraksi, dan penekanan kuat pada status kuota serta batas waktu transaksi.
2. **High-Clarity Light Mode Only** — Sistem mengunci tampilan pada **Mode Terang Permanen** (`color-scheme: light`) tanpa dukungan Dark Mode. Keputusan fungsional ini memastikan:
   - Akurasi optik maksimal saat kamera memindai QR Code tiket peserta di meja registrasi hari-H.
   - Keaslian warna dan ketajaman foto Kartu Pelajar/KTM tidak terdistorsi saat diperiksa panitia verifikator.
   - Rasa aman dan familiaritas tinggi bagi guru pembina sekolah maupun koordinator kampus saat melakukan transaksi pembayaran kolektif.
3. **Conversion & Action-First** — Hirarki visual memprioritaskan informasi sisa kuota realtime, kemudahan pengisian keranjang multi-tim dalam hitungan detik (*war ticket*), dan visibilitas status kelengkapan dokumen.
4. **Harmoni Warna 70-20-10** — $70\%$ latar terang netral (`#ffffff` & `#f8fafc`), $20\%$ elemen struktural identitas UKM Robotik PNP (*Navy Soft* `#3b5b84`), dan $10\%$ aksen kompetisi & urgensi kuota (*Orange PNP* `#f0975a` / `#c25e1a`).
5. **Accessible & Semantic by Default** — Mematuhi standar WCAG 2.2 Level AA pada latar terang, navigasi keyboard utuh, serta penggunaan token semantik standar **shadcn/ui** dan **Tailwind CSS v4**.

---

## 2. Brand Identity

| Atribut | Deskripsi |
| :--- | :--- |
| **Nama Produk** | Minangkabau Robot Contest XI (MRC XI) Portal & Website Resmi |
| **Penyelenggara** | Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang (`mrc.robotik-pnp.com`) |
| **Karakteristik Utama** | Semangat & Keanggunan Budaya Minangkabau dipadu dengan Presisi Rekayasa Robotika Modern |
| **Tagline & Semangat** | *"Mesin. Logika. Juara."* • Semangat Kompetisi: *Sportif, Presisi, Berdaya Saing Nasional* |
| **Kepribadian Brand** | Resmi, Berwibawa, Kredibel, Modern, Kompetitif, Berintegritas Tinggi |
| **Target Audiens Eksternal** | Guru Pembina (SD/SMP/SMA/SMK), Dosen Pembimbing, Peserta Lomba, Pengunjung Tribun, Kurator Puspresnas |
| **Target Audiens Internal** | Panitia Verifikator Berkas, Operator Registrasi Hari-H (Check-in Desk), Super Admin MRC |
| **Ko-Branding Logo** | Logo Resmi MRC (edisi tahun berjalan) bersanding sejajar dengan Logo Resmi UKM Robotik PNP & Logo PNP pada Navbar/Footer (format SVG / WebP transparan) |

---

## 3. Warna (Light-Only Color Palette)

Sistem warna hanya mendefinisikan token `:root` untuk **Light Mode**. Dilarang menambahkan blok `.dark`, memasang `next-themes`, atau menggunakan prefix class `dark:*` di seluruh komponen.

### 3.1 Warna Utama (Brand & Competition Accent)

| Token Semantik | Nilai Hex | Peran & Aturan Penggunaan |
| :--- | :--- | :--- |
| `--color-primary` | `#3b5b84` | **Navy Soft** — Warna utama brand, tombol CTA primer (*Checkout & Bayar*, *Ajukan Verifikasi*), indikator navigasi aktif |
| `--color-primary-hover` | `#2f4a6d` | State `hover` dan `active` pada tombol utama |
| `--color-primary-foreground` | `#ffffff` | Teks putih tajam di atas latar `--color-primary` |
| `--color-primary-soft` | `#eaf1f8` | Latar badge kategori lomba, highlight baris terpilih, latar ikon fitur |
| `--color-accent` | `#f0975a` | **Orange PNP** — Elemen dekoratif kompetisi, bar progres kuota menipis, aksen garis/ikon |
| `--color-accent-strong` | `#c25e1a` | **Accessible Deep Orange** — Teks highlight kompetisi, harga *Early Bird*, & teks urgensi di atas latar putih/terang (lulus kontras WCAG AA $> 4.5:1$) |
| `--color-accent-soft` | `#fff7ed` | Latar banner informasi penting kompetisi dan badge pengumuman *Early Bird* |

### 3.2 Warna Netral & Permukaan (Light Surfaces)

| Token Semantik | Nilai Hex | Peran & Aturan Penggunaan |
| :--- | :--- | :--- |
| `--color-background` | `#ffffff` | Kanvas utama halaman publik, form checkout, dan latar aman QR Code |
| `--color-surface` (`--secondary`) | `#f8fafc` | Latar sekunder halaman dashboard (`/portal/*`, `/admin/*`), zebra-stripe tabel, dan panggung pratinjau dokumen |
| `--color-muted` | `#f1f5f9` | Latar header tabel, skeleton loader, input disabled, dan badge status draf |
| `--color-card` | `#ffffff` | Kontainer kartu cabang lomba, kartu tim, dialog modal, dan drawer keranjang |
| `--color-border` | `#e5e7eb` | Garis batas 1px standar kartu, pembatas seksi, dan border tabel |
| `--color-border-strong` | `#cbd5e1` | Garis batas input form saat idle agar batas kolom jelas bagi seluruh usia pengguna |
| `--color-foreground` | `#1f2937` | Teks utama (H1–H4), nama tim, nominal tagihan, dan metrik KPI |
| `--color-text-secondary` | `#374151` | Paragraf deskripsi lomba, syarat ketentuan, dan isi tabel |
| `--color-muted-foreground` | `#6b7280` | Metadata waktu, teks bantu di bawah input, placeholder, dan catatan kaki |

### 3.3 Warna Semantik & Pemetaan Status Operasional MRC

Setiap status pada database `orders` dan `teams` wajib dipetakan secara konsisten menggunakan kombinasi warna berikut di Portal Pembina maupun Dashboard Admin:

| Kategori Semantik | Teks / Ikon | Latar Soft | Border | Pemetaan Status Sistem MRC |
| :--- | :--- | :--- | :--- | :--- |
| **Neutral / Draft** | `#475569` | `#f1f5f9` | `#cbd5e1` | `DRAFT_BERKAS` (Sedang dilengkapi pembina) |
| **Info / In-Review** | `#0369a1` | `#e0f2fe` | `#bae6fd` | `SUBMITTED` (Menunggu pemeriksaan verifikator) |
| **Warning / Action** | `#b45309` | `#fef3c7` | `#fde68a` | `PENDING` (Menunggu bayar 1 jam), `REVISION_REQUIRED` (Perlu perbaikan berkas), Kuota `Sisa Sedikit` ($< 20\%$) |
| **Success / Verified** | `#15803d` | `#dcfce7` | `#bbf7d0` | `PAID` (Lunas), `VERIFIED` (Lolos berkas & QR terbit), `CHECKED_IN` (Hadir hari-H), Kuota `Tersedia` |
| **Destructive / Closed** | `#b91c1c` | `#fee2e2` | `#fecaca` | `EXPIRED` (Lewat 1 jam), `FAILED`, `DISQUALIFIED`, Kuota `Penuh` |

### 3.4 Konfigurasi Referensi `globals.css` (Tailwind v4 & shadcn/ui)

~~~css
:root {
  color-scheme: light;
  --background: #ffffff;
  --foreground: #1f2937;
  --card: #ffffff;
  --card-foreground: #1f2937;
  --popover: #ffffff;
  --popover-foreground: #1f2937;
  --primary: #3b5b84;
  --primary-hover: #2f4a6d;
  --primary-foreground: #ffffff;
  --primary-soft: #eaf1f8;
  --secondary: #f8fafc;
  --secondary-foreground: #374151;
  --muted: #f1f5f9;
  --muted-foreground: #6b7280;
  --accent: #fff7ed;
  --accent-foreground: #c25e1a;
  --accent-brand: #f0975a;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --border: #e5e7eb;
  --input: #cbd5e1;
  --ring: #3b5b84;
  --radius: 0.625rem;
}
~~~

---

## 4. Tipografi & Angka Tabular

Sistem tipografi membatasi **2 font web** ditambah **1 font monospace sistem** untuk performa pemuatan cepat saat lonjakan trafik pendaftaran.

### 4.1 Font Family

| Peran | Font Family | Fallback Stack | Penggunaan di MRC Portal |
| :--- | :--- | :--- | :--- |
| **Display / Heading** | `Plus Jakarta Sans` | `Inter, ui-sans-serif, system-ui, sans-serif` | Judul Hero MRC, H1–H4, nama cabang lomba, angka KPI Dashboard |
| **Body / Interface** | `Inter` | `ui-sans-serif, system-ui, sans-serif` | Form pendaftaran, label input, tabel panitia, FAQ, catatan revisi |
| **Monospace & Numeric** | `ui-monospace` | `"SFMono-Regular", Menlo, Consolas, monospace` | Kode order (`MRC-2026-XXXX`), nominal Rupiah, hitung mundur waktu (*countdown*), NISN/NIM, token tiket |

### 4.2 Type Scale (Mobile-First dengan `clamp()`)

| Token | Nilai (`clamp` / `rem`) | Resolusi Relatif | Weight | Line Height | Penggunaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-micro` | `0.6875rem` | 11px | 600 | 1.3 | Badge status (`VERIFIED`, `PAID`), jenjang lomba (`SMA/SMK`) |
| `--text-sm` | `0.8125rem` | 13px | 400 / 500 | 1.4 | Teks bantu input, timestamp tabel, syarat ukuran file |
| `--text-base` | `clamp(0.875rem, 0.8rem + 0.2vw, 0.9375rem)` | 14px – 15px | 400 | 1.65 | Deskripsi cabang lomba, panduan unggah berkas, FAQ |
| `--text-md` | `clamp(1rem, 0.9rem + 0.4vw, 1.125rem)` | 16px – 18px | 600 | 1.4 | Judul kartu kategori lomba, nama tim di portal, H4 |
| `--text-lg` | `clamp(1.125rem, 1rem + 0.6vw, 1.375rem)` | 18px – 22px | 600 | 1.35 | Sub-judul seksi, total tagihan keranjang, H3 |
| `--text-xl` | `clamp(1.375rem, 1.1rem + 1vw, 1.75rem)` | 22px – 28px | 700 | 1.25 | Judul seksi halaman utama (Katalog, Timeline), H2 |
| `--text-2xl` | `clamp(1.75rem, 1.3rem + 1.8vw, 2.5rem)` | 28px – 40px | 700 | 1.15 | Judul utama Hero Landing Page MRC, H1 |

### 4.3 Aturan Tipografi Kritis

- **Wajib `tabular-nums`:** Seluruh elemen harga (`Rp 150.000`), sisa kuota (`12 / 32 Slot`), dan *countdown timer* (`00:58:42`) wajib menambahkan utility class `tabular-nums` agar lebar digit tidak bergeser/bergoyang saat nilai berubah setiap detik.
- **Heading Balance:** Gunakan `text-balance` dan `tracking-tight` (`-0.02em`) pada H1–H3.
- **Keterbacaan Form & Paragraf:** Panjang baris instruksi dan catatan revisi dibatasi pada `60`–`75` karakter (`max-w-prose`).

---

## 5. Layout & Grid

Arsitektur tata letak dibagi berdasarkan 4 konteks operasional MRC:

| Konteks Halaman | Background Utama | Max Container Width | Konfigurasi Layout |
| :--- | :--- | :--- | :--- |
| **Landing & Katalog (`/`)** | `#ffffff` (berseling `#f8fafc` antar seksi) | `max-w-7xl` (1280px), `px-4 sm:px-6 lg:px-8` | Hero terpusat, Grid Katalog 3 kolom (`lg:grid-cols-3`, `md:grid-cols-2`, `grid-cols-1`, `gap-6`) |
| **Keranjang & Checkout (`/keranjang`)** | `#f8fafc` | `max-w-5xl` (1024px) | Split 2 kolom di desktop (`lg:grid-cols-12`): Daftar Tim & Form PJ (7 kolom) + Sticky Order Summary (5 kolom) |
| **Portal Tiket Pembina (`/portal/[token]`)** | `#f8fafc` | `max-w-5xl` (1024px) | Header ringkasan invoice di atas + daftar kartu akordion/tab per tim di bawahnya |
| **Back-Office Panitia (`/admin/*`)** | `#f8fafc` | Fluid dengan Sidebar tetap (`256px` desktop) | Sidebar kiri putih (`border-r`), area konten utama `max-w-[1440px]` untuk tabel lebar |
| **Scanner Hari-H (`/admin/checkin`)** | `#f8fafc` | `max-w-md` (mobile/tablet terfokus) | Single-column vertikal ramah satu tangan dengan viewport kamera di atas dan checklist kokarde di bawah |

---

## 6. Spacing System

Menggunakan skala kelipatan **4px** standar Tailwind CSS:

| Token Tailwind | Ukuran Pixel | Penggunaan Spesifik di MRC |
| :--- | :--- | :--- |
| `gap-1` / `p-1` | 4px | Jarak ikon di dalam badge status (`PAID`, `VERIFIED`) |
| `gap-2` / `p-2` | 8px | Jarak label ke input form, jarak tombol aksi tabel |
| `gap-3` / `p-3` | 12px | Padding internal kotak peringatan revisi & item keranjang |
| `gap-4` / `p-4` | 16px | Padding kartu mobile, *quiet zone* wajib di sekeliling QR Code |
| `gap-6` / `p-6` | 24px | Padding standar kartu kategori lomba & modal dialog |
| `gap-8` / `p-8` | 32px | Jarak antar kolom layout checkout & kartu ringkasan portal |
| `py-16` / `py-20` | 64px – 80px | Padding vertikal antar seksi di Landing Page |

---

## 7. Border Radius & Elevation

Karena antarmuka berjalan murni di atas **Light Mode**, pemisahan kedalaman visual mengandalkan perpaduan garis batas tipis (`1px solid #e5e7eb`) dan bayangan bertingkat yang lembut namun tegas untuk elemen melayang.

### 7.1 Border Radius

| Token | Nilai Efektif | Penggunaan |
| :--- | :--- | :--- |
| `--radius-sm` | `6px` | Tag jenjang peserta, tombol mikro tabel, preview thumbnail KTM |
| `--radius-md` | `8px` | Input form, tombol utama/sekunder, kotak alert revisi |
| `--radius-lg` | `10px` | Kartu cabang lomba, kartu tim di portal, dialog modal |
| `--radius-xl` | `14px` | Kartu ID Card / Tiket QR digital, panel Hero highlight |
| `--radius-pill` | `9999px` | Badge status transaksi, indikator kuota, Floating Cart Button |

### 7.2 Elevation & Light-Mode Shadows

| Token | Definisi CSS | Penggunaan |
| :--- | :--- | :--- |
| `--shadow-xs` | `0 1px 2px 0 rgba(15, 23, 42, 0.04)` | Input form, kartu statis di atas latar `#f8fafc` |
| `--shadow-soft` | `0 4px 16px -2px rgba(15, 23, 42, 0.06)` | State hover kartu kategori lomba, sticky navbar |
| `--shadow-floating` | `0 12px 28px -4px rgba(15, 23, 42, 0.14), 0 4px 10px -2px rgba(15, 23, 42, 0.06)` | **Floating Cart Button**, Sticky Mobile Checkout Bar, Drawer/Modal (wajib agar tidak tenggelam di atas kanvas putih) |
| `--shadow-ring` | `0 0 0 3px rgba(59, 91, 132, 0.18)` | Focus ring saat input atau tombol difokuskan via keyboard |

---

## 8. Komponen UI & Event-Commerce

### 8.1 Button Hierarchy

- **Primary (`bg-primary text-primary-foreground hover:bg-[var(--primary-hover)]`):** Satu aksi utama per tampilan (*"Masukkan ke Keranjang"*, *"Checkout & Bayar"*, *"Ajukan Verifikasi Berkas"*, *"Lolos Verifikasi"*). Tinggi minimal `40px` (`h-10`) di desktop dan `44px` (`h-11`) di layar sentuh mobile.
- **Secondary / Outline (`border border-input bg-background hover:bg-secondary text-foreground`):** Aksi sekunder (*"Unduh Rulebook PDF"*, *"Cek Status Tiket"*, *"Simpan Draf"*).
- **Warning / Revision (`border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100`):** Tombol *"Minta Revisi"* pada dashboard verifikator panitia.
- **Destructive (`bg-destructive text-white hover:bg-red-700`):** Aksi menghapus tim dari keranjang atau diskualifikasi.

### 8.2 Kartu Katalog Lomba & Indikator Kuota Realtime

Setiap kartu cabang lomba di Landing Page memiliki struktur vertikal konsisten:
1. **Header Baris Atas:** Badge jenjang (`SMA/SMK`, `Mahasiswa/Umum`) di kiri + Badge Status Kuota di kanan (`Tersedia`, `Sisa Sedikit`, `Penuh`).
2. **Judul & Spesifikasi:** Nama cabang lomba (`--text-md`, bold), batas anggota per tim (`Maks. 3 Orang + 1 Pembina`), dan tautan ringkas Rulebook.
3. **Quota Progress Bar:**
   - Tinggi bar `8px` (`h-2 rounded-full bg-slate-100 overflow-hidden`).
   - Warna isi bar berubah dinamis: `#3b5b84` (Navy) saat kuota $> 20\%$, `#f0975a` (Orange) saat sisa kuota $\le 20\%$, dan `#94a3b8` (Slate Muted) saat `Penuh`.
   - Label teks di bawah bar menggunakan `tabular-nums` (contoh: `Sisa 5 dari 32 slot`).
4. **Footer Kartu:** Harga pendaftaran (`font-mono font-bold text-lg`) dan tombol *"Pilih Kategori"* (otomatis `disabled` dengan label *"Kuota Penuh"* jika slot `0`).

### 8.3 Floating Cart Button & Cart Drawer/Sheet

- **Floating Cart Button:** Melayang di kanan bawah (`fixed bottom-6 right-6 z-40`), berbentuk pill (`rounded-full`), latar `--color-primary` (`#3b5b84`), bayangan `--shadow-floating`. Menampilkan ikon keranjang, badge jumlah tim berwarna `#f0975a` dengan teks gelap/putih tebal, serta total nominal sementara (`tabular-nums`). Sembunyikan otomatis jika keranjang kosong (`0` tim).
- **Cart Drawer / Input Tim Sheet:** Menggunakan komponen `Sheet` (slide dari kanan di desktop, *bottom sheet* di mobile) berlatar putih bersih `#ffffff` sehingga pendaftar bisa menambah beberapa tim tanpa meninggalkan halaman katalog.

### 8.4 Countdown Timer (1-Hour Quota Hold & Pendaftaran)

- Pada halaman menunggu pembayaran (`PENDING`), tampilkan banner mencolok dengan latar `#fef3c7`, border `#fde68a`, dan ikon jam `lucide-react` (`Clock`).
- Angka waktu mundur (`MM:SS`) menggunakan `font-mono font-bold tabular-nums text-amber-900` dengan ukuran minimal `20px` agar pendaftar sadar kuota akan dilepas otomatis setelah 60 menit.

### 8.5 Form Pendaftaran, Dropzone Berkas & Cloudflare Turnstile

- **Input Field:** Latar `#ffffff`, border `1px solid #cbd5e1` (`--input`), teks `#1f2937`. Saat error validasi, border menjadi `#dc2626` disertai pesan error spesifik tepat di bawah field.
- **Cloudflare Turnstile:** Wajib diposisikan rata tengah/kiri tepat di atas tombol submit (*Checkout* & *Magic Link Lookup*) dengan tema dikunci eksplisit ke `theme="light"` agar widget tidak berubah hitam mengikuti OS pengguna.
- **Document Dropzone (`/portal/[token]`):** Area garis putus-putus (`border-2 border-dashed border-slate-300 bg-slate-50 hover:border-primary hover:bg-[#eaf1f8]/40`). Menampilkan status progres kompresi browser (`Mengompresi foto ke < 300 KB...`) sebelum diunggah melalui *Signed Upload URL*. Saat status tim `SUBMITTED` atau `VERIFIED`, seluruh input dan dropzone berubah menjadi mode *read-only* terkunci dengan ikon gembok.

### 8.6 Modal Pratinjau Verifikator (`/admin/verifikasi`)

- Dokumen Kartu Pelajar/KTM dan Pas Foto ditampilkan di atas kanvas inspeksi netral (`bg-[#f8fafc] border border-slate-200 rounded-lg p-4`).
- Sediakan kontrol *Zoom In/Out* atau *Open Full Image* serta panel berdampingan (kiri: gambar berkas, kanan: data teks nama & NISN/NIM) agar panitia mudah mencocokkan typo nama tanpa mengunduh file ke laptop.

### 8.7 Kartu Tiket QR & Modul Scanner Hari-H (`/admin/checkin`)

- **QR Code Container (Wajib Quiet Zone Putih):** Komponen QR Code tiket peserta wajib dibungkus kontainer `bg-white p-4 rounded-lg border border-slate-200` dengan warna piksel QR hitam pekat `#000000` di atas putih murni `#ffffff` untuk menjamin keterbacaan instan di kondisi pencahayaan gedung apa pun.
- **Viewport Kamera Scanner:** Bingkai pemindai rasio `1:1` dengan sudut penanda fokus tegas, bunyi/getar umpan balik visual hijau (`#dcfce7`) saat valid, serta daftar **Checklist Serah Terima Kokarde** berbentuk kotak centang besar (`min-h-[48px]` per baris untuk Ketua, Anggota 1, Anggota 2, dan Pembina) agar mudah ditekan cepat oleh panitia meja registrasi.

---

## 9. Ikon & Ilustrasi

| Parameter | Konfigurasi Standar |
| :--- | :--- |
| **Icon Library** | `lucide-react` (konsisten di seluruh halaman publik, portal, dan admin) |
| **Ukuran Standar** | `16px` (dalam tombol/badge), `20px` (navigasi/input), `24px` (header kartu/empty state) |
| **Stroke Width** | `1.75px` s.d. `2.0px` |
| **Gaya Ilustrasi** | Ikonografi vektor garis bersih (*clean technical line art*) berwarna Navy `#3b5b84` dan aksen Orange `#f0975a` di atas latar lembut `#eaf1f8` (untuk *Empty Cart*, *Payment Success*, atau *404 Token Invalid*). Hindari ilustrasi gelap atau gambar 3D kartun yang berat. |

---

## 10. Gambar, Berkas Peserta & Optimasi Kuota Vercel

Untuk mematuhi batas **Vercel Hobby/Free Tier** sekaligus menjaga kecepatan aplikasi, pengelolaan gambar dibagi menjadi dua aturan ketat:

1. **Aset Statis Publik (Logo, Poster Kategori, Denah Lokasi):**
   - Wajib berformat **WebP** atau **AVIF**.
   - Boleh menggunakan komponen `<Image />` Next.js karena jumlah filenya sedikit dan statis.
   - Rasio poster/ilustrasi kategori lomba: `$16:9$` atau `$4:3$` (`object-cover`).
2. **Berkas Dinamis Peserta (Pas Foto & Kartu Pelajar/KTM di Supabase Storage):**
   - **Dilarang menggunakan optimasi gambar bawaan Vercel** agar tidak menghabiskan kuota 1.000 gambar/bulan. Gunakan tag HTML `<img>` standar dengan atribut `loading="lazy"` atau komponen `<Image unoptimized />` yang memuat **Supabase Signed Read URL**.
   - Seluruh gambar peserta telah dikompresi di sisi klien (`browser-image-compression`) ke resolusi maksimal `1280px` dan ukuran `$< 300\text{ KB}$`.
   - **Standar Rasio Aspek Dokumen:**
     - **Pas Foto Anggota/Pembina (ID Card & Kokarde):** Rasio `$3:4$` vertikal (`aspect-[3/4] object-cover rounded-md`).
     - **Kartu Pelajar / KTM / Surat Sekolah:** Rasio kartu identitas `$16:10$` (`aspect-[16/10]`). Pada modal pemeriksaan admin, wajib gunakan `object-contain` agar teks tepi kartu tidak terpotong!

---

## 11. Motion & Animasi

Transisi dirancang fungsional, responsif, dan ringan agar tidak menghambat proses checkout cepat:

| Token | Durasi | Easing | Penerapan |
| :--- | :--- | :--- | :--- |
| `--duration-fast` | `150ms` | `ease-out` | Hover tombol, perubahan warna border kartu, klik checkbox kokarde |
| `--duration-normal` | `200ms` – `250ms` | `ease-in-out` | Buka/tutup FAQ accordion, pergantian tab kategori, toast notifikasi `sonner` |
| `--duration-sheet` | `300ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Slide-over Drawer Keranjang Belanja & kemunculan Modal Verifikasi |

*Catatan: Wajib menghormati preferensi aksesibilitas `@media (prefers-reduced-motion: reduce)`.*

---

## 12. Responsive & Breakpoints

| Breakpoint | Lebar Minimal | Adaptasi Antarmuka MRC |
| :--- | :--- | :--- |
| **Mobile Default** | `< 640px` | Katalog 1 kolom, keranjang berbentuk *bottom sheet*, tabel admin bisa digeser horizontal (`overflow-x-auto`), scanner QR memenuhi lebar layar |
| `sm` | `640px` | Input form berpasangan (Nama & NISN) sejajar 2 kolom, tombol CTA Hero berdampingan |
| `md` | `768px` | Grid katalog lomba 2 kolom, kartu anggota tim di portal tampil 2 kolom |
| `lg` | `1024px` | Grid katalog lomba 3 kolom, halaman Checkout terbelah 2 panel (Form + Sticky Ringkasan), Sidebar Admin tampil permanen |
| `xl` | `1280px` | Lebar kontainer optimal `max-w-7xl` terpusat untuk halaman publik |

---

## 13. Aksesibilitas (a11y)

- [x] **Kontras Latar Terang Teruji:** Seluruh pasangan teks di atas `#ffffff` dan `#f8fafc` memenuhi rasio kontras minimal `$4.5:1$` (termasuk penggunaan `#c25e1a` menggantikan `#f0975a` untuk teks aksen oranye).
- [x] **Indikator Non-Warna:** Status kuota dan status berkas tidak pernah hanya mengandalkan warna titik semata, melainkan selalu didampingi label teks eksplisit dan ikon (`CheckCircle2`, `Clock`, `AlertTriangle`, `XCircle`).
- [x] **Target Sentuh Lapangan:** Tombol di halaman `/admin/checkin` dan aksi mobile memiliki area sentuh minimal `$44 \times 44\text{ px}$` untuk memudahkan operator bekerja cepat di meja registrasi.
- [x] **Fokus Keyboard & Label Form:** Seluruh input wajib terhubung dengan `<label htmlFor="...">`, pesan validasi terhubung dengan `aria-describedby`, dan modal mengunci fokus (*focus trap*).

---

## 14. Voice & Tone (Microcopy Event-Commerce)

Gaya bahasa microcopy bersifat **Jelas, Tegas, Membimbing, dan Transparan** untuk meminimalkan kepanikan pembina saat *war ticket* maupun pengurusan berkas.

| Skenario | Tone | Contoh Microcopy Standar |
| :--- | :--- | :--- |
| **Indikator Kuota Menipis** | Mendesak, Faktual | *"Sisa 4 slot — Kuota dikunci selama 60 menit setelah Anda menekan tombol Bayar."* |
| **Halaman Menunggu Bayar (`PENDING`)** | Jelas, Terukur | *"Selesaikan pembayaran sebelum 14:35 WIB (00:54:12). Lewat dari batas waktu ini, pesanan otomatis dibatalkan dan kuota dilepas kembali."* |
| **Layar Sukses Bayar (Fallback)** | Melegakan, Preventif | *"Pembayaran Lunas! Salin dan simpan Tautan Portal Tiket ini sekarang sebagai cadangan jika email konfirmasi masuk ke folder Spam."* |
| **Magic Link Lookup (Anti-IDOR)** | Aman, Netral | *"Jika Email atau Nomor WhatsApp terdaftar, tautan akses portal tiket telah kami kirimkan ke kontak Anda."* |
| **Status Revisi Berkas** | Konstruktif, Spesifik | *"Perlu Perbaikan: Foto Kartu Pelajar Anggota 2 buram dan tidak terbaca. Silakan unggah ulang foto yang lebih jelas lalu ajukan kembali."* |
| **Konfirmasi Check-in Hari-H** | Cepat, Operasional | *"Tim GARUDA ROBOTIK terverifikasi hadir (08:14 WIB). Silakan serahkan 4 kokarde sesuai daftar centang di bawah."* |

---

## 15. Penamaan File & Struktur Aset

Struktur direktori diselaraskan langsung dengan arsitektur **Next.js 16 App Router** pada `PRD.md`:

~~~text
src/
├── app/
│   ├── (public)/                 # Landing page katalog (/), keranjang (/keranjang), sukses bayar
│   ├── portal/
│   │   └── [token]/              # Portal mandiri pembina (Zero Guest Auth via UUID v4)
│   ├── admin/
│   │   ├── login/                # Otentikasi panitia (Supabase SSR)
│   │   ├── dashboard/            # KPI & metrik pendaftaran
│   │   ├── verifikasi/           # Antrean periksa berkas & modal preview KTM
│   │   ├── transaksi/            # Rekonsiliasi Midtrans & ekspor CSV/Excel LPJ
│   │   ├── checkin/              # Scanner kamera QR hari-H & checklist kokarde
│   │   └── pengaturan/           # Master kategori, kuota, harga, & manajemen panitia
│   └── api/
│       └── webhooks/midtrans/    # Endpoint notifikasi pembayaran instan Midtrans
├── components/
│   ├── ui/                       # Primitif shadcn/ui (Light Mode tokens)
│   ├── commerce/                 # CategoryCard, QuotaBar, FloatingCart, CartSheet, CountdownTimer
│   ├── portal/                   # TeamDraftCard, CompressedDropzone, QRTicketCard
│   └── admin/                    # DocumentPreviewModal, QRScannerViewport, BadgeChecklist
├── assets/
│   ├── logos/                    # logo-mrc.svg, logo-robotik-pnp.svg, logo-pnp.webp
│   └── categories/               # Ilustrasi cabang lomba (line-follower.webp, sumo.webp)
└── styles/
    └── globals.css               # Definisi variabel CSS Light Mode (:root) & Tailwind v4
~~~

---

## 16. Do's & Don'ts

### Do's (Wajib Dilakukan)

- Kunci tema aplikasi secara eksplisit ke **Light Mode** (`color-scheme: light` pada `<html>` dan `theme="light"` pada komponen pihak ketiga seperti Cloudflare Turnstile dan `sonner` toast).
- Gunakan token semantik (`bg-background`, `bg-secondary`, `text-foreground`, `border-border`) agar seluruh halaman konsisten.
- Terapkan `font-mono tabular-nums` pada setiap nominal harga, nomor kode pesanan, sisa slot kuota, dan *countdown timer*.
- Gunakan `<img>` standar atau `unoptimized` khusus untuk me-render berkas foto/KTM peserta dari Supabase Storage demi menghemat kuota Vercel Free Plan.
- Berikan bingkai putih murni (`bg-white p-4`) di sekeliling setiap QR Code tiket peserta.

### Don'ts (Dilarang Keras)

- **Jangan** menulis class `dark:*`, membuat variabel `.dark` di CSS, atau menampilkan tombol *Theme Toggle* di bagian mana pun pada website.
- **Jangan** menggunakan warna `#f0975a` untuk teks berukuran kecil di atas latar putih; gunakan `#c25e1a` (`--color-accent-strong`) agar kontras terbaca jelas.
- **Jangan** menampilkan URL `/portal/[token]` langsung di layar hasil pencarian publik (*Cek Status Tiket*); selalu gunakan alur pengiriman Magic Link.
- **Jangan** memotong (*crop*) tampilan Kartu Pelajar/KTM dengan `object-cover` di modal verifikator panitia; gunakan `object-contain` agar seluruh tepi dokumen terlihat utuh.

---

## 17. Referensi & Tools

- **Framework:** [Next.js 16 (App Router)](https://nextjs.org/)
- **Styling Engine:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Component Primitives:** [shadcn/ui](https://ui.shadcn.com/) (Light Mode Only Configuration)
- **Icons & Feedback:** [Lucide Icons](https://lucide.dev/) & [Sonner Toast](https://sonner.emilkowal.ski/)
- **Client Image Compression:** `browser-image-compression`
- **Fonts:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) & [Inter](https://fonts.google.com/specimen/Inter)

---

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| **1.0.0** | Agustus 2026 | Dokumen dasar sistem desain UKM Robotik PNP (SIM & Profil Organisasi Dual-Mode). |
| **2.0.0** | Oktober 2026 | Adaptasi penuh khusus portal **MRC Event-Commerce (`mrc.robotik-pnp.com`)**: penguncian arsitektur **Light Mode Only**, perbaikan kontras aksen WCAG AA, pemetaan warna status transaksi/verifikasi, spesifikasi komponen keranjang/kuota/QR scanner, dan aturan optimasi media Vercel Free Plan. |