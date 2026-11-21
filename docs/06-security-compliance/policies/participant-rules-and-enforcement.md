# Kebijakan Persetujuan Aturan, Pelanggaran, dan Penegakan MRC XI

* **Dokumen ID:** `POL-ENF-MRCXI-2027-001`
* **Berlaku untuk:** Pembina/Penanggung Jawab (PJ), Orang Tua/Wali, Peserta Kategori Junior, Umum, SoccerBot, Sumobot, dan Panitia MRC XI.
* **Prinsip:** Aturan Jelas, Persetujuan Aktif Terverifikasi, Sanksi Proporsional, Keputusan Berdasar Bukti, dan Hak Keberatan.

---

## 1. Dokumen yang Mengikat

Pendaftar hanya terikat pada dokumen yang tersedia sebelum persetujuan dan dirujuk secara eksplisit pada alur pendaftaran:
1. Syarat dan Ketentuan MRC XI;
2. Kebijakan Privasi MRC XI;
3. Rulebook Per Kategori (Line Follower Junior, Line Follower Umum, SoccerBot, Sumobot);
4. Kode Etik dan Ketertiban Venue Gedung PKM PNP; dan
5. Kebijakan Pembayaran, Pembatalan, dan Sanksi.

---

## 2. Persetujuan Aktif yang Sah (Active Consent)

Pembina/PJ wajib:
* Membaca ringkasan aturan sebelum checkbox persetujuan aktif.
* Mencentang persetujuan elektronik (*Active Checkbox*) pada halaman pendaftaran/portal untuk menyetujui seluruh aturan dan menjamin kewenangan mewakili tim.
* Menjamin bahwa untuk peserta berusia $< 18$ tahun, izin dari orang tua/wali telah diperoleh secara sah.
* Memastikan seluruh isi aturan dan jadwal telah diteruskan kepada seluruh anggota tim.

Sistem menyimpan bukti persetujuan elektronik secara *append-only* di database: `order_id`, `team_id`, versi & SHA-256 hash dokumen, timestamp UTC, IP address, dan user-agent.

---

## 3. Aturan Kritis Lomba

Ringkasan wajib baca mencakup:
* Spesifikasi teknis robot dan keselamatan baterai/komponen.
* Kelayakan usia/jenjang (khusus Line Follower Junior di bawah 19 tahun) dan larangan joki/pemalsuan identitas.
* Batas pembekuan data mandiri (*Hard Data Freeze*) pada **H-14 pukul 23.59 WIB**.
* Jadwal pertandingan 2 hari (Hari 1: Line Follower Junior & Sumobot; Hari 2: Line Follower Umum & SoccerBot).
* Ketertiban area steril pit-stop (hanya untuk peserta ber-kokarde) dan akses penonton ke tribun atas via Tiket OTS.
* Tingkatan sanksi, wewenang Juri dan Panitia, serta mekanisme keberatan.

---

## 4. Perubahan Rulebook Kategori

* Perbaikan ejaan/format tanpa mengubah substansi teknis diterbitkan sebagai perubahan minor.
* Perubahan material pada teknis pertandingan diterbitkan dalam versi PDF baru di situs resmi dan diumumkan melalui WhatsApp Komunitas resmi peserta (serta email jika krusial).
* Perubahan teknis tidak berlaku surut untuk menghukum tindakan sebelum versi tersebut berlaku.

---

## 5. Klasifikasi Pelanggaran & Tindakan

| Tingkat | Contoh Pelanggaran | Tindakan / Sanksi |
| :--- | :--- | :--- |
| **Administratif** | Berkas foto/identitas blur, melewati tenggat perbaikan berkas | Peringatan via portal, penundaan verifikasi berkas |
| **Teknis Ringan** | Dimensi robot sedikit melebihi batas yang dapat disesuaikan di tempat | Peringatan teknis, kewajiban perbaikan sebelum *running* |
| **Teknis Berat** | Robot membahayakan, modul ilegal, atau manipulasi spesifikasi | Penalti poin/ronde, larangan bertanding sementara, diskualifikasi kategori |
| **Perilaku** | Keributan di venue, merusak fasilitas Gedung PKM, mengganggu jalannya laga | Teguran keras, pencabutan kokarde/akses venue, penanganan divisi keamanan |
| **Integritas / Fraud** | Pemalsuan identitas/usia, joki, sabotase robot lawan, suap juri/wasit | Diskualifikasi total tim, pencabutan gelar/hadiah, pengusiran dari venue |

---

## 6. Prosedur Diskualifikasi & Penegakan Hukum

1. Inspektur pertandingan/juri mencatat laporan insiden secara tertulis dilengkapi bukti foto/video.
2. Penanganan diskualifikasi dan sanksi berat diputus oleh **Juri dan Panitia Terkait** (Ketua Pelaksana, Penanggung Jawab Lomba, Koordinator Wasit, dan Divisi Keamanan).
3. Pihak terlapor diberikan hak menyampaikan klarifikasi sebelum putusan final diambil, kecuali pada tindakan darurat keselamatan.
4. Berita Acara Diskualifikasi diunggah ke storage sistem dan status tim diperbarui menjadi `DISQUALIFIED` secara permanen. Tim yang didiskualifikasi karena pelanggaran terbukti tidak berhak menerima refund.

---

## 7. Prosedur Keberatan (Protest)

* **Keberatan Hari-H Pertandingan:** Wajib diajukan secara tertulis oleh Pembina/PJ kepada Meja Penanggung Jawab Lomba maksimal **`[DRAF — 60 MENIT]`** setelah babak/laga selesai.
* **Keberatan Administratif (Pra-Acara):** Diajukan melalui email/WA resmi panitia maksimal **`[DRAF — 1x24 JAM]`** setelah pemberitahuan status diterbitkan.
* Keputusan hasil keberatan yang diterbitkan Juri dan Panitia bersifat final dalam kompetisi MRC XI.