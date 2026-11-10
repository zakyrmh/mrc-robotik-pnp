# Security & Compliance Plan
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `SEC-MRCXI-2027-001`
- **Kerangka Kepatuhan:** UU Perlindungan Data Pribadi (UU No. 27 Tahun 2022), Standar OWASP Top 10, WCAG 2.2 AA

Dokumen turunan yang wajib dibaca bersama:

- [`legal/README.md`](./legal/README.md) — status referensi hukum;
- [`policies/data-classification-and-retention.md`](./policies/data-classification-and-retention.md) — data anak, klasifikasi, retensi, dan pemusnahan;
- [`policies/participant-rules-and-enforcement.md`](./policies/participant-rules-and-enforcement.md) — persetujuan OTP, versi rulebook, sanksi, dan keberatan;
- [`operations/audit-logging-plan.md`](./operations/audit-logging-plan.md);
- [`operations/incident-response-plan.md`](./operations/incident-response-plan.md); dan
- [`operations/security-compliance-checklist.md`](./operations/security-compliance-checklist.md).

---

## 1. Klasifikasi Data & Penanganan Privasi (UU PDP)

Sebagian besar peserta MRC XI adalah siswa sekolah (anak di bawah umur) serta mahasiswa. Maka klasifikasi data diberlakukan ketat:

| Kategori Data | Contoh Atribut | Tingkat Akses | Kebijakan Penanganan |
| :--- | :--- | :--- | :--- |
| **Publik** | Nama Tim, Asal Sekolah, Kategori, Foto Juara di Hall of Fame | Terbuka | Disajikan via CDN/ISR tanpa membocorkan kontak pribadi. |
| **Sensitif Internal** | Pas Foto Peserta, Foto Kartu Pelajar / KTM | Rahasia (Restricted) | Disimpan di Private Bucket `mrc-documents`. Hanya bisa dibaca melalui Signed URL (TTL 2 menit) oleh panitia verifikator terautentikasi. |
| **Rahasia Transaksi** | `access_token` pendaftar, No. WhatsApp, Email | Sangat Rahasia (Confidential) | Dilarang dikembalikan pada endpoint publik atau dicatat di server console logs / Vercel Analytics. |
| **Data Finansial** | Token Snap Midtrans, Status Pembayaran | Transaksional | Diproses langsung via Midtrans SDK, tidak menyimpan data kartu kredit atau kredensial bank di database lokal. |

Data peserta junior/belum dewasa hanya dapat diproses setelah persetujuan orang tua/wali yang terpisah dan dapat dibuktikan. Pembina/PJ tetap menyetujui aturan atas order/tim, tetapi tidak menggantikan wali untuk pemrosesan data anak.

---

## 2. Model Otorisasi & Row Level Security (RLS)

1. **Role-Based Access Control (RBAC):**
   - `super_admin`: Akses penuh mutasi master kategori, persetujuan perubahan data darurat pasca H-14, dan manajemen hak panitia.
   - `admin_verifikator`: Akses baca data berkas peserta, memberikan status `VERIFIED` atau `REVISION_REQUIRED`. Dilarang mengubah status pembayaran.
   - `admin_checkin`: Akses baca data tim yang telah `PAID`, mencatat presensi hari-H dan penyerahan kokarde di meja registrasi. Dilarang mengubah nama tim/berkas.
2. **Perlindungan Tamu (Zero Guest Auth via Server Action):**
   - Role `anon` di Supabase dilarang memiliki hak `SELECT` atau `UPDATE` langsung ke tabel `orders`, `teams`, dan `persons`.
   - Seluruh mutasi pendaftar diverifikasi di Next.js Server Action melalui pengecekan `access_token` kriptografis (UUID v4) menggunakan koneksi server Supabase yang aman.

---

## 3. Penegakan Batas Beku Data (Data Freeze H-14)

1. **Database Constraint & Trigger:**
   - Database menolak operasi update pada tabel `teams` dan `team_members` jika tanggal saat ini sudah melewati batas `orders.data_frozen_at` (H-14), kecuali pemanggilan dilakukan oleh role `super_admin`.
2. **Mitigasi Permintaan Ralat:**
   - Tidak ada toleransi ralat nama via WhatsApp panitia. Ralat darurat pasca H-14 wajib mengajukan surat resmi yang diunggah ke sistem dan di-review Super Admin dengan pencatatan `audit_logs`.

---

## 4. Keamanan Pintu & Zonasi Venue Gedung PKM

1. **Zona Steril Lapangan / Pit Stop:**
   - Petugas keamanan memeriksa kokarde fisik peserta/panitia. Pemindaian QR kokarde menampilkan foto dan status keabsahan.
2. **Zona Penonton Tribun Atas:**
   - Pemeriksaan tiket penonton menggunakan pemindai QR Tiket Pengunjung.
    - Sistem mencatat timestamp pemindaian tiket untuk mencegah penggunaan berulang satu tiket yang sama (*anti-passback*).

---

## 5. Persetujuan Aturan dan Penegakan

Aturan tidak ditegakkan hanya berdasarkan checkbox generik. Sistem merekam versi dan checksum dokumen, ringkasan/tes pemahaman, OTP Pembina/PJ, dan OTP wali peserta junior. Perubahan material memerlukan persetujuan ulang.

Diskualifikasi dan sanksi berat memerlukan laporan berbukti dan keputusan komite minimal tiga orang. Pihak terlapor mendapat kesempatan menjelaskan dan mengajukan keberatan maksimal 60 menit untuk putusan hari-H atau 1x24 jam untuk administratif. Detail normatif berada pada kebijakan penegakan peserta.
