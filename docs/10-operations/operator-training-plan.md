# Rencana Pelatihan Operator & Panitia Meja Registrasi (Operator Training Plan)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `TRN-MRCXI-2027-001`
- **Target Peserta Training:** Panitia Meja Registrasi Ulang (Check-in Desk), Verifikator Berkas, dan Koordinator Lapangan Gedung PKM PNP
- **Jadwal Pelaksanaan:** H-3 dan Gladi Bersih H-1 Acara

---

## 1. Tujuan Pelatihan

1. Memastikan panitia meja registrasi menguasai alur sistem hybrid: pemindaian digital di `/admin/checkin` sekaligus penanganan lembar fisik tanda tangan basah.
2. Mencegah kesalahan umum lapangan: salah mencatat penyerahan kokarde sebagai kehadiran personil, atau memberikan kokarde ganda pada pembimbing yang mendampingi lebih dari satu tim.
3. Memastikan kesiapan panitia menghadapi skenario darurat (koneksi internet mati, salah cetak nama, atau peserta telat).

---

## 2. Modul Pelatihan & Skenario Role-Play

### Modul A: Alur Normal Registrasi Hari-H (Standard Flow)
1. Tim tiba di depan meja registrasi membawa QR Tiket pada smartphone pembina/ketua.
2. Petugas memindai QR Code menggunakan kamera laptop/tablet di `/admin/checkin`.
3. Petugas mencocokkan wajah personil yang hadir dengan foto identitas di layar.
4. Petugas menekan tombol **"Hadir & Serahkan Kokarde"**.
5. Petugas mengarahkan seluruh personil yang hadir untuk membubuhkan **tanda tangan fisik basah** pada Lembar Daftar Hadir Resmi Meja Registrasi.

### Modul B: Skenario Perwakilan Kokarde (Representative Pickup)
- **Kondisi:** Ketua tim dan 1 anggota sudah tiba, tetapi anggota 2 masih di perjalanan/terjebak macet. Ketua ingin mengambil seluruh kokarde agar bisa menyiapkan robot di pit stop.
- **Tindakan Operator yang Benar:**
  - Pilih Ketua dan Anggota 1 -> Klik **"Hadir & Serahkan Kokarde"**.
  - Pilih Anggota 2 -> Klik opsi **"Serahkan Kokarde (Diwakilkan)"** -> Pilih penerima: `Ketua Tim`.
  - **Penting:** Anggota 2 berstatus **Belum Hadir**, namun kokardenya tercatat **Sudah Diserahkan**.
  - Saat Anggota 2 akhirnya tiba di venue, petugas tinggal menekan **"Catat Hadir Saja"** dan meminta tanda tangan basah tanpa menyerahkan kokarde baru.

### Modul C: Skenario Pembimbing Multi-Tim (Canonical Person Deduplication)
- **Kondisi:** Seorang pembimbing membawa 3 tim berbeda dalam satu sekolah.
- **Tindakan Operator yang Benar:**
  - Sistem hanya akan menerbitkan 1 kokarde untuk pembimbing tersebut pada pemindaian tim pertama.
  - Pada pemindaian tim ke-2 dan ke-3, sistem memberi notifikasi hijau: *"Kokarde Pembimbing sudah diserahkan pada Tim A"*.
  - Petugas **dilarang memberikan kokarde tambahan** atau jatah makan ekstra.

### Modul D: Penanganan Penonton Tribun (Audience Ticketing)
- **Kondisi:** Pengunjung umum ingin masuk ke arena lantai utama lapangan.
- **Tindakan Petugas Keamanan/Pintu:**
  - Tolak dengan sopan masuk ke area utama jika tidak mengenakan kokarde resmi.
  - Arahkan ke tangga tribun atas dengan membeli Paket Tiket Tribun + Merchandise.
  - Pindai tiket penonton di pintu atas; pastikan merchandise (stiker/gantungan kunci/kaos) diserahkan sesuai hak paket.

### Modul E: Prosedur Darurat & Offline (Internet Venue Down)
1. Jika koneksi internet di Gedung PKM terputus, petugas beralih 100% ke **Lembar Fisik Cadangan (Hardcopy Master)** yang telah dicetak pasca H-14.
2. Petugas mencatat kehadiran dan tanda tangan secara manual di kertas master bernomor register.
3. Setelah internet pulih, koordinator meja melakukan rekonsiliasi data (*batch catch-up input*) ke sistem admin.

---

## 3. Evaluasi Kesiapan Petugas (Checklist Kelulusan)

Setiap operator meja registrasi wajib lulus simulasi berikut sebelum bertugas:
- [ ] Mampu menyelesaikan 1 tim (3 personil) dalam waktu $< 60\text{ detik}$.
- [ ] Memahami perbedaan tombol *Hadir Saja* vs *Serahkan Kokarde (Diwakilkan)*.
- [ ] Tahu cara menolak permintaan ralat nama di tempat (karena data sudah beku di H-14).
- [ ] Memastikan tanda tangan basah tidak pernah terlewat sebelum kokarde diserahkan ke tangan peserta.
