# Business Requirements Document (BRD)

**Project Name:** Padang State Polytechnic Robotics Competition XI (MRC XI 2027) Management & Event System  
**Document ID:** `BRD-MRCXI-2027-001`  
**Version:** 2.0 (Final - Approved)  
**Target Scale:** Skala Nasional (Standar Kurasi & Integrasi Puspresnas)  
**Author:** Product Management & Core Committee MRC XI  

---

## 1. Executive Summary & Background

Minangkabau Robotics Competition (MRC) XI 2027 merupakan kompetisi robotika tingkat nasional yang diselenggarakan oleh Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang (PNP). Berdasarkan evaluasi penyelenggaraan MRC X 2026, sistem tata kelola pendaftaran dan operasional lapangan mengalami beberapa kendala kritis:

1. **Pendaftaran Melebihi Kuota (*Overbooking*):** Kerentanan sistem lama menyebabkan pendaftar melampaui batas kuota resmi pada kategori Line Follower Umum (39 tim terdaftar dari kuota 36) dan SoccerBot (32 tim terdaftar dari kuota 30).
2. **Duplikasi Data Pembina & Data Personil:** Pembina yang membimbing beberapa tim terdata berulang kali sebagai individu terpisah, berdampak pada pembengkakan anggaran konsumsi, kerancuan alokasi kokarde, dan masalah validasi sertifikat.
3. **Friksi Verifikasi Usia Peserta Junior:** Kategori Line Follower Junior memerlukan mekanisme verifikasi usia (< 19 tahun) yang terstruktur tanpa membebani calon pendaftar dengan prosedur administrasi yang rumit.
4. **Resiko Hukum Kepatuhan & Persetujuan Aturan:** Perlunya rekaman persetujuan aturan (*clickwrap audit log*) yang mengikat secara hukum sesuai UU ITE di Indonesia serta pernyataan kepatuhan persetujuan orang tua/wali untuk peserta di bawah umur.
5. **Kebutuhan Pengarsipan LPJ Kampus:** Diperlukannya integrasi antara presensi digital dan dokumen fisik basah bernomor register untuk pemenuhan akuntabilitas Laporan Pertanggungjawaban (LPJ) keuangan kampus.

Sistem Web MRC XI dirancang untuk menyelesaikan masalah-masalah di atas secara menyeluruh melalui integrasi *Event-Commerce*, penjaminan kuota atomik, tata kelola identitas terpusat (*Canonical Person*), serta otomatisasi dokumen administratif LPJ.

---

## 2. Business Goals (BG)

* **BG-01 (Kesiapan Standar Kurasi Puspresnas):** Menyediakan portal publik terpusat, pengumuman resmi, dan pelaporan kompetisi yang memenuhi kualifikasi kurasi Pusat Prestasi Nasional (Puspresnas) Kementerian Pendidikan Dasar dan Menengah / Kementerian Pendidikan Tinggi, Sains, dan Teknologi.
* **BG-02 (Integritas Data Absolute & Data Freeze H-14):** Menjamin 0% insiden duplikasi nama pembina/peserta dan 0% insiden *overbooking* kuota lomba melalui mekanisme *Hard Data Freeze* otomatis pada H-14 pendaftaran pukul 23:59 WIB.
* **BG-03 (Efisiensi Alokasi Operasional & Konsumsi):** Mengurangi pemborosan anggaran konsumsi dan bahan cetak kokarde hingga 100% duplikasi melalui sistem pemetaan satu identitas fisik ke satu jatah operasional.
* **BG-04 (Kelancaran Presensi LPJ & Check-in):** Mempercepat durasi check-in tim di lokasi kompetisi menjadi maksimal 90 detik per tim dengan integrasi scan QR tiket digital dan pengarsipan lembar presensi fisik basah per kategori.
* **BG-05 (Kepastian Finansial & Transaksi Transparan):** Mengintegrasikan sistem pembayaran otomatis via Payment Gateway Midtrans dengan pembebanan biaya admin kepada pendaftar serta pencatatan transaksi yang transparan.

---

## 3. Scope & Schedule Competitions (Kategori & Jadwal Lomba)

Pelaksanaan kompetisi MRC XI berlangsung selama **2 (dua) hari** dengan pembagian kategori lomba sebagai berikut:

