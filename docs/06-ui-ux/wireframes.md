# Low-Fidelity Wireframes & Screen Specifications
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `WIRE-MRCXI-2027-001`
- **Konsep:** Clean Institutional Event-Commerce (Light-Mode Only)
- **Token Visual:** Navy Soft (`#3b5b84`), Orange PNP (`#f0975a`), Accessible Orange (`#c25e1a`), Light Surfaces (`#ffffff`, `#f8fafc`).

---

## 1. Layar Beranda Publik (`/`)

```
+---------------------------------------------------------------------------------------+
| [LOGO PNP] [LOGO UKM ROBOTIK] [LOGO MRC XI]          Beranda  Kategori  Hall of Fame  FAQ  [Cek Status] [Daftar Tim] |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   KOMPETISI ROBOTIKA TINGKAT NASIONAL                                                 |
|   MINANGKABAU ROBOT CONTEST XI (MRC XI)                                               |
|   "Mesin. Logika. Juara. — Inovasi Teknologi Berlandaskan Falsafah Luhur Minangkabau" |
|                                                                                       |
|   [ Tanggal: 24-25 Oktober 2027 ]   [ Lokasi: Gedung PKM Politeknik Negeri Padang ]   |
|                                                                                       |
|   [ DAFTAR SEKARANG (Scroll ke Katalog) ]       [ UNDUH BUKU PANDUAN RESMI (PDF) ]    |
|                                                                                       |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   --- ARSIP & DOKUMENTASI HISTORIS (HALL OF FAME MRC X) ---                           |
|   +-----------------------+ +-----------------------+ +-----------------------+       |
|   | [FOTO JUARA LF JUNIOR] | | [FOTO JUARA SOCCER]   | | [FOTO JUARA SUMOBOT]  |       |
|   | Juara 1: SMAN 1 Padang| | Juara 1: Politeknik X | | Juara 1: Robotik Team |       |
|   | Tim: Garuda Cyber     | | Tim: Striker 01       | | Tim: Badak Minang     |       |
|   +-----------------------+ +-----------------------+ +-----------------------+       |
|   [ Lihat Seluruh Rekapitulasi Pemenang MRC X -> ]                                    |
|                                                                                       |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   --- CABANG LOMBA RESMI MRC XI ---                                                   |
|   +--------------------------+ +--------------------------+ +-----------------------+ |
|   | LF DIGITAL JUNIOR (<=19) | | LF DIGITAL UMUM          | | SOCCER & SUMOBOT      | |
|   | Kuota: [====     ] 12/32 | | Kuota: [=======  ] 24/32 | | Kuota: Tersedia       | |
|   | Biaya: Rp 150.000 / Tim  | | Biaya: Rp 175.000 / Tim  | | Biaya: Rp 200.000     | |
|   | [Detail & Rulebook]      | | [Detail & Rulebook]      | | [Detail & Rulebook]   | |
|   | [+ Tambah ke Keranjang]  | | [+ Tambah ke Keranjang]  | | [+ Tambah]            | |
|   +--------------------------+ +--------------------------+ +-----------------------+ |
|                                                                                       |
+---------------------------------------------------------------------------------------+
| [FOOTER: Sekretariat UKM Robotik PNP | Gedung PKM Kampus Limau Manis Padang | Kebijakan Privasi] |
+---------------------------------------------------------------------------------------+
                                                               [ (3) Keranjang: Rp 475.000 ]
```

---

## 2. Layar Keranjang & Checkout Kolektif (`/keranjang`)

