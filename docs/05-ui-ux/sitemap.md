# Sitemap & Routing Architecture

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `STM-MRCXI-2027-001`
* **Target Environment:** Cloudflare Workers (OpenNext `@opennextjs/cloudflare`)
* **Domain Utama:** `mrc.robotik-pnp.com` (SSO Domain Induk: `.robotik-pnp.com`)

Peta berikut menggambarkan target produksi. Saat ini, `/admin/dashboard`, `/admin/pendaftar`, `/admin/verifikasi`, `/admin/transaksi`, `/admin/checkin`, `/admin/diskualifikasi`, dan `/admin/lpj` tersedia sebagai pratinjau lokal dengan data simulasi melalui `MRC_ADMIN_PREVIEW=1 pnpm dev`. Pembatas pratinjau mengembalikan HTTP 404 saat flag mati atau aplikasi berjalan di produksi. Rute `/admin/pembayaran` terbuka tanpa flag pratinjau. Pengaturan dan Jadwal Acara tersedia dengan profil `SUPER_ADMIN` aktif. URL lama `/admin/kategori` diarahkan ke `/admin/pengaturan#kategori-lomba`. Lihat [checklist implementasi](../TASK.md) untuk status fitur.

---

## 1. Struktur Pohon Halaman (Site Structure Tree)

```
mrc.robotik-pnp.com
├── / (Public Landing Page)
├── /jadwal-rulebook (Syarat & Ketentuan Kategori Lomba)
├── /hall-of-fame (Arsip Pemenang MRC XI & Edisi Sebelumnya)
├── /keranjang (Multi-Tim Cart & Checkout Builder)
├── /pembayaran
│   └── /[order_code] (Custom Payment UI & Realtime Status)
├── /portal
│   └── /[token] (Self-Service Workspace Pembina)
│       ├── (tab) Data Tim & Berkas
│       ├── (tab) ID Card & QR Presensi
│       └── (tab) Riwayat Persetujuan
└── /admin (Back-Office Panitia)
    ├── /login (Redirect ke https://robotik-pnp.com/login?next=...)
    ├── /dashboard (Metrik Kuota, Pendapatan & Berkas)
    ├── /pendaftar (Pencarian Tim, Detail Transaksi & Ekspor LPJ)
    ├── /verifikasi (Verifikasi Berkas Pendaftaran & Revisi)
    ├── /transaksi (Rekonsiliasi Midtrans & ekspor CSV/Excel LPJ)
    ├── /checkin (Meja Scanner QR Presensi Hari-H & Kokarde)
    ├── /diskualifikasi (Pengajuan & Arsip Berita Acara Juri)
    ├── /lpj (Client-side Generator Lembar Presensi & Rekap Laporan)
    ├── /timeline (Jadwal Pendaftaran, Batas Pembekuan & Rundown Hari 1/2)
    ├── /pembayaran (Operasional Midtrans)
    └── /pengaturan (Edisi, Kategori Lomba, dan Batch)
```

---

## 2. Matriks Rute & Strategi Rendering

