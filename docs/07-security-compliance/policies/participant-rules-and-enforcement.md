# Kebijakan Persetujuan Aturan, Pelanggaran, dan Penegakan MRC XI

- **Berlaku untuk:** Pembina/Penanggung Jawab, orang tua/wali, peserta kategori junior, senior, dan umum, serta tim MRC XI
- **Prinsip:** aturan jelas, persetujuan dapat dibuktikan, sanksi proporsional, keputusan tidak sepihak, dan tersedia keberatan

## 1. Dokumen yang mengikat

Pendaftar hanya terikat pada dokumen yang tersedia sebelum persetujuan dan disebut eksplisit dalam layar persetujuan:

1. Syarat dan Ketentuan MRC XI;
2. Kebijakan Privasi MRC XI;
3. rulebook kategori masing-masing;
4. kode etik dan ketertiban venue; dan
5. kebijakan pembayaran, pembatalan, protes, serta sanksi.

Setiap dokumen memiliki `document_id`, nomor versi, tanggal berlaku, checksum SHA-256, status publikasi, dan ringkasan perubahan. Tautan unduh tetap tersedia setelah pendaftaran.

## 2. Persetujuan yang sah dan sadar

Pembina/PJ wajib:

- membuka ringkasan wajib baca sebelum tombol persetujuan aktif;
- mencentang persetujuan terpisah untuk rulebook, syarat, privasi, dan kewenangan mewakili tim;
- menjawab pertanyaan pemahaman singkat tentang aturan kritis; kegagalan tidak menghukum, tetapi mengarahkan kembali ke bagian terkait;
- memverifikasi OTP melalui email atau WhatsApp terdaftar; dan
- menyatakan bahwa data benar serta aturan telah diteruskan kepada seluruh anggota.

Untuk peserta yang belum dewasa, orang tua/wali memberi persetujuan terpisah melalui tautan dan OTP miliknya. Pembina/PJ tidak boleh menyetujui atas nama wali kecuali memiliki dasar kewenangan tertulis yang diverifikasi panitia.

Sistem menyimpan bukti minimum: order/team, aktor dan kapasitasnya, versi dan hash dokumen, jawaban ringkasan, timestamp UTC, kanal OTP dan hasil verifikasi, IP, user-agent, serta correlation ID. Nilai OTP dan token rahasia tidak disimpan dalam bentuk dapat digunakan kembali.

## 3. Aturan kritis yang wajib ditonjolkan

Ringkasan wajib baca minimal menjelaskan:

- spesifikasi robot, pemeriksaan teknis, keselamatan, dan larangan manipulasi;
- kelayakan usia/jenjang dan larangan pemalsuan identitas atau dokumen;
- batas H-14 dan konsekuensi data tidak lengkap/tidak benar;
- jadwal, keterlambatan, pemanggilan pertandingan, dan risiko benturan multi-kategori;
- perilaku peserta, pembina, dan supporter di venue;
- batas area steril dan kewajiban kokarde;
- dasar serta tingkatan sanksi, kewenangan komite, dan jalur keberatan;
- kebijakan pembayaran/refund; dan
- pemrosesan data pribadi, foto, dan data anak.

Label seperti “saya telah membaca” tidak cukup bila informasi kritis disembunyikan di dokumen panjang tanpa ringkasan.

## 4. Perubahan aturan

- Perbaikan ejaan/format tanpa mengubah hak atau kewajiban dapat diterbitkan sebagai perubahan minor dan dicatat.
- Perubahan material—termasuk spesifikasi robot, kelayakan, jadwal kritis, biaya/refund, data yang diproses, atau sanksi—membuat versi baru.
- Peserta terdampak diberi notifikasi dan wajib menyetujui ulang versi material melalui OTP sebelum tenggat yang wajar.
- Versi baru tidak berlaku surut untuk menjatuhkan sanksi atas tindakan yang terjadi sebelum versi tersebut disetujui, kecuali perubahan diperlukan segera untuk keselamatan dan diterapkan secara setara dengan alasan tertulis.
- Tim yang belum menyetujui ulang tidak boleh langsung didiskualifikasi tanpa notifikasi, kesempatan memperbaiki, dan keputusan komite.

