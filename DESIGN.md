# Minangkabau Robot Contest (MRC) — Design System & Style Guide (v3.0.0)

> **Sistem Desain Tunggal (Single Source of Truth)** untuk Portal Event-Commerce, Pendaftaran Kompetisi, Portal Mandiri Pembina, dan Back-Office Panitia **Minangkabau Robot Contest (`mrc.robotik-pnp.com`)** oleh UKM Robotik Politeknik Negeri Padang.
> Mengusung konsep **Clean Institutional Event-Commerce** dengan arsitektur **100% Light Mode Only** untuk menjamin kejelasan transaksi pembayaran, ketajaman verifikasi berkas identitas, dan akurasi pemindaian QR Code kehadiran hari-H.

## Daftar Isi

- [1. Prinsip Desain](#1-prinsip-desain)
- [2. Brand Identity](#2-brand-identity)
- [3. Warna (Light-Only Color Palette & Tailwind v4)](#3-warna-light-only-color-palette--tailwind-v4)
- [4. Tipografi & Angka Tabular](#4-tipografi--angka-tabular)
- [5. Layout & Grid Katalog Kategori](#5-layout--grid-katalog-kategori)
- [6. Spacing System](#6-spacing-system)
- [7. Border Radius & Elevation](#7-border-radius--elevation)
- [8. Spesifikasi Komponen UI & Event-Commerce](#8-spesifikasi-komponen-ui--event-commerce)
- [9. Ikon, Transisi & Framework Guidelines](#9-ikon-transisi--framework-guidelines)
- [10. Media, Berkas Peserta & Edge Compute Cloudflare Workers](#10-media-berkas-peserta--edge-compute-cloudflare-workers)
- [11. Responsive & Breakpoints](#11-responsive--breakpoints)
- [12. Aksesibilitas (a11y) & Minimisasi Data UU PDP](#12-aksesibilitas-a11y--minimisasi-data-uu-pdp)
- [13. Voice & Tone (Microcopy Event-Commerce)](#13-voice--tone-microcopy-event-commerce)
- [14. Penamaan File & Peta Rute Aplikasi](#14-penamaan-file--peta-rute-aplikasi)
- [15. Do's & Don'ts](#15-dos--donts)
- [16. Referensi & Tools](#16-referensi--tools)

---

## 1. Prinsip Desain

1. **Clean Institutional Event-Commerce** — Memadukan wibawa akademik Politeknik Negeri Padang dengan kecepatan konversi *e-commerce* modern: tata letak lapang (*generous whitespace*), alur checkout bebas distraksi, dan penekanan kuat pada status kuota serta batas waktu transaksi.
2. **High-Clarity Light Mode Only** — Sistem mengunci tampilan pada **Mode Terang Permanen** (`color-scheme: light`) tanpa dukungan Dark Mode. Keputusan fungsional ini memastikan:
   - Akurasi optik maksimal saat kamera memindai QR Code tiket peserta di meja registrasi hari-H.
   - Keaslian warna dan ketajaman foto Kartu Pelajar/Identitas tidak terdistorsi saat diperiksa verifikator.
   - Rasa aman dan familiaritas tinggi bagi guru pembina sekolah maupun koordinator kampus saat melakukan transaksi pembayaran kolektif.
3. **Conversion & Action-First** — Hirarki visual memprioritaskan informasi sisa kuota realtime, kemudahan pengisian keranjang multi-tim dalam hitungan detik (*war ticket*), dan visibilitas status kelengkapan dokumen.
4. **Harmoni Warna 70-20-10** — 70% latar terang netral (`#ffffff` & `#f8fafc`), 20% elemen struktural identitas UKM Robotik PNP (*Navy Soft* `#3b5b84`), dan 10% aksen kompetisi & urgensi kuota (*Orange PNP* `#f0975a` / `#ad5116`).
5. **Accessible & Semantic by Default** — Mematuhi standar WCAG 2.2 Level AA pada latar terang, navigasi keyboard utuh, serta penggunaan token semantik standar **shadcn/ui v4** (`@base-ui/react`) dan **Tailwind CSS v4**.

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
| **Ko-Branding Logo** | Logo Resmi MRC XI bersanding sejajar dengan Logo UKM Robotik PNP & Logo PNP pada Navbar/Footer (format SVG / WebP transparan di `/public/images/`) |

---

## 3. Warna (Light-Only Color Palette & Tailwind v4)

Sistem warna hanya mendefinisikan token `:root` untuk **Light Mode**. Dilarang menambahkan blok `.dark`, memasang `next-themes`, atau menggunakan prefix class `dark:*` di seluruh komponen.

### 3.1 Warna Utama (Brand & Competition Accent)

| Token Semantik | Nilai Hex | Peran & Aturan Penggunaan |
| :--- | :--- | :--- |
| `--color-primary` | `#3b5b84` | **Navy Soft** — Warna utama brand, tombol CTA primer (*Checkout & Bayar*, *Ajukan Verifikasi*), indikator navigasi aktif |
| `--color-primary-hover` | `#2f4a6d` | State `hover` dan `active` pada tombol utama |
| `--color-primary-foreground` | `#ffffff` | Teks putih tajam di atas latar `--color-primary` |
| `--color-primary-soft` | `#eaf1f8` | Latar badge kategori lomba, highlight baris terpilih, latar ikon fitur |
| `--color-accent-brand` | `#f0975a` | **Orange PNP** — Elemen dekoratif kompetisi, bar progres kuota menipis, aksen garis/ikon |
| `--color-accent-strong` | `#ad5116` | **Accessible Deep Orange** — Teks highlight kompetisi, harga *Early Bird*, & teks urgensi di atas latar terang (kontras WCAG AA $> 4.5:1$) |
| `--color-accent-soft` | `#fff7ed` | Latar banner informasi penting kompetisi dan badge pengumuman *Early Bird* |

### 3.2 Warna Netral & Permukaan (Light Surfaces)

| Token Semantik | Nilai Hex | Peran & Aturan Penggunaan |
| :--- | :--- | :--- |
| `--color-background` | `#ffffff` | Kanvas utama halaman publik, form checkout, dan latar aman QR Code |
| `--color-surface` | `#f8fafc` | Latar sekunder halaman dashboard (`/portal/*`, `/admin/*`), zebra-stripe tabel, dan panggung pratinjau dokumen |
| `--color-muted` | `#f1f5f9` | Latar header tabel, skeleton loader, input disabled, dan badge status draf |
| `--color-card` | `#ffffff` | Kontainer kartu cabang lomba, kartu tim, dialog modal, dan drawer keranjang |
| `--color-border` | `#e5e7eb` | Garis batas 1px standar kartu, pembatas seksi, dan border tabel |
| `--color-border-strong` | `#cbd5e1` | Garis batas input form saat idle agar batas kolom jelas bagi seluruh usia pengguna |
| `--color-foreground` | `#1f2937` | Teks utama (H1–H4), nama tim, nominal tagihan, dan metrik KPI |
| `--color-text-secondary` | `#374151` | Paragraf deskripsi lomba, syarat ketentuan, dan isi tabel |
| `--color-muted-foreground` | `#6b7280` | Metadata waktu, teks bantu di bawah input, placeholder, dan catatan kaki |

### 3.3 Warna Semantik & Pemetaan Status Operasional MRC

Setiap status pada database `mrc.orders` dan `mrc.teams` wajib dipetakan secara konsisten menggunakan kombinasi warna berikut di Portal Pembina maupun Dashboard Admin:

| Kategori Semantik | Teks / Ikon | Latar Soft | Border | Pemetaan Status Sistem MRC |
| :--- | :--- | :--- | :--- | :--- |
| **Neutral / Draft** | `#475569` | `#f1f5f9` | `#cbd5e1` | `DRAFT_BERKAS` (Sedang dilengkapi pembina) |
| **Info / In-Review** | `#0369a1` | `#e0f2fe` | `#bae6fd` | `SUBMITTED` (Menunggu pemeriksaan verifikator) |
| **Warning / Action** | `#b45309` | `#fef3c7` | `#fde68a` | `PENDING` (Menunggu bayar Midtrans 1 jam), `REVISION_REQUIRED` (Perlu perbaikan berkas), Kuota `Sisa Sedikit` ($\le 20\%$) |
| **Success / Verified** | `#15803d` | `#dcfce7` | `#bbf7d0` | `PAID` (Lunas), `VERIFIED` (Lolos berkas & QR terbit), `CHECKED_IN` (Hadir hari-H), Kuota `Tersedia` |
| **Destructive / Closed** | `#b91c1c` | `#fee2e2` | `#fecaca` | `EXPIRED` (Lewat 1 jam), `FAILED`, `DISQUALIFIED`, Kuota `Penuh` |

### 3.4 Konfigurasi `app/globals.css` (Tailwind CSS v4 `@theme inline`)

```css
@import "tailwindcss";

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-soft: var(--primary-soft);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent-brand: var(--accent-brand);
  --color-accent-strong: var(--accent-strong);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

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
  --accent-foreground: #ad5116;
  --accent-brand: #f0975a;
  --accent-strong: #ad5116;
  --destructive: #dc2626;
  --destructive-foreground: #ffffff;
  --border: #e5e7eb;
  --border-strong: #cbd5e1;
  --input: #cbd5e1;
  --ring: #3b5b84;
  --radius: 0.625rem;
}
```

---

## 4. Tipografi & Angka Tabular

### 4.1 Font Family

| Peran | Font Family | Fallback Stack | Penggunaan di MRC Portal |
| :--- | :--- | :--- | :--- |
| **Display / Heading** | `Plus Jakarta Sans` | `Inter, ui-sans-serif, system-ui, sans-serif` | Judul Hero MRC XI, H1–H4, nama cabang lomba, metrik KPI |
| **Body / Interface** | `Inter` | `ui-sans-serif, system-ui, sans-serif` | Form pendaftaran, label input, tabel panitia, FAQ, catatan revisi |
| **Monospace & Numeric** | `ui-monospace` | `"SFMono-Regular", Menlo, Consolas, monospace` | Kode order (`MRC-2027-XXXX`), nominal Rupiah, hitung mundur waktu (*countdown*), VA code, token tiket |

### 4.2 Type Scale (Mobile-First dengan `clamp()`)

| Token | Nilai (`clamp` / `rem`) | Resolusi Relatif | Weight | Line Height | Penggunaan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-micro` | `0.6875rem` | 11px | 600 | 1.3 | Badge status (`VERIFIED`, `PAID`), jenjang lomba (`SMA/SMK`) |
| `--text-sm` | `0.8125rem` | 13px | 400 / 500 | 1.4 | Teks bantu input, timestamp tabel, syarat ukuran file |
| `--text-base` | `clamp(0.875rem, 0.8rem + 0.2vw, 0.9375rem)` | 14px – 15px | 400 | 1.65 | Deskripsi cabang lomba, panduan unggah berkas, FAQ |
| `--text-md` | `clamp(1rem, 0.9rem + 0.4vw, 1.125rem)` | 16px – 18px | 600 | 1.4 | Judul kartu kategori lomba, nama tim di portal, H4 |
| `--text-lg` | `clamp(1.125rem, 1rem + 0.6vw, 1.375rem)` | 18px – 22px | 600 | 1.35 | Sub-judul seksi, total tagihan keranjang, H3 |
| `--text-xl` | `clamp(1.375rem, 1.1rem + 1vw, 1.75rem)` | 22px – 28px | 700 | 1.25 | Judul seksi halaman utama (Katalog, Timeline), H2 |
| `--text-2xl` | `clamp(1.75rem, 1.3rem + 1.8vw, 2.5rem)` | 28px – 40px | 700 | 1.15 | Judul utama Hero Landing Page MRC XI, H1 |

### 4.3 Aturan Tipografi Kritis

- **Wajib `tabular-nums`:** Seluruh elemen harga (`Rp 150.000`), sisa kuota (`12 / 32 Slot`), dan *countdown timer* (`00:58:42`) wajib menambahkan utility class `tabular-nums` agar lebar digit tidak bergeser saat nilai berubah.
- **Heading Balance:** Gunakan `text-balance` dan `tracking-tight` (`-0.02em`) pada H1–H3.
- **Keterbacaan Form & Paragraf:** Panjang baris instruksi dibatasi pada `60`–`75` karakter (`max-w-prose`).

---

## 5. Layout & Grid Katalog Kategori

Kompetisi MRC XI terdiri dari **4 Kategori Lomba** yang terbagi dalam 2 Hari Pelaksanaan:
- **Hari 1:** Line Follower Junior (SD/SMP/SMA) & SumoBot 3kg (Mahasiswa/Umum).
- **Hari 2:** Line Follower Umum (Publik/Perguruan Tinggi) & SoccerBot (Mahasiswa/Umum).

### Grid Katalog Lomba (`/`)

Gunakan grid **2 kolom simetris di desktop (`md:grid-cols-2`)** yang dikelompokkan berdasarkan sub-header Hari Pelaksanaan (Hari 1 & Hari 2) untuk menghindari *orphan card*:

```tsx
// Contoh Tata Letak Grid Katalog Kategori
<section className="space-y-8">
  <div className="space-y-4">
    <h3 className="text-xl font-bold text-foreground">Hari 1 — Sabtu (Line Follower Jr & SumoBot)</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Kartu LF Junior & Kartu SumoBot */}
    </div>
  </div>
  <div className="space-y-4">
    <h3 className="text-xl font-bold text-foreground">Hari 2 — Minggu (Line Follower Umum & SoccerBot)</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Kartu LF Umum & Kartu SoccerBot */}
    </div>
  </div>
</section>
```

---

## 6. Spacing System

Kelipatan **4px** standar Tailwind CSS:

| Token Tailwind | Ukuran Pixel | Penggunaan Spesifik di MRC XI |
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

### 7.1 Border Radius

| Token | Nilai Efektif | Penggunaan |
| :--- | :--- | :--- |
| `--radius-sm` | `6px` | Tag jenjang peserta, tombol mikro tabel, preview thumbnail berkas |
| `--radius-md` | `8px` | Input form, tombol utama/sekunder, kotak alert revisi |
| `--radius-lg` | `10px` | Kartu cabang lomba, kartu tim di portal, dialog modal |
| `--radius-xl` | `14px` | Kartu ID Card / Tiket QR digital, panel Hero highlight |
| `--radius-pill` | `9999px` | Badge status transaksi, indikator kuota, Floating Cart Button |

### 7.2 Elevation & Light-Mode Shadows

| Token | Definisi CSS | Penggunaan |
| :--- | :--- | :--- |
| `--shadow-xs` | `0 1px 2px 0 rgba(15, 23, 42, 0.04)` | Input form, kartu statis di atas latar `#f8fafc` |
| `--shadow-soft` | `0 4px 16px -2px rgba(15, 23, 42, 0.06)` | State hover kartu kategori lomba, sticky navbar |
| `--shadow-floating` | `0 12px 28px -4px rgba(15, 23, 42, 0.14), 0 4px 10px -2px rgba(15, 23, 42, 0.06)` | **Floating Cart Button**, Sticky Mobile Checkout Bar, Drawer/Modal |
| `--shadow-ring` | `0 0 0 3px rgba(59, 91, 132, 0.18)` | Focus ring saat input atau tombol difokuskan via keyboard |

---

## 8. Spesifikasi Komponen UI & Event-Commerce

### 8.1 Active Consent Checkboxes (TTE Tidak Tersertifikasi)

- **Default Unchecked:** Seluruh checkbox persetujuan syarat ketentuan, kebijakan privasi, persetujuan rulebook berversi, dan izin orang tua peserta $< 19\text{ tahun}$ **wajib dalam keadaan belum tercentang**.
- **Tombol Terkunci:** Tombol *"Checkout & Bayar"* dalam keadaan `disabled` hingga seluruh checkbox wajib tercentang.
- **Label Tautan Berversi:** Label memuat tautan yang membuka modal/tab PDF Rulebook versi aktif (misal `Rulebook v1.2`).

### 8.2 Canonical Person Picker & Card Pratinjau Teks Digital

- **Pembina Selector:** Pada pendaftaran multi-tim di `/keranjang`, sediakan opsi dropdown/radio *"Gunakan Data Pembina dari Tim 1"* untuk mengimplementasikan entitas kanonik `mrc.persons` tanpa menginput ulang data pembina yang sama.
- **Alert Bentrok Jadwal:** Jika peserta terdeteksi terdaftar di 2 tim beda kategori, tampilkan modal dialog peringatan benturan jadwal disertai checkbox persetujuan risiko sebelum dimasukkan ke keranjang.
- **Card Pratinjau Teks Digital:** Sebelum submit checkout, tampilkan kartu pratinjau ejaan digital (*"Periksa Ejaan Sertifikat & Kokarde"*): Nama Lengkap, Gelar, Nama Tim, dan Nama Sekolah/Instansi. Tampilkan peringatan bahwa data terkunci total pada **H-14 (23:59 WIB)**.

### 8.3 Pemilih Metode Bayar & Ringkasan Checkout Midtrans Core API

- **Pemilih Metode Bayar (`/pembayaran/[order_code]`):** Radio list 8 metode bayar:
  1. QRIS (GoPay, ShopeePay, BCA, dll.)
  2. GoPay (Deep Link / QRIS)
  3. BSI Virtual Account
  4. BNI Virtual Account
  5. BRI Virtual Account
  6. CIMB Niaga Virtual Account
  7. Mandiri Bill Payment (*Company Code + Bill Key*)
  8. Permata Virtual Account
- **Dynamic Service Fee Breakdown:** Di halaman keranjang dan pembayaran, tampilkan rincian komponen biaya secara transparan: `Subtotal Pendaftaran + Biaya Layanan Midtrans (misal Rp 4.440 / QRIS 0.7%) = Total Pembayaran`.
- **Display QRIS & Virtual Account:** QRIS ditampilkan dalam kontainer putih pekat (`bg-white p-4 rounded-lg border`). Nomor VA dan *Biller Code* dilengkapi tombol *Copy to Clipboard* satu klik dengan toast `sonner` feedback.
- **Realtime Status & Polling Manual:** Menggunakan Supabase Realtime pada status `mrc.orders.status` + tombol fallback manual *"Cek Status Pembayaran"* yang memanggil API verifikasi Midtrans.

### 8.4 Layar Sukses Bayar & Tombol Komunitas WhatsApp

- **Banner Informasi Cadangan:** Menampilkan kode order `MRC-2027-XXXX` dan tombol *"Salin Tautan Portal Tiket"* sebagai cadangan jika email konfirmasi Resend terlambat/masuk spam.
- **Tombol WhatsApp Komunitas:** Menampilkan CTA menonjol berwarna hijau (`bg-emerald-600 hover:bg-emerald-700 text-white`): *"Bergabung dengan Grup WhatsApp Resmi Peserta MRC XI"*.

### 8.5 Banner Peringatan WebView / In-App Browser (`/portal/[token]`)

Jika aplikasi mendeteksi user-agent In-App Browser (Instagram, TikTok, Facebook):
- Tampilkan sticky top banner berwarna kuning (`bg-amber-100 text-amber-900 border-b border-amber-300 p-3`):
  *"Anda membuka halaman ini via Aplikasi Lain. Beberapa fitur kamera/unggah berkas mungkin terbatas. Tekan [⋮] lalu pilih 'Buka di Chrome / Safari'."*
- Sediakan tombol *"Salin Link Portal"*.

### 8.6 Lock Banner Hard Data Freeze H-14

Pada H-14 (23:59 WIB), seluruh form pengubahan data tim dan dropzone unggah berkas di `/portal/[token]` terkunci otomatis untuk status apa pun (`DRAFT_BERKAS`, `REVISION_REQUIRED`, `SUBMITTED`, `VERIFIED`).
- Tampilkan **Lock Banner** merah murni di bagian atas portal:
  *"Batas Beku Data H-14 Telah Berlaku. Seluruh data tim dan berkas identitas telah dikunci permanen untuk pencetakan kokarde dan sertifikat. Perubahan darurat hanya dapat diajukan via Meja Super Admin."*

### 8.7 Modul Back-Office Panitia (`/admin/*`)

- **Modal Verifikasi Berkas (`/admin/verifikasi`):** Kartu identitas ditampilkan dengan `object-contain` pada panggung preview netral `#f8fafc`. Sisi kanan memuat form persetujuan / minta revisi (input alasan revisi spesifik).
- **Check-in Desk Hari-H (`/admin/checkin`):**
  - **Dua Aksi Terpisah:** Tombol **"Catat Hadir Fisik"** (`is_present`) dan **"Serahkan Kokarde"** (`badge_delivered`).
  - **Skenario Perwakilan Kokarde:** Opsi memilih penerima kokarde (misal diserahkan ke `Ketua Tim`).
  - **Badge Alert Pembina Multi-Tim:** Banner hijau *"Kokarde Pembina ini telah diserahkan pada Tim A"*.
  - **Badge Red Dot Opt-Out Promosi:** Jika tim memilih *Opt-Out* dokumentasi promosi, tampilkan badge merah mencolok: **"OPT-OUT PROMOSI — Wajib Tempel Stiker Merah pada Kokarde Fisik!"**.
  - **Cetak/Ekspor LPJ Client-Side:** Tombol generator PDF *client-side* untuk Lembar Presensi LPJ Tanda Tangan Basah dan Rekap Konsumsi LO per hari/kategori.
  - **Modal Diskualifikasi Tim:** Modal khusus admin untuk mengubah status tim menjadi `DISQUALIFIED` dengan mengunggah PDF Berita Acara Keputusan Juri.

---

## 9. Ikon, Transisi & Framework Guidelines

### 9.1 Icon Library & Primitif UI

- **Icon Library:** `lucide-react` (ukuran standar `16px` dalam tombol, `20px` dalam input/navigasi, `24px` pada empty state).
- **shadcn/ui v4 (`@base-ui/react`):** Komponen `shadcn` di repositori ini dibangun di atas `@base-ui/react`.
  - **Penting:** Gunakan prop `render` (bukan `asChild` ala Radix) saat menggabungkan elemen primitif dengan komponen kustom.
  - *Toast Notifikasi:* Gunakan `sonner` dengan konfigurasi `theme="light"`.

### 9.2 Guidelines Framer Motion & Transisi CSS

- **Halaman Publik Landing (`/`):** Diizinkan menggunakan `framer-motion` secara ringan untuk animasi masuk Hero dan FAQ.
- **Halaman Transaksional (`/keranjang`, `/pembayaran/*`, `/portal/*`, `/admin/*`):** **Dilarang menggunakan `framer-motion`**. Gunakan transisi CSS sebagai default.
- **Sidebar Admin:** Gunakan GSAP untuk transisi buka-tutup panel mobile dan perubahan lebar sidebar desktop. Terapkan perubahan langsung saat `prefers-reduced-motion: reduce` aktif.

---

## 10. Media, Berkas Peserta & Edge Compute Cloudflare Workers

Aplikasi berjalan di atas **Cloudflare Workers (OpenNext) Free Tier** dengan batasan CPU time **10 ms per request**.

1. **Optimasi Gambar Berkas Peserta (Supabase Storage):**
   - **Dilarang menggunakan optimasi gambar bawaan Next.js (`<Image />`) pada berkas peserta dynamic!** Gunakan tag HTML `<img>` standar atau `<Image unoptimized />` yang memuat *Supabase Signed Read URL* (durasi 2 menit).
   - Seluruh pas foto dan kartu identitas wajib dikompresi di sisi klien browser (`browser-image-compression`) sebelum diunggah ($< 300\text{ KB}$, resolusi maksimal 1280px).
   - **Fallback Kompresi Client:** Jika library kompresi browser gagal/error di HP lama pendaftar, sistem otomatis melakukan fallback mengunggah file asli dengan batas maksimal $2\text{ MB}$.
2. **Rasio Aspek Berkas Identitas:**
   - **Pas Foto (ID Card/Kokarde):** Rasio $3:4$ vertikal (`aspect-[3/4] object-cover rounded-md`).
   - **Kartu Pelajar / KTM / Surat School:** Rasio $16:10$ (`aspect-[16/10] object-contain bg-slate-100 rounded-md`). Wajib `object-contain` agar nomor identitas di tepi kartu tidak terpotong!

---

## 11. Responsive & Breakpoints

| Breakpoint | Lebar Minimal | Adaptasi Antarmuka MRC XI |
| :--- | :--- | :--- |
| **Mobile Default** | `< 640px` | Katalog 1 kolom, keranjang berbentuk *bottom sheet*, tabel admin `overflow-x-auto`, scanner QR full-width |
| `sm` | `640px` | Input form berpasangan (Nama & Tanggal Lahir) 2 kolom |
| `md` | `768px` | Grid katalog lomba 2 kolom per hari pelaksanaan |
| `lg` | `1024px` | Layout Checkout 2 panel (Form + Sticky Summary), navigasi admin lewat tombol hamburger |
| `xl` | `1280px` | Lebar kontainer optimal `max-w-7xl` terpusat, sidebar admin tampil 256px secara default dan dapat diringkas menjadi deretan ikon selebar 72px |

Di bawah 1280px, panel navigasi admin tertutup secara default dan dibuka lewat tombol hamburger.

---

## 12. Aksesibilitas (a11y) & Minimisasi Data UU PDP

1. **Batas Kontras WCAG AA:** Warna aksen oranye `#ad5116` (`--color-accent-strong`) memiliki rasio kontras 5,30:1 pada putih dan 4,99:1 pada `#fff7ed`.
2. **Minimisasi Data UU PDP (UU No. 1/2024):**
   - Sistem **TIDAK meminta NISN / NIK / NIM**.
   - Verifikasi kategori Line Follower Junior (sekolah SD/SMP/SMA) menggunakan **Tanggal Lahir** (peserta $< 19\text{ tahun}$ pada hari H) dan bukti Kartu Pelajar/Surat Keterangan Sekolah.
3. **Opt-Out Foto Promosi:** Sediakan toggle persetujuan dokumentasi promosi pada form pendaftaran.

---

## 13. Voice & Tone (Microcopy Event-Commerce)

Gaya bahasa bersifat **Jelas, Tegas, Membimbing, dan Transparan** (menggunakan saluran pengiriman **Email via Resend**, tanpa WhatsApp Gateway otomatis):

| Skenario | Tone | Contoh Microcopy Standar |
| :--- | :--- | :--- |
| **Indikator Kuota Menipis** | Mendesak, Faktual | *"Sisa 4 slot — Kuota dikunci selama 60 menit setelah Anda menekan tombol Bayar."* |
| **Halaman Menunggu Bayar (`PENDING`)** | Jelas, Terukur | *"Selesaikan pembayaran sebelum 14:35 WIB (00:54:12). Lewat dari batas waktu ini, pesanan otomatis dibatalkan."* |
| **Layar Sukses Bayar** | Melegakan, Preventif | *"Pembayaran Lunas! Tautan portal tiket telah dikirim ke email Anda. Salin dan simpan tautan portal ini sekarang sebagai cadangan."* |
| **Magic Link Lookup (Anti-Enumerasi)** | Aman, Netral | *"Jika Email terdaftar, tautan akses portal tiket telah kami kirimkan ke kotak masuk Anda."* |
| **Status Revisi Berkas** | Konstruktif, Spesifik | *"Perlu Perbaikan: Foto Kartu Pelajar Anggota 2 buram. Silakan unggah ulang foto yang lebih jelas lalu ajukan kembali."* |
| **Check-in Registrasi Hari-H** | Operasional | *"Tim GARUDA ROBOTIK terverifikasi hadir (08:14 WIB). Serahkan 4 kokarde fisik (Tempel Stiker Merah untuk Opt-Out Promosi)."* |

---

## 14. Penamaan File & Peta Rute Aplikasi

Struktur direktori mengikuti **Next.js 16 App Router** tanpa prefix `src/`:

```text
app/
├── (public)/                 # Landing page katalog (/), keranjang (/keranjang), sukses bayar
│   ├── pembayaran/
│   │   ├── [order_code]/     # Halaman bayar Midtrans Core API (QRIS, VA)
│   │   └── selesai/          # Layar sukses bayar + tombol WhatsApp Komunitas
│   ├── kebijakan-privasi/    # Dokumen publik UU PDP
│   └── syarat-dan-ketentuan/ # Syarat & Aturan Kompetisi
├── portal/
│   └── [token]/              # Portal mandiri pembina (Zero Guest Auth via UUID v4)
├── admin/                    # Back-office admin (Otentikasi SSO domain robotik-pnp.com)
│   ├── dashboard/            # KPI & metrik pendaftaran
│   ├── verifikasi/           # Antrean periksa berkas & modal preview KTM
│   ├── transaksi/            # Rekonsiliasi Midtrans & ekspor CSV/Excel LPJ
│   ├── checkin/              # Scanner kamera QR hari-H & checklist kokarde
│   └── pengaturan/           # Master batch, kuota, harga, & manajemen panitia
└── api/
    └── webhooks/midtrans/    # Endpoint notifikasi pembayaran instan Midtrans

components/
├── ui/                       # Primitif shadcn/ui v4 (@base-ui/react, Light Mode)
├── commerce/                 # CategoryCard, QuotaBar, FloatingCart, CartSheet, MidtransPaymentSelector
├── portal/                   # TeamDraftCard, CompressedDropzone, QRTicketCard, DigitalTextPreview
└── admin/                    # DocumentPreviewModal, QRScannerViewport, BadgeChecklist, DisqualifyModal

public/
├── images/                   # logo-mrc.webp, logo-robotik-pnp.webp, logo-pnp.webp
└── categories/               # Ilustrasi line-follower-jr.webp, sumo.webp, etc.

styles/
└── globals.css               # Variable CSS Light Mode (:root) & Tailwind CSS v4 @theme inline
```

*Catatan Otentikasi Admin:* Repositori ini **tidak memiliki rute `/login` lokal**. Pengaksesan area `/admin/*` menggunakan SSO yang di-redirect ke domain induk `robotik-pnp.com/login?next=...`.

---

## 15. Do's & Don'ts

### Do's (Wajib Dilakukan)

- Kunci tema aplikasi secara eksplisit ke **Light Mode** (`color-scheme: light` pada `<html>` dan `theme="light"` pada Cloudflare Turnstile & toast `sonner`).
- Gunakan token semantik (`bg-background`, `bg-secondary`, `text-foreground`, `border-border`) dengan penataan `@theme inline` Tailwind v4.
- Terapkan `font-mono tabular-nums` pada setiap nominal harga, kode order (`MRC-2027-XXXX`), sisa slot kuota, dan *countdown timer*.
- Gunakan `<img>` standar atau `unoptimized` khusus berkas foto/KTM peserta dari Supabase Storage.
- Berikan bingkai putih murni (`bg-white p-4 rounded-lg border`) di sekeliling QR Code tiket peserta.

### Don'ts (Dilarang Keras)

- **Jangan** menulis class `dark:*`, membuat variabel `.dark` di CSS, atau menampilkan tombol *Theme Toggle*.
- **Jangan** membuat folder `src/` baru. Gunakan struktur root `app/`, `components/`, `public/`.
- **Jangan** meminta data NISN/NIK/NIM pada form peserta (minimisasi data UU PDP).
- **Jangan** memotong (*crop*) tampilan Kartu Pelajar/Identitas dengan `object-cover` di modal verifikator panitia; gunakan `object-contain`.
- **Jangan** memakai `framer-motion` di halaman transaksional (`/keranjang`, `/portal/*`, `/admin/*`).

---

## 16. Referensi & Tools

- **Framework:** Next.js 16 (App Router, Cloudflare Workers via OpenNext)
- **Styling Engine:** Tailwind CSS v4 (`@theme inline`)
- **Component Primitives:** shadcn/ui v4 (`@base-ui/react` Integration)
- **Icons & Feedback:** Lucide Icons & Sonner Toast (`theme="light"`)
- **Client Image Compression:** `browser-image-compression`
- **Payment Gateway:** Midtrans Core API (Snap-less Native Integration)
- **Fonts:** Plus Jakarta Sans & Inter

---

| Versi | Tanggal | Perubahan Utama |
| :--- | :--- | :--- |
| **1.0.0** | Agustus 2026 | Dokumen dasar sistem desain UKM Robotik PNP. |
| **2.0.0** | Oktober 2026 | Adaptasi portal MRC Event-Commerce Light Mode Only. |
| **3.0.0** | November 2026 | Penyesuaian repositori murni (tanpa folder `src/`), Tailwind v4 `@theme inline`, `@base-ui/react`, Cloudflare Workers CPU limit, skema UU PDP (`MRC-2027-XXXX` tanpa NISN/NIM), alur Midtrans Core API, active consent legal, canonical person picker, dan modul registrasi admin hari-H. |
