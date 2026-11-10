# Sitemap & Information Architecture (IA)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `IA-MRCXI-2027-001`
- **Domain:** `mrc.robotik-pnp.com`
- **Status:** Approved Baseline (Light-Mode Only & Mobile-First)

---

## 1. Peta Situs Global (Global Sitemap)

```
mrc.robotik-pnp.com/
│
├── (public)/                               # Publik / Front-Office (Statis & ISR)
│   ├── /                                   # Landing Page Resmi MRC XI (Hero, Kategori, Timeline, Hall of Fame)
│   ├── /tentang                            # Sejarah MRC, Nilai Minangkabau, Profil UKM Robotik PNP
│   ├── /kategori                           # Katalog 4 Cabang Lomba Resmi
│   │   ├── /line-follower-junior           # Detail aturan, spesifikasi robot, & unduh rulebook
│   │   ├── /line-follower-umum             # Detail aturan, spesifikasi robot, & unduh rulebook
│   │   ├── /robot-soccer                   # Detail aturan, spesifikasi robot, & unduh rulebook
│   │   └── /robot-sumo                     # Detail aturan, spesifikasi robot, & unduh rulebook
│   ├── /hall-of-fame                       # Arsip Juara & Dokumentasi Historis (MRC X 2026)
│   ├── /jadwal                             # Timeline Lengkap (Pendaftaran, TM, Hari-H)
│   ├── /regulasi                           # Direktori Rulebook PDF resmi ber-versi
│   ├── /faq                                # Pusat Bantuan & Tanya Jawab Terstruktur
│   ├── /kontak                             # Sekretariat PKM PNP, Peta Lokasi, & Narahubung Resmi
│   ├── /privasi                            # Kebijakan Privasi (UU PDP No. 27/2022)
│   └── /syarat-ketentuan                   # Aturan Pendaftaran & Klausul Integritas Data
│
├── /keranjang                              # Event-Commerce Cart & Checkout Multi-Tim
│   ├── /                                   # Keranjang belanja tim & pengisian data pembina (PJ)
│   └── /sukses                             # Konfirmasi bayar instan & Fallback Tautan Portal Tiket
│
├── /portal/[token]                         # Self-Service Portal Pembina (Zero Guest Auth)
│   ├── /                                   # Dashboard tim, status kelengkapan, & live preview sertifikat
│   └── /tim/[teamId]                       # Form unggah berkas (kompresi klien) & persetujuan H-14
│
└── /admin/                                 # Back-Office Panitia (Supabase SSR Auth)
    ├── /login                              # Masuk panitia pelaksana & super admin
    ├── /dashboard                          # KPI pendaftaran, nominal Midtrans, & grafik kategori
    ├── /verifikasi                         # Antrean periksa berkas (KTM/foto) & modal keputusan
    ├── /transaksi                          # Rekonsiliasi invoice Midtrans & ekspor LPJ (Excel/CSV)
    ├── /checkin                            # Scanner kamera meja registrasi & checklist kokarde fisik
    ├── /ots-tribun                         # Kasir OTS Penjualan Tiket Tribun + Merchandise Penonton
    └── /pengaturan                         # Master kategori, sakelar H-14, & hak akses panitia
```

---

## 2. Struktur Konten & Taksonomi

### A. Level Publik (Tanpa Autentikasi)
- **Tujuan Utama:** Membangun wibawa institusional, transparansi regulasi, dan konversi pendaftar sekolah/kampus.
- **Karakteristik Navigasi:** Header bersih dengan tautan menu: *Beranda*, *Kategori Lomba*, *Hall of Fame*, *Regulasi*, *Jadwal*, *FAQ*.
- **CTA Utama:** *"Daftar Tim Sekarang"* (mengarah ke katalog lomba) dan *"Cek Status Tiket"* (modal Magic Link).

### B. Level Pendaftar (Token-Based / Zero Guest Auth)
- **Akses:** Berbasis UUID v4 (`/portal/[token]`).
- **Tujuan:** Pengelolaan personil mandiri, penautan pembina kanonik, kompresi berkas foto, dan penguncian data sebelum H-14.

### C. Level Panitia (Role-Based Access Control)
- **Akses:** Email + Password panitia terdaftar via Supabase SSR.
- **Tujuan:** Verifikasi berkas, operasional meja pendaftaran hybrid, dan penjualan tiket tribun OTS di venue.
