# Rencana Pelatihan Operator & Panitia Meja Registrasi (Operator Training Plan)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `TRN-MRCXI-2027-001`
* **Status Dokumen:** Terverifikasi & Selaras dengan SAD, Kebijakan Privasi, & MTP
* **Target Peserta Training:** Panitia Meja Registrasi Ulang (`admin_checkin`), Verifikator Berkas (`admin_verifikator`), Divisi Keamanan Venue, dan Tim Media
* **Jadwal Pelaksanaan:** H-3 (Pelatihan Teori & Sistem) dan H-1 (Gladi Bersih di Gedung PKM PNP)

---

## 1. Tujuan Pelatihan

1. **Penguasaan Sistem Hybrid:** Memastikan operator meja registrasi menguasai alur pemindaian digital pada dashboard `/admin/checkin` sekaligus pencatatan lembar fisik tanda tangan basah.
2. **Penegakan Privasi & SOP Opt-Out Foto:** Memastikan panitia dapat mengidentifikasi peserta yang mengajukan keberatan dokumentasi promosi (*opt-out*) dan menempelkan stiker lingkaran merah pada kokarde fisik.
3. **Pencegahan Kesalahan Lapangan:** Mencegah pencatatan keliru antara penyerahan kokarde (`badge_delivered`) dengan kehadiran fisik (`is_present`), serta mencegah penerbitan kokarde/konsumsi ganda bagi pembina multi-tim.
4. **Resiliensi Operasional:** Melatih panitia dalam menghadapi skenario kendala jaringan internet di venue via *Hardcopy Master Sheet* pasca H-14.

---

## 2. Modul Pelatihan & Skenario Operasional

### Modul A: Akses Sistem Admin & Verifikasi Berkas (Pra-Acara)
1. **Otentikasi Admin:** Operator masuk ke sistem admin menggunakan SSO domain induk `robotik-pnp.com` dengan kewenangan role `admin_checkin` atau `admin_verifikator`.
2. **Pemeriksaan Dokumen Terproteksi:** Verifikator memeriksa kelengkapan pas foto dan kartu pelajar (Kategori LF Junior) yang dibuka via *Signed URL* Supabase Storage (berdurasi 2 menit).
3. **Penegakan H-14 Data Freeze:** Operator **dilarang keras** mengubah ejaan nama atau mengganti anggota di meja registrasi. Seluruh mutasi pasca H-14 wajib diarahkan ke Meja Super Admin melalui prosedur *Emergency Change Request*.

---

### Modul B: Alur Normal Registrasi Ulang Hari-H (Standard Flow)
1. Tim tiba di meja registrasi Gedung PKM PNP dengan menunjukkan QR Code Portal/Tiket di smartphone.
2. Operator memindai QR Code menggunakan alat pemindai / tablet di endpoint `/admin/checkin`.
3. Operator mencocokkan data visual peserta dengan foto yang tertera di sistem.
4. **Pengecekan Status Opt-Out Dokumentasi:**
   * Operator memeriksa apakah tim/peserta menandai opsi *Opt-Out* dokumentasi promosi di portal, atau mengajukan keberatan di tempat.
   * Jika **YA**, operator **WAJIB menempelkan Stiker Lingkaran Merah** pada sudut kanan atas kokarde fisik peserta sebelum diserahkan. Stiker ini menjadi penanda bagi Tim Media agar tidak mengambil/menerbitkan foto *close-up* atau materi iklan sponsor dari peserta tersebut.
5. Operator menekan tombol **"Hadir & Serahkan Kokarde"**.
6. Operator meminta peserta/pembina membubuhkan **tanda tangan fisik basah** pada Lembar Presensi Resmi Meja Registrasi.

---

