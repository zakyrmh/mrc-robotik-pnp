# Business Requirements Document (BRD)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `BRD-MRCXI-2027-001`
- **Nama Resmi Acara:** Minangkabau Robot Contest XI (MRC XI)
- **Penyelenggara:** Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang
- **Karakteristik Utama:** Budaya Minangkabau yang adaptif dipadukan dengan rekayasa kompetitif & integritas tinggi
- **Status:** Approved Baseline (Ready for Requirements & Technical Engineering)

---

## 1. Latar Belakang & Masalah Bisnis

Pada edisi sebelumnya (MRC X 2026), proses registrasi dan operasional hari-H menghadapi sejumlah kendala integritas data:
1. **Pencemaran Identitas Pembina & Nama Ganda:** Penggunaan model "1 tim 1 form teks" mengakibatkan satu guru pembina yang membawa 3 tim tercatat 3 kali dengan variasi nama/gelar berbeda (contoh: "Budi Santoso", "Budi Santoso, S.Pd."). Hal ini memicu kebingungan pencetakan piagam, pembengkakan jatah konsumsi, dan kelebihan cetak kokarde fisik.
2. **Revisi Manual Luar Sistem:** Adanya toleransi perubahan nama via WhatsApp hingga menjelang pertandingan membebani panitia dan menimbulkan selisih data sertifikat vs data hadir.
3. **Penyusup Non-Kokarde di Area Lapangan Gedung PKM:** Kurangnya kontrol pintu masuk menyebabkan pengunjung tanpa identitas masuk ke arena steril pertandingan, melanggar standar keselamatan kerja dan keamanan kompetisi.
4. **Kebutuhan Bukti LPJ yang Diakui:** Panitia dan institusi membutuhkan bukti fisik tanda tangan basah peserta dan pembina yang dapat dipertanggungjawabkan kepada pimpinan kampus dan lembaga donor/sponsor.
5. **Rendahnya Keterbacaan dan Pembuktian Aturan:** Sebagian pendaftar hanya mencentang persetujuan tanpa memahami rulebook, sehingga penegakan aturan mudah diperdebatkan dan berisiko dianggap sepihak.

---

## 2. Sasaran & Tujuan Bisnis (Business Goals)

- **BG-01:** Menjadikan website `mrc.robotik-pnp.com` sebagai portal kompetisi robotika resmi bertaraf internasional dan siap diajukan dalam kurasi Pusat Prestasi Nasional (Puspresnas).
- **BG-02:** Menjamin integritas data 100% tanpa revisi liar pasca batas **H-14** pelaksanaan lomba.
- **BG-03:** Menerapkan prinsip *Canonical Person*: 1 individu fisik = tepat 1 kokarde, 1 kredensial masuk gedung, dan 1 porsi konsumsi per sesi.
- **BG-04:** Mengamankan area pertandingan Gedung PKM PNP dengan segregasi ketat: area utama untuk personel terakreditasi, dan tribun atas khusus penonton berbayar (Paket Tiket + Merchandise).
- **BG-05:** Menerapkan alur daftar ulang hybrid: kecepatan pencatatan digital real-time dipadukan dengan keabsahan bukti tanda tangan fisik basah untuk LPJ resmi.
- **BG-06:** Memastikan aturan kritis benar-benar disampaikan dan persetujuan Pembina/PJ serta wali peserta junior dapat dibuktikan berdasarkan versi dokumen.
- **BG-07:** Menegakkan pelanggaran secara konsisten melalui bukti, sanksi proporsional, komite bebas konflik kepentingan, dan jalur keberatan berbatas waktu.

---

## 3. Ruang Lingkup Bisnis (Business Scope)