```
+---------------------------------------------------------------------------------------+
| [NAVBAR: Logo MRC XI]                                           Bantuan: wa.me/panitia|
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   KERANJANG PENDAFTARAN KOLEKTIF                                                      |
|                                                                                       |
|   Kiri (7 Kolom Desktop):                             Kanan (5 Kolom - Sticky):      |
|   +---------------------------------------------+     +-----------------------------+ |
|   | Tim Terdaftar:                              |     | RINGKASAN TAGIHAN           | |
|   | 1. Tim Garuda (LF Digital Junior)           |     |                             | |
|   |    Ketua: Fajar | Anggota: Rian, Dimas      |     | 1. LF Junior    Rp 150.000  | |
|   |    Biaya: Rp 150.000           [Hapus/Edit] |     | 2. LF Umum      Rp 175.000  | |
|   |                                             |     | 3. Robot Sumo   Rp 150.000  | |
|   | 2. Tim Singa Minang (LF Digital Umum)       |     | --------------------------- | |
|   |    Ketua: Kevin | Anggota: Aldo             |     | Total Tagihan:  Rp 475.000  | |
|   |    Biaya: Rp 175.000           [Hapus/Edit] |     |                             | |
|   |                                             |     | [!] Kuota akan direservasi  | |
|   | [+ Tambah Tim Lain ke Keranjang]            |     |     selama 1 jam setelah    | |
|   +---------------------------------------------+     |     klik tombol bayar.      | |
|                                                       |                             | |
|   DATA PENANGGUNG JAWAB (GURU / PEMBINA / KOORD):     |     [X] Cloudflare Turnstile| |
|   Nama Lengkap Pembina : [ Drs. M. Yusuf, M.Pd.  ]     |                             | |
|   Asal Sekolah / Kampus: [ SMA Negeri 2 Padang   ]     |     [ CHECKOUT & BAYAR ]    | |
|   Nomor WhatsApp Aktif : [ 081234567890          ]     +-----------------------------+ |
|   Alamat Email Resmi   : [ yusuf@sman2padang.sch.id]                                  |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

---

## 3. Layar Portal Mandiri Pembina (`/portal/[token]`)

```
+---------------------------------------------------------------------------------------+
| [PORTAL PENDAFTAR] Order ID: MRC-2027-0104                     Status Tagihan: [LUNAS]|
| Pembina: Drs. M. Yusuf, M.Pd. | SMAN 2 Padang                                         |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   [!] PENTING: Batas Pengisian & Unggah Berkas: H-14 (10 Oktober 2027 pukul 23:59 WIB)|
|   Setelah tanggal tersebut, seluruh data dikunci permanen untuk pencetakan dokumen.   |
|                                                                                       |
|   TIM 1: TIM GARUDA (Line Follower Digital Junior) - Status: [ DRAFT BERKAS ]         |
|   +---------------------------------------------------------------------------------+ |
|   | Personel Tim:                                                                   | |
|   | * Pembina: Drs. M. Yusuf, M.Pd. (Identitas Terverifikasi Kanonik)               | |
|   |                                                                                 | |
|   | * Ketua Tim: Fajar Pratama                                                      | |
|   |   NISN: [ 0071234567 ]                                                          | |
|   |   Pas Foto 3x4: [ fajar.webp - Terunggah ] [Lihat]                              | |
|   |   Kartu Pelajar: [ ktm-fajar.webp - Terunggah ] [Lihat]                          | |
|   |                                                                                 | |
|   | * Anggota 1: Rian Hidayat                                                       | |
|   |   NISN: [ 0079876543 ]                                                          | |
|   |   Pas Foto 3x4: [ Area Drag & Drop / Pilih Foto (< 300 KB) ]                    | |
|   |   Kartu Pelajar: [ Area Drag & Drop Kartu Pelajar ]                             | |
|   |                                                                                 | |
|   | [ PRATINJAU TAMPILAN SERTIFIKAT & KOKARDE ] -> (Modal Cek Ejaan Nama Resmi)     | |
|   |                                                                                 | |
|   | [X] Saya menyatakan data personel telah sesuai kartu identitas resmi dan paham  | |
|   |     data TIDAK DAPAT DIUBAH setelah diverifikasi dan melewati batas H-14.       | |
|   |                                                                                 | |
|   | [ AJUKAN VERIFIKASI BERKAS TIM INI ]                                            | |
|   +---------------------------------------------------------------------------------+ |
+---------------------------------------------------------------------------------------+
```

---

## 4. Layar Meja Registrasi Ulang Hari-H (`/admin/checkin`)

```
+---------------------------------------------------------------------------------------+
| [ADMIN MEJA CHECK-IN] Petugas: Rahmat (Meja 02)                [Kembali ke Dashboard] |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   CARI TIM / SCANNER QR CODE:                                                         |
|   [ Cari Nama Tim / Asal Sekolah / Kode Registrasi...              ] [ BUKA KAMERA ]  |
|                                                                                       |
|   HASIL SCAN: TIM GARUDA (Kode: MRCXI-LFJ-012) - SMAN 2 Padang      Status: [ LUNAS ] |
|   Kategori: Line Follower Digital Junior                                              |
|                                                                                       |
|   DAFTAR SERAH TERIMA KOKARDE & PRESENSI FISIK:                                       |
|   +---------------------------------------------------------------------------------+ |
|   | [X] PEMBINA : Drs. M. Yusuf, M.Pd.                                              | |
|   |     Status: [ SUDAH DISERAHKAN ] (Pada Tim Singa Minang pukul 07:45 WIB)        | |
|   |                                                                                 | |
|   | [X] KETUA   : Fajar Pratama                                                     | |
|   |     Presensi: [x] Hadir Fisik (08:12 WIB)                                       | |
|   |     Kokarde : [x] Sudah Diserahkan Langsung                                     | |
|   |                                                                                 | |
|   | [ ] ANGGOTA 1: Rian Hidayat                                                     | |
|   |     Presensi: [ ] Belum Hadir                                                   | |
|   |     Kokarde : [x] Diserahkan via Perwakilan -> Penerima: [ Ketua Tim (Fajar)  ] | |
|   |                                                                                 | |
|   | [ ] ANGGOTA 2: Dimas Saputra                                                    | |
|   |     Presensi: [x] Hadir Fisik (08:12 WIB)                                       | |
|   |     Kokarde : [x] Sudah Diserahkan Langsung                                     | |
|   +---------------------------------------------------------------------------------+ |
|                                                                                       |
|   LEMBAR PRESENSI FISIK LPJ:                                                          |
|   [!] Pastikan Fajar dan Dimas telah menandatangani Lembar Daftar Hadir Meja 02.      |
|                                                                                       |
|   [ SIMPAN PRESENSI TIM ]                 [ BERIKUTNYA (Fokus ke Pencarian) ]         |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