## 5. Klasifikasi pelanggaran dan tindakan

| Tingkat | Contoh | Tindakan yang tersedia |
| :--- | :--- | :--- |
| Administratif | Dokumen belum lengkap, kesalahan non-material, melewati tenggat perbaikan | Peringatan, permintaan perbaikan, pembatasan proses sampai lengkap |
| Teknis ringan | Ketidaksesuaian yang dapat diperbaiki tanpa keuntungan kompetitif | Peringatan, inspeksi ulang, penalti teknis sesuai rulebook |
| Teknis berat | Robot tidak memenuhi spesifikasi keselamatan atau memperoleh keuntungan material | Larangan turun sementara, kehilangan ronde/poin, diskualifikasi kategori setelah pemeriksaan |
| Perilaku | Mengganggu pertandingan, masuk zona steril, intimidasi, merusak fasilitas | Teguran, pengeluaran dari area, pencabutan akses, sanksi tim bila keterkaitan dan dasarnya terbukti |
| Integritas/fraud | Pemalsuan identitas/dokumen, joki, manipulasi robot/hasil, suap, sabotase | Diskualifikasi, pembatalan hasil, pencabutan penghargaan, larangan keikutsertaan sesuai keputusan tertulis; eskalasi institusi/hukum bila diperlukan |

Diskualifikasi bukan hukuman otomatis untuk setiap pelanggaran. Tindakan harus memiliki dasar klausul yang berlaku, bukti, hubungan dengan pihak yang dikenai, dan proporsional terhadap dampak, niat, pengulangan, keselamatan, serta keuntungan yang diperoleh.

## 6. Prosedur penegakan dan komite

1. Petugas membuat laporan insiden dengan waktu, lokasi, klausul, pihak, bukti, dan saksi.
2. Untuk risiko keselamatan atau integritas pertandingan, juri/wasit dapat memberi tindakan sementara untuk menghentikan aktivitas; ini belum menjadi putusan akhir.
3. Pihak terlapor diberi tahu tuduhan dan kesempatan menjelaskan, kecuali keadaan darurat mengharuskan evakuasi terlebih dahulu.
4. Sanksi berat diputus oleh komite minimal tiga orang: Ketua/Koordinator Lomba, Juri/Wasit Utama, dan perwakilan Ketua Pelaksana. Anggota yang memiliki konflik kepentingan wajib mengundurkan diri dan diganti.
5. Putusan tertulis memuat fakta, bukti yang diterima, klausul dan versinya, pertimbangan, tindakan, waktu berlaku, suara/anggota komite, serta cara keberatan.
6. Semua perubahan status tim dan hasil pertandingan akibat putusan dicatat append-only. Koreksi tidak menghapus putusan awal.

## 7. Keberatan

- Keputusan pertandingan/hari-H: keberatan tertulis diajukan maksimal **60 menit** setelah putusan disampaikan atau sebelum babak berikutnya dimulai, mana yang lebih dahulu.
- Keputusan administratif sebelum acara: maksimal **1 x 24 jam** setelah pemberitahuan.
- Keberatan harus menyebut putusan, alasan, dan bukti baru/kekeliruan penerapan aturan; biaya protes hanya boleh diberlakukan bila diumumkan sejak awal dan tidak menghalangi akses yang wajar.
- Peninjau keberatan tidak boleh identik seluruhnya dengan komite pertama; minimal satu peninjau independen/pengganti wajib ada.
- Putusan keberatan tertulis bersifat final dalam tata kelola kompetisi, tanpa menghapus hak yang dijamin hukum.

## 8. Larangan klausul sewenang-wenang

Kalimat “keputusan panitia mutlak dan tidak dapat diganggu gugat” tidak boleh dipakai untuk menutup klarifikasi, konflik kepentingan, kesalahan pencatatan, atau hak hukum. Panitia tetap dapat menetapkan keputusan kompetisi final setelah prosedur keberatan selesai.

Kebijakan ini memperkuat posisi panitia melalui bukti dan proses yang konsisten; bukan melalui ancaman berlebihan. Penyelenggara tidak menjanjikan bahwa persetujuan elektronik menghapus seluruh hak konsumen, hak anak, atau hak subjek data.
