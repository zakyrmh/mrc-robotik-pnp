# Kebijakan Klasifikasi, Retensi, dan Pemusnahan Data MRC XI

* **Dokumen ID:** `POL-RET-MRCXI-2027-001`
* **Acuan Regulasi:** UU No. 27 Tahun 2022 (UU PDP) & UU No. 1 Tahun 2024 (UU ITE)

---

## 1. Klasifikasi Data

Sistem MRC XI membagi data ke dalam 4 tingkatan klasifikasi:

| Kelas Data | Contoh Elemen Data | Kontrol Akses & Keamanan Minimum |
| :--- | :--- | :--- |
| **Publik** | Nama Tim, Asal Sekolah/Instansi, Kategori Lomba, Skor Lomba, Galeri Juara | Terbuka untuk umum via website utama (`/hall-of-fame`, `/jadwal-rulebook`). Tanpa menampilkan data kontak. |
| **Internal Operasional** | Status Verifikasi Berkas, Rekap Presensi Meja Check-in, Jadwal Tampil | Akses terbatas untuk Panitia & Juri terautentikasi sesuai kewenangan per divisi. |
| **Rahasia (Confidential)** | Nama Lengkap Peserta/Pembina, Email, No. WhatsApp, Tanggal Lahir | Enkripsi *in-transit*, RLS Supabase, akses terbatas melalui token portal atau login admin SSO. |
| **Sangat Rahasia (Restricted)** | Foto Kartu Pelajar / Identitas, Pas Foto Peserta, Scan Berita Acara Juri, Log Persetujuan | Private Storage Bucket `mrc-documents`. Akses gambar wajib via Signed URL berdurasi pendek (2 menit). |

---

## 2. Prinsip Minimisasi Data

* Data yang dikumpulkan terbatas pada kebutuhan penyelenggaraan lomba, verifikasi usia kelayakan, komunikasi notifikasi, dan pencetakan kokarde/sertifikat.
* **Tidak Meminta NIK/NISN:** Pengumpulan NIK/NISN dieliminasi untuk mengurangi risiko privasi; verifikasi usia kategori LF Junior cukup menggunakan tanggal lahir dan kartu pelajar.
* Data produksi dilarang digunakan pada lingkungan pengujian (*development* / *staging*).

---

## 3. Jadwal Retensi Data (Data Retention Schedule)

| Kategori Data | Masa Simpan Operasional | Tindakan Akhir Retensi |
| :--- | :--- | :--- |
| **Isi Keranjang Belanja (Browser)** | Hingga checkout berhasil atau dibersihkan pengguna | Hapus dari `localStorage` browser pendaftar |
| **Order Kedaluwarsa / Expired** | 90 hari setelah tanggal order dibuat | Penghapusan otomatis record order un-paid dari database |
| **Pas Foto & Identitas Peserta** | 90 hari setelah acara & penerbitan sertifikat selesai | Hapus permanen dari storage `mrc-documents` dan catat Berita Acara Pemusnahan |
| **Data Kontak Pembina & Tim** | 1 tahun setelah acara (untuk keperluan klaim sertifikat & info edisi mendatang) | Anonimisasi data kontak atau penghapusan atas permintaan subjek data |
| **Log Persetujuan & LPJ Finansial** | 5 tahun sesuai regulasi kearsipan keuangan/LPJ instansi PNP | Arsip terproteksi lalu dimusnahkan |

---

## 4. Prosedur Pemusnahan Data

Pemusnahan data digital (record database dan file storage) dilakukan setelah masa retensi berakhir. Pemusnahan dicatat dalam **Berita Acara Pemusnahan Data** yang memuat jumlah record/file yang dihapus, metode pemusnahan, timestamp, serta ditandatangani oleh Ketua Pelaksana dan Super Admin.