---

## 5. Layar Kasir Penjualan Tiket Tribun OTS (`/admin/ots-tribun`)

```
+---------------------------------------------------------------------------------------+
| [KASIR OTS TRIBUN] Petugas: Amanda                              Tanggal: 24 Okt 2027  |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   INPUT PENJUALAN TIKET PENONTON TRIBUN ATAS + MERCHANDISE RESMI                      |
|                                                                                       |
|   Nama Lengkap Pembeli : [ Ilham Saputra                 ]                            |
|   Nomor WhatsApp / HP  : [ 081398765432                  ]                            |
|                                                                                       |
|   Pilih Paket Merchandise:                                                            |
|   (o) Paket Standar (Tiket Tribun + Stiker + Gantungan Kunci MRC XI) : Rp 25.000      |
|   ( ) Paket Spesial (Tiket Tribun + Kaos Resmi MRC XI)               : Rp 75.000      |
|                                                                                       |
|   Jumlah Tiket: [ - ]  2  [ + ]                                                       |
|                                                                                       |
|   Total Tagihan: Rp 50.000 (Dua Paket Standar)                                        |
|   Metode Pembayaran: [ Tunai / Cash       v ]                                         |
|                                                                                       |
|   [ CETAK TIKET QR & SERAHKAN MERCHANDISE ]                                           |
|                                                                                       |
|   ---------------------------------------------------------------------------------   |
|   PREVIEW TIKET DICETAK:                                                              |
|   +---------------------------------------+                                           |
|   | TIKET TRIBUN PENONTON - MRC XI        |                                           |
|   | Kode: TCK-2027-0482                   |                                           |
|   | Nama: Ilham Saputra (2 Orang)         |                                           |
|   | [ QR CODE AKSES PINTU TRIBUN ATAS ]   |                                           |
|   | * Tunjukkan di Pintu Masuk Tribun *   |                                           |
|   +---------------------------------------+                                           |
+---------------------------------------------------------------------------------------+
```
