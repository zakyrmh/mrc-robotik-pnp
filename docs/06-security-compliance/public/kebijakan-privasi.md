# Kebijakan Privasi Minangkabau Robot Contest XI

> **Status: DRAF BAHAN — SIAP DIPUBLIKASIKAN SETELAH VERIFIKASI AKHIR**

* **ID Dokumen:** `PRIVACY-MRCXI-2027`
* **Versi:** `1.0-DRAFT`
* **Tanggal Berlaku:** `[WAJIB DIISI TANGGAL RILIS]`
* **Pengendali Data:** Unit Kegiatan Mahasiswa Robotik Politeknik Negeri Padang (“UKM Robotik PNP”)
* **Pelaksana Pemrosesan:** Panitia Minangkabau Robot Contest XI (“Panitia MRC XI”)
* **Situs Resmi:** `https://mrc.robotik-pnp.com`

---

## Ringkasan Privasi

1. Kami memproses data pribadi untuk pendaftaran, verifikasi kelayakan, transaksi pembayaran, presensi acara, pencetakan kokarde/sertifikat, serta akuntabilitas LPJ kompetisi.
2. Pas foto dan dokumen identitas peserta disimpan secara **privat** di server terproteksi dan **tidak pernah ditampilkan kepada publik**.
3. Pendaftaran peserta berusia di bawah 18 tahun/jenjang sekolah dilakukan oleh Pembina/Penanggung Jawab (PJ) yang menjamin telah memperoleh persetujuan resmi dari Orang Tua/Wali.
4. Pengambilan foto/video suasana umum acara dilakukan untuk arsip dan dokumentasi venue. Jika peserta/wali **keberatan** fotonya digunakan untuk materi promosi khusus, keberatan (*opt-out*) dapat diajukan kepada panitia untuk pemberian penanda khusus pada kokarde.
5. Kami mengintegrasikan penyedia infrastruktur tepercaya: **Cloudflare** (Hosting & Anti-Bot), **Supabase** (Database & Private Storage), **Midtrans** (Payment Gateway), **Resend** (Email Notifikasi), dan **Upstash** (Rate Limiting).
6. Kami **tidak menjual** data pribadi Anda kepada pihak manapun.

---

## 1. Pengendali Data & Kontak

UKM Robotik PNP bertindak sebagai Pengendali Data Utama atas penyelenggaraan MRC XI.

* **Email Resmi Privasi:** `mrc@robotik-pnp.com` *(Atau email panitia yang ditunjuk)*
* **WhatsApp Komunitas / Layanan:** `[WAJIB DIISI — NOMOR RESMI PANITIA]`
* **Alamat Sekretariat:** Sekretariat UKM Robotik, Gedung Pusat Kegiatan Mahasiswa (PKM) Politeknik Negeri Padang, Kampus Limau Manis, Padang, Sumatera Barat.

---

## 2. Data yang Kami Kumpulkan

### A. Data Pembina / Penanggung Jawab (PJ)
* Nama Lengkap, Asal Instansi/Sekolah, Email Aktif, No. WhatsApp.
* Rekaman Persetujuan Elektronik (*Active Checkbox*): Versi Dokumen, Hash SHA-256, Waktu UTC, Alamat IP, dan User-Agent.

### B. Data Peserta Tim
* Nama Lengkap, Kategori Lomba, Peran Tim (Ketua/Anggota), Tanggal Lahir (untuk verifikasi usia kelayakan Kategori Junior).
* Pas Foto Resmi (untuk kokarde) dan Scan Kartu Pelajar/Identitas (khusus Kategori Junior).
* Data Kehadiran Hari-H dan Rekap Penyerahan Kokarde.

### C. Data Transaksi & Teknis
* Rincian Order, Kode Transaksi Midtrans, Status Bayar, Metode Pembayaran Pilihan, Alamat IP, dan Log Anti-Bot Cloudflare Turnstile.

---

## 3. Tujuan & Dasar Hukum Pemrosesan