* **Hari Ke-1 (Day 1):**
  1. **Line Follower Junior:** Target kuota 24 tim (Verifikasi khusus usia < 19 tahun).
  2. **Sumobot:** Target kuota 30 tim.
* **Hari Ke-2 (Day 2):**
  1. **Line Follower Umum:** Target kuota 36 tim (Kunci kuota atomik ketat).
  2. **SoccerBot:** Target kuota 30 tim (Kunci kuota atomik ketat).

---

## 4. Business Rules (BR)

### BR-01: Kebijakan Kuota Atomik & Pendaftaran Kolektif
1. Pendaftaran dilakukan dalam alur *Event-Commerce Cart*: Pembina/PJ memilih satu atau beberapa tim di berbagai kategori, melakukan pembayaran via Midtrans Snap, lalu melengkapi data anggota di Portal Tiket setelah status lunas.
2. Penguncian kuota dilakukan secara atomik (*Atomic Database Reservation*). Saat checkout dimulai, kuota dikunci sementara selama **60 menit**. Jika pembayaran tidak diselesaikan dalam 60 menit, kuota dilepas otomatis kembali ke publik.
3. Sisa kuota ditampilkan secara real-time di portal publik. Setelah kuota terpenuhi, tombol pendaftaran kategori tersebut otomatis non-aktif.

### BR-02: Kebijakan Canonical Person & Deduplikasi Data
1. **Definisi:** Satu individu fisik diwakili oleh 1 (satu) record `person_id` unik di dalam database.
2. **Kunci Deduplikasi Pembina:** Menggunakan Nomor WhatsApp (format `+62...`) atau Email aktif. Pendaftar yang memasukkan beberapa tim dianjurkan memilih nama Pembina yang sudah terdaftar untuk menghindari variasi penulisan.
3. **Kunci Deduplikasi Peserta:** Menggunakan penggabungan *Nama Lengkap + Tanggal Lahir + Nama Instansi*.
4. **Hak Operasional:**
   * 1 Pembina hanya menerima 1 (satu) Kokarde Fisik dan 1 (satu) Sertifikat Pembina, meskipun membimbing banyak tim di berbagai kategori.
   * Setiap Pembina/Peserta hanya berhak atas 1 (satu) porsi konsumsi per sesi makan yang terdaftar.

### BR-03: Kepatuhan Hukum, Legalitas Persetujuan & Usia Peserta
1. **Persetujuan Aturan (Clickwrap Agreement):** Sebelum pembayaran dapat dilanjutkan, pendaftar wajib mencentang (*active checkbox*) persetujuan terhadap Rulebook berversi, Syarat & Ketentuan, dan Kebijakan Privasi.
2. **Keabsahan Hukum (UU ITE & PP PSTE):** Centang persetujuan dicatat dalam *Immutable Audit Log* (`consent_logs`) yang menyimpan *timestamp*, alamat IP, User Agent, dan Hash versi rulebook. Mekanisme ini berlaku sebagai Tanda Tangan Elektronik (TTE) Tidak Tersertifikasi yang sah dan Rp0 biaya tambahan.
3. **Pernyataan Izin Orang Tua/Wali:** Teks persetujuan memuat pernyataan tegas bahwa *Pembina/Penanggung Jawab menjamin telah memperoleh izin tertulis resmi dari Orang Tua/Wali untuk seluruh peserta berusia di bawah 19 tahun yang didaftarkan*.
4. **Persyaratan Peserta Junior:** Kategori Line Follower Junior mewajibkan pengisian Tanggal Lahir dan unggah bukti Kartu Pelajar/Kartu Identitas untuk memverifikasi bahwa usia peserta < 19 tahun pada saat event. Peserta berusia < 19 tahun diperbolehkan mengikuti kategori Umum, SoccerBot, atau Sumobot.

