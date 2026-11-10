# Kebijakan Klasifikasi, Retensi, dan Pemusnahan Data MRC XI

- **Pemilik:** Panitia MRC XI dan UKM Robotik Politeknik Negeri Padang
- **Status:** Baseline kebijakan; jadwal retensi final wajib disahkan Ketua Pelaksana dan Pembina sebelum pendaftaran dibuka
- **Acuan:** UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi

## 1. Klasifikasi data

| Kelas | Data MRC | Kontrol minimum |
| :--- | :--- | :--- |
| Publik | Nama tim, instansi, kategori, hasil dan foto juara yang telah disetujui | Dapat ditampilkan pada situs resmi; jangan sertakan kontak atau identitas pemerintah |
| Internal | Jadwal meja, status operasional tim, identitas panitia | Hanya pengguna terautentikasi sesuai tugas |
| Rahasia | Nama lengkap peserta, email/WhatsApp PJ, NISN/NIM, data kehadiran | RLS, masking pada daftar, ekspor terbatas, audit akses |
| Sangat Rahasia | Data anak, foto kartu pelajar/KTM, pas foto, token portal, OTP, bukti pembayaran, scan presensi, bukti perkara | Private Storage, signed URL singkat, deny-by-default, akses berdasarkan kebutuhan, audit mutasi dan pembacaan sensitif |

Token portal, OTP, secret Midtrans, kunci Supabase, dan signed URL tidak boleh masuk log, analytics, screenshot dukungan, atau pesan kesalahan.

## 2. Tujuan dan minimisasi

Data hanya boleh dikumpulkan untuk pendaftaran, verifikasi kelayakan, pembayaran, penerbitan identitas/sertifikat, operasional hari-H, keselamatan, penyelesaian sengketa, dan pelaporan resmi. Field yang tidak diperlukan untuk tujuan tersebut tidak boleh diminta. Data produksi dilarang digunakan pada development, staging, demo, atau materi pelatihan.

## 3. Data anak dan persetujuan wali

Peserta kategori junior atau peserta lain yang belum dewasa wajib memiliki persetujuan orang tua/wali yang terpisah dari persetujuan Pembina/PJ. Wali harus menerima ringkasan tujuan, jenis data, penggunaan foto/dokumen, masa retensi, hak subjek data, dan kontak panitia. Kegagalan memperoleh persetujuan wali menghentikan pengajuan peserta tersebut; sistem tidak boleh menganggap diam atau checkbox Pembina/PJ sebagai persetujuan wali.

## 4. Jadwal retensi

Nilai durasi di bawah adalah keputusan operasional minimum dan harus dikonfirmasi dalam berita acara sebelum produksi:

| Data | Retensi operasional | Akhir retensi |
| :--- | :--- | :--- |
| Cart lokal | Sampai checkout berhasil atau pengguna menghapus data | Hapus dari browser |
| Order gagal/kedaluwarsa yang tidak menjadi sengketa | 90 hari setelah kedaluwarsa | Hapus atau anonimisasi |
| Kartu pelajar/KTM dan pas foto | Sampai 90 hari setelah seluruh sengketa dan penerbitan sertifikat selesai | Hapus dari storage dan catat berita acara |
| Kontak PJ/wali | Sampai 1 tahun setelah acara, kecuali diperlukan untuk sengketa/LPJ | Anonimisasi atau hapus |
| Bukti persetujuan, rulebook version, sanksi, keberatan, transaksi, dan LPJ | 5 tahun setelah acara atau sesuai jadwal arsip PNP yang lebih lama | Arsip terbatas lalu musnahkan sesuai keputusan tertulis |
| Log teknis non-sengketa | 1 tahun | Hapus otomatis |
| Data dalam legal hold | Sampai hold dicabut tertulis | Kembali ke jadwal normal |

Retensi tidak berarti data boleh diakses bebas selama periode tersebut. Hak akses panitia musiman harus dicabut paling lambat 14 hari setelah tugas berakhir.

## 5. Hak subjek data

Permintaan akses, koreksi, pembatasan, atau penghapusan diajukan melalui kontak privasi resmi dan diverifikasi melalui kanal terdaftar. Panitia mencatat permintaan dan menanganinya sesuai tenggat hukum. Permintaan dapat ditunda secara terbatas bila data sedang berada dalam legal hold, sengketa aktif, atau kewajiban arsip; alasan harus diberitahukan dan dicatat.

## 6. Pemusnahan

Pemusnahan mencakup row database, objek Storage, salinan ekspor, cache, dan backup setelah siklus backup berakhir. Pelaksana membuat berita acara berisi jenis data, rentang waktu, metode, jumlah objek/record, hasil verifikasi, tanggal, serta persetujuan Ketua Pelaksana dan Super Admin.