### In-Scope:
1. **Public Official Website & Hall of Fame:** Sejarah, arsip pemenang MRC X, regulasi Rulebook resmi, panduan teknis, jadwal, dan FAQ.
2. **Event-Commerce Cart & Multi-Tim Registration:** Checkout multi-tim dalam satu tagihan Midtrans, reservasi kuota 1 jam, akses mandiri pendaftar via Token Kriptografi (Zero Guest Auth).
3. **Canonical Person & Multi-Category Logic:** Deduplikasi otomatis pembina/peserta, peringatan benturan jadwal peserta multi-kategori, penerbitan 1 sertifikat pembina per acara, dan penerbitan sertifikat peserta per tim.
4. **Data Freeze Enforcement (H-14):** Kunci permanen data pendaftaran pada H-14 untuk pencetakan dokumen fisik dan sertifikat.
5. **Audience Ticketing & Access Control:** Penjualan paket tiket tribun + merchandise resmi untuk penonton umum di Gedung PKM.
6. **Hybrid Check-in & LPJ Reconciliation:** Modul presensi hari-H per anggota, serah-terima kokarde (bisa diwakilkan), lembar tanda tangan fisik resmi, dan rekonsiliasi scan hasil tanda tangan.
7. **Versioned Rules & Enforcement:** Publikasi aturan berversi, ringkasan wajib baca, persetujuan OTP, persetujuan wali peserta junior, pencatatan pelanggaran, putusan komite, dan keberatan.

### Out-of-Scope:
- Sistem manajemen pertandingan otomatis (scoring board digital, overlay OBS, auto-bracket generator) — ditangani modul wasit terpisah.
- Tanda tangan digital via tablet layar sentuh pada hari-H (dihindari demi mitigasi antrean panjang dan reliabilitas hardware).

---

## 4. Aturan Bisnis Inti (Core Business Rules)

| ID Aturan | Judul Aturan | Pernyataan Aturan Bisnis |
| :--- | :--- | :--- |
| **BR-01** | **Batas Beku Data H-14** | Tepat pada H-14 pukul 23:59 WIB sebelum hari pertandingan pertama, akses ubah berkas/nama mandiri oleh pendaftar ditutup secara permanen. Perubahan darurat setelah H-14 wajib melalui izin tertulis Ketua Pelaksana dan persetujuan Super Admin dengan audit trail. |
| **BR-02** | **Satu Kredensial Personel** | Setiap orang fisik hanya berhak atas 1 (satu) kartu kokarde fisik dan 1 (satu) hak konsumsi per jadwal makan, meskipun orang tersebut terdaftar di lebih dari satu tim/kategori. |
| **BR-03** | **Sertifikat Pembimbing Tunggal** | Pembimbing yang mendampingi lebih dari satu tim hanya menerima 1 (satu) lembar Sertifikat Pembimbing resmi per edisi MRC. Seluruh nama tim yang dibimbing dirangkum dalam metadata verifikasi sertifikat. |
| **BR-04** | **Peserta Multi-Kategori** | Peserta diizinkan mengikuti lebih dari 1 tim/kategori. Seluruh risiko benturan jadwal menjadi tanggung jawab peserta. Peserta menerima 1 sertifikat kepesertaan untuk masing-masing tim yang diikutinya. |
| **BR-05** | **Zonasi Akses Gedung PKM** | Area lantai utama Gedung PKM (pit stop dan arena lomba) adalah zona steril yang hanya boleh diakses pemegang kokarde resmi. Pengunjung umum wajib membeli paket Tiket Tribun + Merchandise tanpa batas kuota maksimal sistem, dan hanya diizinkan berada di tribun atas. |
| **BR-06** | **Validasi LPJ Hybrid** | Setiap tim yang hadir wajib menandatangani lembar presensi fisik resmi bermeterai/bernomor register di meja check-in sebagai lampiran otentik LPJ keuangan dan kepanitiaan. Lembar presensi disusun global tanpa pengelompokan kaku per kategori agar antrean meja fleksibel. |
| **BR-07** | **Persetujuan Aturan Berbukti** | Pembina/PJ menyetujui versi syarat, privasi, dan rulebook melalui OTP setelah ringkasan wajib baca. Peserta junior wajib memiliki persetujuan orang tua/wali terpisah. |
| **BR-08** | **Perubahan Material** | Perubahan material pada rulebook atau hak/kewajiban membuat versi baru, diberitahukan kepada pihak terdampak, dan memerlukan persetujuan ulang. Perubahan tidak berlaku surut kecuali tindakan keselamatan yang beralasan dan setara. |
| **BR-09** | **Due Process Sanksi** | Sanksi berat, termasuk diskualifikasi, diputus komite minimal tiga orang berdasarkan klausul yang berlaku dan bukti. Pihak terlapor diberi kesempatan menjelaskan dan jalur keberatan 60 menit untuk putusan hari-H atau 1x24 jam untuk administratif. |