### BR-04: Kebijakan Finansial, Biaya Admin & Refund
1. **Biaya Admin Payment Gateway:** Seluruh biaya administrasi transaksi Midtrans ditanggung penuh oleh pihak pendaftar dan ditambahkan otomatis pada saat rincian tagihan checkout.
2. **Kebijakan Refund (Pengembalian Dana):**
   * Pendaftaran resmi ditutup pada H-30 sebelum pelaksanaan event.
   * Pembatalan/pengunduran diri tim yang diajukan **sebelum H-14** dapat diproses refund dengan potongan biaya administrasi (biaya admin Midtrans tidak dapat dikembalikan).
   * Pengunduran diri yang dilakukan **setelah H-14 pukul 23:59 WIB** bersifat *Non-Refundable* (dana tidak dapat dikembalikan) dan slot kuota dibiarkan kosong (tidak dialihkan).
   * Tim yang didiskualifikasi akibat pelanggaran atau gagal melengkapi berkas hingga H-14 tidak berhak atas refund dalam bentuk apapun.

### BR-05: Penjualan Tiket Tribun & Merchandise Penonton (OTS Only)
1. Penjualan paket Tiket Tribun dan Merchandise untuk penonton umum dilaksanakan secara **On-The-Spot (OTS)** di lokasi acara (Gedung PKM PNP).
2. Transaksi OTS dilakukan menggunakan Tunai (Cash) atau QRIS Resmi Kepanitiaan/Organisasi. Penjualan ini **tidak melalui sistem online checkout Midtrans** untuk menghindari kerumitan formulir dan beban biaya admin tambahan bagi penonton *walk-in*.

### BR-06: Operasional Check-in & Lembar Presensi LPJ (Model Per-Kategori)
1. Meja daftar ulang (check-in) pada hari pelaksanaan dibagi menjadi **4 Meja Berdasarkan Kategori Lomba** yang bertanding pada hari tersebut:
   * **Hari 1:** Meja 1 (Line Follower Junior), Meja 2 (Sumobot).
   * **Hari 2:** Meja 1 (Line Follower Umum), Meja 2 (SoccerBot).
2. **Lembar Presensi LPJ:** Berasal dari cetakan PDF *Pre-Filled* hasil ekspor sistem pasca H-14 yang memuat Kode Register Tim, Nama Tim, Instansi, dan Nama Anggota. Pembina/Peserta melakukan tanda tangan basah di meja check-in sesuai kategorinya.
3. **Pengambilan Konsumsi LO:** Liaison Officer (LO) mengantre ke Divisi Konsumsi membawa *Lembar Rekap Jatah Konsumsi LO* (hasil deduplikasi sistem). Divisi Konsumsi menyerahkan makanan dan mencatat penyerahan pada logbook fisik/sistem.

### BR-07: Penegakan Aturan, Sanksi & Keberatan (Due Process)
1. **Wewenang Penindakan:** Keputusan atas sanksi berat atau diskualifikasi tim berada di bawah wewenang gabungan **Dewan Juri** dan **Panitia Inti** (Ketua Pelaksana, Penanggung Jawab Lomba, Koordinator Acara, dan Divisi Keamanan).
2. **Pencatatan Sistem:** Tim yang didiskualifikasi diubah statusnya oleh Admin menjadi `DISQUALIFIED` di database, disertai unggahan Berita Acara Keputusan (PDF/Foto bukti).
3. **Pengumuman Rulebook:** Perubahan aturan/rulebook dikelola via *versioning* dokumen PDF di portal publik dan diumumkan secara resmi melalui kanal **WhatsApp Komunitas**.

---

## 5. Decision Governance & Governance Matrix

| Skenario Operasional | Pengambil Keputusan Utama | Eksekutor Teknis Sistem | Media Dokumentasi |
| :--- | :--- | :--- | :--- |
| **Perubahan Aturan Lomba (Rulebook)** | Koordinator Lomba & Juri Utama | Super Admin (Upload Versioned PDF) | Website Publik & WhatsApp Komunitas |
| **Permohonan Refund (< H-14)** | Bendahara & Ketua Pelaksana | Super Admin (Update Status Transaksi) | Transfer Manual / Rekonsiliasi Midtrans |
| **Data Freeze Exception (> H-14)** | Ketua Pelaksana & PJ Lomba | Super Admin (Buka Akses Edit Khusus) | System Audit Logs (`audit_logs`) |
| **Sanksi Diskualifikasi Hari-H** | Dewan Juri & Divisi Keamanan/Acara | Admin Verifikasi / Super Admin | Berita Acara Penindakan & System DB |