### Modul C: Skenario Perwakilan Kokarde (Representative Pickup)
* **Kondisi:** Ketua tim dan 1 anggota telah tiba di venue, namun Anggota 2 masih dalam perjalanan. Ketua ingin mengambil seluruh kokarde agar dapat segera memasuki arena pit-stop.
* **Tindakan Operator yang Benar:**
  1. Pada sistem admin `/admin/checkin`, centang Ketua dan Anggota 1 $\rightarrow$ Klik **"Hadir & Serahkan Kokarde"** (`is_present = true`, `badge_delivered = true`).
  2. Pilih Anggota 2 $\rightarrow$ Klik opsi **"Serahkan Kokarde (Diwakilkan)"** $\rightarrow$ Pilih penerima: `Ketua Tim` (`badge_delivered = true`, `is_present = false`).
  3. Serahkan paket kokarde fisik kepada Ketua Tim.
  4. **Pencegahan Ketersediaan Susulan:** Saat Anggota 2 kemudian tiba di venue, petugas menekan **"Catat Hadir Saja"** (`is_present = true`) dan meminta tanda tangan basah **tanpa menerbitkan kokarde baru**.

---

### Modul D: Deduplikasi Pembina Multi-Tim (Canonical Person)
* **Kondisi:** Seorang Pembina mendampingi 3 tim dari sekolah yang sama.
* **Tindakan Operator yang Benar:**
  1. Pemindaian Tim 1: Sistem menerbitkan 1 kokarde Pembina dan 1 jatah konsumsi.
  2. Pemindaian Tim 2 & Tim 3: Sistem menampilkan notifikasi hijau: *"Kokarde Pembimbing telah diserahkan pada Tim A (ID Person: XXX)"*.
  3. Operator **dilarang memberikan kokarde pembina tambahan atau jatah makan ekstra**.

---

### Modul E: Penonton Tribun & Tiket OTS (Audience Access)
* **Kondisi:** Penonton umum, alumni, atau supporter ingin menyaksikan pertandingan di arena Gedung PKM PNP.
* **Tindakan Petugas Pintu Utama & Keamanan:**
  1. Area steril lantai 1 / pit-stop hanya diperuntukkan bagi peserta dan pembina yang mengenakan **Kokarde Resmi MRC XI**.
  2. Arahkan penonton umum ke Loket OTS Tribun Atas untuk membeli **Paket Tiket Tribun + Merchandise**.
  3. Petugas Pintu Atas memindai QR Tiket Penonton. Jika dipindai ulang oleh orang berbeda, sistem menampilkan alert merah **"Anti-Passback: Tiket Sudah Dipakai"**.

---

### Modul F: Prosedur Darurat & Offline Fallback (Internet Down)
1. Apabila koneksi internet di Gedung PKM PNP terputus total:
   * Operator beralih 100% menggunakan **Hardcopy Master Presensi Sheet** yang telah dicetak pasca H-14.
   * Operator mencatat kehadiran dan penyerahan kokarde secara manual di kertas master bernomor register.
2. Setelah jaringan pulih, Koordinator Meja Registrasi melakukan input rekonsiliasi susulan (*batch catch-up input*) ke sistem admin dan mengunggah pindaian lembar presensi ke storage `checkin_physical_sheets`.

---

## 3. Matriks Evaluasi & Threshold Kelulusan Operator

Seluruh operator meja registrasi wajib lulus simulasi gladi bersih H-1 pada kriteria berikut:

| Parameter Evaluasi | Target Minimum | Tindakan Jika Gagal |
| :--- | :--- | :--- |
| **Kecepatan Pemrosesan Normal** | $\le 60\text{ detik}$ per tim (3 personil) | Pelatihan ulang alur navigasi `/admin/checkin` |
| **Akurasi Pembedaan Hadir vs Diwakilkan** | $100\%$ tepat memilih tombol pada sistem | Uji skenario ulang Modul C |
| **Kepatuhan Penempelan Stiker Opt-Out** | $100\%$ penempelan stiker merah untuk tim opt-out | Evaluasi bersama Tim Privasi & Keamanan |
| **Penegakan Hard Freeze H-14** | $0$ toleransi edit nama di meja registrasi | Penguncian otorisasi akun ke role non-edit |
| **Penanganan Master Offline Sheet** | Mampu melakukan pencatatan manual sesuai nomor register | Pelatihan prosedur darurat fisik |