| Tujuan Pemrosesan | Data yang Diproses | Dasar Hukum Pemrosesan |
| :--- | :--- | :--- |
| Pemrosesan Order & Pembayaran | Identitas PJ, Tim, Nominal Transaksi | Pelaksanaan Perjanjian Pendaftaran |
| Verifikasi Kelayakan Kategori Junior | Tanggal Lahir, Kartu Pelajar, Pas Foto | Pemenuhan Aturan Kompetisi & Kewajiban Hukum (UU ITE / UU PDP) |
| Komunikasi Notifikasi Transaksi & Link Portal | Email & WhatsApp PJ | Pelaksanaan Layanan Pendaftaran |
| Presensi & Penerbitan Kokarde/Sertifikat | Nama Peserta, Instansi, Status Kehadiran | Operasional Kompetisi & Akuntabilitas LPJ |
| Keamanan Platform & Pencegahan Fraud | IP Address, User-Agent, Log Security | Kepentingan Sah Pelindungan Sistem |

---

## 4. Persetujuan Orang Tua / Wali (Peserta Di Bawah Umur)

Sesuai ketentuan UU No. 27 Tahun 2022 (UU PDP) dan UU No. 1 Tahun 2024 (UU ITE), pemrosesan data anak di bawah usia 18 tahun wajib memperoleh persetujuan Orang Tua/Wali. Pembina/PJ yang mendaftarkan tim secara hukum menyatakan dan menjamin telah mengantongi izin resmi dari Orang Tua/Wali masing-masing anggota tim sebelum memasukkan data ke platform MRC XI.

---

## 5. Keamanan & Penyimpanan Data

Kami menerapkan perlindungan teknis standar industri:
* **Storage Terproteksi:** Kartu identitas dan pas foto disimpan dalam bucket *Private* Supabase Storage `mrc-documents` dan hanya dapat diakses melalui *Signed URL* berdurasi 2 menit oleh panitia terverifikasi.
* **Enkripsi Data:** Data dikirimkan menggunakan enkripsi HTTPS/TLS 1.3 dan disimpan dengan enkripsi AES-256.
* **Pembekuan Data H-14:** Akses edit data mandiri dikunci permanen pada H-14 (20 Februari 2027 23.59 WIB) untuk menjaga integritas data kompetisi.

---

## 6. Pihak Ketiga Penerima Data (Sub-processors)

Data Anda hanya dibagikan kepada penyedia layanan yang mendukung sistem kami:
* **Cloudflare, Inc.:** Penyedia Hosting Workers, Web Application Firewall (WAF), dan Turnstile.
* **Supabase, Inc.:** Penyedia Database PostgreSQL dan Private Storage.
* **PT Midtrans:** Penyedia Gateway Pembayaran (QRIS, VA Bank, GoPay).
* **Resend, Inc.:** Penyedia layanan pengiriman Email Notifikasi Transaksi & Link Portal.
* **Upstash, Inc.:** Penyedia layanan Rate Limiting API.
* **Domain Induk `robotik-pnp.com`:** Penyedia Otentikasi SSO khusus Panitia.

---

## 7. Retensi & Pemusnahan Data

* **Berkas Identitas & Foto:** Dihapus permanen dari penyimpanan server maksimal **90 hari** setelah kompetisi dan penerbitan sertifikat selesai.
* **Data Transaksi & LPJ:** Dipertahankan selama **5 tahun** sesuai kewajiban kearsipan finansial dan akuntabilitas instansi.
* **Isi Keranjang Belanja:** Tersimpan di browser pengguna dan dapat dihapus sewaktu-waktu oleh pengguna.

---

## 8. Hak Anda & Mekanisme Keberatan (Opt-Out)

Subjek data atau Orang Tua/Wali berhak mengajukan permohonan akses, koreksi, atau keberatan penggunaan data dengan menghubungi Panitia melalui email `mrc@robotik-pnp.com`.

* **Keberatan Foto Promosi (*Opt-Out*):** Apabila peserta/wali keberatan fotonya digunakan dalam publikasi promosi media sosial/sponsor, peserta/pembina cukup melapor saat registrasi ulang di venue untuk mendapatkan stiker penanda khusus pada kokarde fisik.

---

## Persetujuan Dokumen Sebelum Publikasi

| Peran | Nama | Tanggal | Tanda Tangan / Persetujuan |
| :--- | :--- | :--- | :--- |
| Ketua Pelaksana MRC XI | `[WAJIB DIISI]` | `[WAJIB DIISI]` | `[WAJIB DIISI]` |
| Ketua UKM Robotik PNP | `[WAJIB DIISI]` | `[WAJIB DIISI]` | `[WAJIB DIISI]` |
| Pembina UKM Robotik PNP | `[WAJIB DIISI]` | `[WAJIB DIISI]` | `[WAJIB DIISI]` |