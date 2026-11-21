# UI Wireframes & Layout Specifications

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `WFR-MRCXI-2027-001`
* **Target Design System:** Tailwind CSS, Lucide Icons, Responsive Mobile-First

---

## 1. Layar Keranjang & Checkout (`/keranjang`)

### A. ASCII Layout Wireframe

```
+-----------------------------------------------------------------------------------+
|  [LOGO MRC XI]   Minangkabau Robot Contest XI          [Bantuan WA: 0812-xxx]    |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [ Step 1: Data Pembina ] ----> [ Step 2: Pilih Kategori ] ----> [ Step 3: Bayar ]|
|                                                                                   |
|  +-----------------------------------------+  +---------------------------------+  |
|  | DATA PENANGGUNG JAWAB (PEMBINA / PJ)    |  | RINGKASAN PESANAN               |  |
|  +-----------------------------------------+  +---------------------------------+  |
|  | Email Aktif *                           |  | Tim 1: Line Follower Junior     |  |
|  | [ pembina@sekolah.sch.id              ] |  |   Harga (Batch 1):  Rp 150.000  |  |
|  | No. WhatsApp (Aktif) *                  |  | Tim 2: SoccerBot                |  |
|  | [ 081234567890                        ] |  |   Harga (Batch 1):  Rp 200.000  |  |
|  +-----------------------------------------+  | ------------------------------- |  |
|                                               | Subtotal:           Rp 350.000  |  |
|  +-----------------------------------------+  | Biaya Layanan:      Rp   2.478  |  |
|  | DAFTAR TIM LOMBA                [+ Tim] |  | (QRIS Dynamic Gross-Up 0.7%)    |  |
|  +-----------------------------------------+  | ------------------------------- |  |
|  | Tim #1                                  |  | TOTAL BAYAR:        Rp 352.478  |  |
|  | Kategori Lomba:                         |  +---------------------------------+  |
|  | [ Line Follower Junior (Sisa Kuota: 12) ] |                                     |
|  | Nama Tim: [ RoboTech 1                ] |  +---------------------------------+  |
|  | Asal Instansi: [ SMA N 1 Padang       ] |  | METODE PEMBAYARAN               |  |
|  |                                  [Hapus]|  +---------------------------------+  |
|  +-----------------------------------------+  | (o) QRIS / GoPay                |  |
|                                               | ( ) Bank Mandiri VA             |  |
|                                               | ( ) Bank BNI VA                 |  |
|                                               | ( ) Bank BRI VA                 |  |
|                                               | ( ) Bank Permata / BSI / CIMB   |  |
|                                               +---------------------------------+  |
|                                                                                   |
|                                               [  PROSES PEMBAYARAN SEKARANG  --> ]|
+-----------------------------------------------------------------------------------+
```

### B. Spesifikasi Komponen & Behavior UI
* **Dynamic Fee Calculation:** Saat pengguna mengubah pilihan *Metode Pembayaran*, nominal `Biaya Layanan` dan `TOTAL BAYAR` diperbarui secara *real-time* di *client-side* (QRIS: $\lceil \text{Subtotal} / (1 - 0,007) \rceil - \text{Subtotal}$; VA Flat: $\text{Rp } 4.500$).
* **Limit Validation:** Tombol `[+ Tim]` tidak aktif apabila kuota kategori yang dipilih bernilai $0$.

---

## 2. Layar Custom Pembayaran (`/pembayaran/[order_code]`)

### A. ASCII Layout Wireframe

```
+-----------------------------------------------------------------------------------+
|  [LOGO MRC XI]               STATUS: MENUNGGU PEMBAYARAN       [ Sisa Waktu: 58:12 ]|
+-----------------------------------------------------------------------------------+
|                                                                                   |
|      +---------------------------------------------------------------------+      |
|      |  KODE ORDER: MRC11-20270215-XYZ12                                   |      |
|      |  Total Pembayaran: Rp 151.058 (Tepat hingga 3 digit terakhir)       |      |
|      +---------------------------------------------------------------------+      |
|                                                                                   |
|      +-----------------------------------+  +------------------------------+      |
|      | PEMBAYARAN VIA QRIS DYNAMIC       |  | PETUNJUK PEMBAYARAN          |      |
|      +-----------------------------------+  +------------------------------+      |
|      |                                   |  | 1. Buka Aplikasi BCA Mobile/ |      |
|      |      +---------------------+      |  |    GoPay/OVO/Dana/ShopeePay. |      |
|      |      | [ QR CODE MIDTRANS ]|      |  | 2. Pilih menu Scan QRIS.     |      |
|      |      | [  SCAN DI SINI    ]|      |  | 3. Pastikan nama penerima:   |      |
|      |      +---------------------+      |  |    "MRC XI UKM ROBOTIK PNP". |      |
|      |                                   |  | 4. Masukkan nominal presisi. |      |
|      |  [ Download QR Code ]             |  +------------------------------+      |
|      |  [ Open in GoPay App ] (Mobile)   |                                        |
|      +-----------------------------------+                                        |
|                                                                                   |
|      [ Indikator Realtime: Listening for Payment... (Auto Refresh) ]              |
|                                                                                   |
|      [  CEK STATUS PEMBAYARAN MANUAL  ]     [  Butuh Bantuan? Hubungi Panitia  ]  |
+-----------------------------------------------------------------------------------+
```

### B. Spesifikasi Komponen & Behavior UI
* **Realtime Broadcast Listener:** Menggunakan Supabase Realtime channel. Begitu webhook Midtrans mengubah status ke `PAID`, layar secara otomatis menampilkan konfeti dan berpindah ke `/portal/[token]`.
* **Fallback Polling Button:** Tombol `[ CEK STATUS PEMBAYARAN MANUAL ]` bertindak sebagai *fallback* jika koneksi WebSocket di browser seluler/in-app browser pengguna mengalami kendala.