| URL Path | Nama Halaman | Target Pengguna | Otentikasi & Akses | Strategi Rendering | Komponen Utama |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Landing Page MRC XI | Publik | Bebas Akses | ISR (Revalidate 1 jam) | Hero Section, Sisa Kuota Realtime, Countdown Freeze H-14, CTA Register |
| `/jadwal-rulebook` | Rulebook & Jadwal | Publik / Peserta | Bebas Akses | SSG (Static) | Tab Per Kategori (LF Jr, LF Umum, Sumobot, SoccerBot), Download PDF Rulebook |
| `/hall-of-fame` | Hall of Fame | Publik | Bebas Akses | SSG (Static) | Galeri Juara, Filter Edisi Tahun |
| `/keranjang` | Keranjang & Checkout | Pendaftar / Pembina | Bebas Akses | CSR (Client-Side) | Multi-team Form, Direct Pricing Calculator, Payment Selector (QRIS/8 VA) |
| `/pembayaran/[order_code]` | Instruksi Pembayaran | Pendaftar | Token / Order Code Match | Edge SSR + Realtime | Dynamic QRIS Display, Copy VA Number, Realtime Status Listener, Manual Polling Button |
| `/portal/[token]` | Portal Mandiri Tim | Pembina / Ketua | Portal Token (UUID v4) | CSR Heavy Compute | Member Editor, Browser Image Compressor, Client PDF Generator ID Card, Active Checkbox |
| `/admin/login` | Portal Auth Admin | Panitia | SSO Redirect | Static | Handshake Redirect ke `robotik-pnp.com/login` |
| `/admin/dashboard` | Dashboard Overview | Panitia / Juri | SSO Cookie + RLS | Edge SSR | Metric Cards, Realtime Chart Kuota per Batch, Data Freeze Alert |
| `/admin/pendaftar` | Manajemen Data Pendaftar | Panitia | SSO Cookie + RLS | Data terotorisasi di server, ekspor di browser | Pencarian dan filter tim, detail tagihan, log persetujuan, ekspor CSV dan XLSX |
| `/admin/verifikasi` | Verifikasi Berkas | Verifikator | SSO (`VERIFICATOR`) | CSR | Split View Document Review, Reject Reason Modal, Approval Trigger |
| `/admin/transaksi` | Rekonsiliasi Transaksi | Bendahara / Panitia | SSO Cookie + RLS | Data terotorisasi di server, ekspor di browser | Ledger pesanan per order, filter status dan metode, flag PENDING lewat 60 menit, detail tagihan Midtrans, ekspor CSV/XLSX LPJ |
| `/admin/checkin` | Meja Scanner Presensi | Petugas Check-in | SSO (`CHECKIN_DESK`) | CSR Heavy Compute | Camera Scanner (ZXing/Html5-QRCode), Manual ID Search, Badge Delivery Toggle |
| `/admin/diskualifikasi` | Berita Acara Juri | Juri / Super Admin | SSO (`SUPER_ADMIN`) | CSR | Form Berita Acara, Private Storage Uploader, Status Lock Override |
| `/admin/lpj` | Rekap LPJ & Presensi | Sekretariat / Panitia | SSO (`SUPER_ADMIN`) | CSR Heavy Compute | Client-side PDF Generator (Jadwal x Kategori), Export CSV/Excel |
| `/admin/timeline` | Jadwal Acara | Super Admin | SSO organisasi; login akun uji untuk Supabase lokal | Server Component dan Server Actions | Jadwal batch per kategori, batas pembekuan, serta tambah, ubah, tayangkan, dan arsipkan agenda per edisi |
| `/admin/pembayaran` | Operasional Midtrans | Panitia | Terbuka sementara; login merchant di Midtrans | Server Component statis | Tautan transaksi, metode pembayaran, dan pengaturan notifikasi Midtrans |
| `/admin/pengaturan` | Inisialisasi Edisi | Super Admin | SSO organisasi; login akun uji untuk Supabase lokal | Server Component dan Server Actions | Buat, edit, aktifkan, dan arsipkan edisi; kelola kategori dan batch draf; lihat harga, kuota, dan jadwal batch edisi aktif |

---

## 3. Penanganan Akses Rute & HTTP Status Codes

1. **Token Portal Tidak Valid (`/portal/invalid-token`):** HTTP 404 / Custom Error Card.
2. **Kondisi H-14 Passed pada `/portal/[token]`:** HTTP 200 dengan State *Read-Only Banner* (Form di-disable penuh).
3. **Sesi SSO Admin Expired (`/admin/*`):** HTTP 302 Redirect otomatis ke `https://robotik-pnp.com/login?next=...`.
4. **Metode Pembayaran Kedaluwarsa (`/pembayaran/[order_code]`):** Realtime update status menjadi `EXPIRED` dengan tombol *"Buat Order Baru"*.