---

## 3. Workspace Portal Mandiri Pembina (`/portal/[token]`)

### A. ASCII Layout Wireframe

```
+-----------------------------------------------------------------------------------+
|  [LOGO MRC XI] Portal Pendaftaran Tim  | Order: #MRC11-20270215-XYZ12             |
+-----------------------------------------------------------------------------------+
|  [!] STATUS ORDER: LUNAS (PAID) | Batas Freeze Berkas: H-14 (20 Feb 2027 23:59)   |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [ Tab: Data Tim & Berkas ]   [ Tab: Cetak ID Card & QR ]   [ Tab: Log Consent ] |
|                                                                                   |
|  TIM 1: ROBO TECH 1 (Kategori: Line Follower Junior)        STATUS: DRAFT BERKAS  |
|  +-----------------------------------------------------------------------------+  |
|  | ANGGOTA TIM (Maksimal 3 Orang)                                  [+ Anggota] |  |
|  +-----------------------------------------------------------------------------+  |
|  | 1. Ahmad Pembina (Role: PEMBINA)                                            |  |
|  |    No. WA: 081234567890 | Pas Foto: [✓ Uploaded] [Lihat]                  |  |
|  | --------------------------------------------------------------------------- |  |
|  | 2. Budi Santoso (Role: KETUA TIM)                                           |  |
|  |    Tgl Lahir: 12-05-2010 (16 Thn - Valid) | Instansi: SMA N 1 Padang        |  |
|  |    Pas Foto: [ Pilih Berkas... ] (Max 500KB, Auto Compress)                 |  |
|  |    Kartu Pelajar: [ Pilih Berkas... ] (Khusus LF Junior Usia < 19 Thn)       |  |
|  +-----------------------------------------------------------------------------+  |
|                                                                                   |
|  PERSETUJUAN & KEABSAHAN DATA (REQUIRED)                                          |
|  +-----------------------------------------------------------------------------+  |
|  | [X] Saya menyetujui seluruh ketentuan dalam Rulebook MRC XI v1.0.           |  |
|  | [X] Saya mengonfirmasi mendapat izin dari Orang Tua/Wali anggota di bawah    |  |
|  |     umur dan bertanggung jawab atas kebenaran data identitas ini.           |  |
|  +-----------------------------------------------------------------------------+  |
|                                                                                   |
|  [  SIMPAN & SUBMIT BERKAS TIM  ] (Mengunci form untuk verifikasi panitia)        |
+-----------------------------------------------------------------------------------+
```

### B. Spesifikasi Komponen & Behavior UI
* **Client-Side Image Compressor:** Sebelum mengunggah berkas foto ke Supabase Storage, browser menjalankan `browser-image-compression` untuk memastikan ukuran berkas $< 500\text{ KB}$.
* **Active Consent Enforcer:** Tombol `[ SIMPAN & SUBMIT BERKAS TIM ]` tetap berstatus *disabled* hingga kedua *Active Checkbox* dicentang oleh pengguna.

---

## 4. Layar Scanner Presensi Meja Registrasi (`/admin/checkin`)

### A. ASCII Layout Wireframe

```
+-----------------------------------------------------------------------------------+
|  [PANEL ADMIN MRC XI] Meja Presensi Hari-H                  [ Petugas: Ani (LO) ] |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  +-----------------------------------+  +--------------------------------------+  |
|  | CAMERA SCANNER QR                 |  | DETAIL TIM & PRESENSI                |  |
|  +-----------------------------------+  +--------------------------------------+  |
|  |                                   |  | Nama Tim:   ROBO TECH 1              |  |
|  |      [ LIVE CAMERA FEED ]         |  | Kategori:   Line Follower Junior     |  |
|  |      [ Direct QR Auto-Detect ]    |  | Sekolah:    SMA N 1 Padang           |  |
|  |                                   |  | Status Tim: VERIFIED (Lengkap)       |  |
|  |                                   |  | ------------------------------------ |  |
|  |  Cari Manual ID / Kode Tim:       |  | DAFTAR ANGGOTA & KOKARDE:            |  |
|  |  [ LFJ-001             ] [Cari]   |  | [✓] Ahmad Pembina   (Tiba: 08:15)    |  |
|  +-----------------------------------+  | [✓] Budi Santoso    (Tiba: 08:15)    |  |
|                                         | [ ] Sitia Rahma     (Belum Presensi) |  |
|                                         | ------------------------------------ |  |
|                                         | STATUS KOKARDE: BELUM DISERAHKAN     |  |
|                                         | Received By: [ Ahmad Pembina       ] |  |
|                                         | [  TANDAI KOKARDE SUDAH DISERAHKAN  ]|  |
|                                         +--------------------------------------+  |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | REKAP PRESENSI HARI 1 (LF JUNIOR & SUMOBOT)                                 |  |
|  | Hadir: 38/40 Tim | Total Kokarde Diserahkan: 110/120                        |  |
|  | [  GENERATE & CETAK LEMBAR PRESENSI PHYSICAL LPJ (PDF CLIENT-SIDE)  ]         |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

### B. Spesifikasi Komponen & Behavior UI
* **Fast Scanner Response:** Kamera memindai payload `MRC11-TEAM-[ID]` dan menampilkan profil tim dalam waktu $< 200\text{ ms}$.
* **Client-side LPJ Generator:** Tombol `[ GENERATE & CETAK LEMBAR PRESENSI PHYSICAL LPJ ]` mengeksekusi pembuatan berkas PDF secara utuh di browser admin tanpa membebankan CPU Workers backend.