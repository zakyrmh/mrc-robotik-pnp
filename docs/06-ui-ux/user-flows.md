# User Flow Specifications
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `FLOW-MRCXI-2027-001`
- **Karakteristik:** Multi-Tim Guest Checkout, Canonical Person Deduplication, Data Freeze H-14, dan Check-in Hybrid Meja Registrasi

---

## 1. Flow 1: Pendaftaran Tim & Checkout Kolektif (Front-Office)

```
[ Pendaftar Buka mrc.robotik-pnp.com ]
                 │
                 ▼
     [ Pilih Kategori Lomba ] ── (LF Junior / LF Umum / Soccer / Sumo)
                 │
                 ▼
     [ Input Data Tim Awal ] ── (Nama Tim, Ketua, Anggota 1-2)
                 │
                 ▼
       [ Tambah ke Keranjang ] ── (State tersimpan di localStorage)
                 │
        ┌────────┴──────────────────────────┐
        ▼ (Ingin daftar tim lain)           ▼ (Selesai memilih tim)
[ Ulangi Pilih Kategori Lain ]     [ Buka Halaman /keranjang ]
                                            │
                                            ▼
                            [ Form Penanggung Jawab (PJ) ]
                            (Nama Pembina, Asal Sekolah/Kampus, WA, Email)
                                             │
                                             ▼
                           [ Ringkasan Aturan Wajib Baca ]
                           ├── Buka versi rulebook tiap kategori
                           ├── Jawab pertanyaan pemahaman kritis
                           ├── Centang terpisah: aturan, privasi, kewenangan PJ
                           └── Verifikasi OTP PJ
                                             │
                                             ▼
                           [ Ada Peserta Junior/Belum Dewasa? ]
                           ├── YA: kirim tautan + OTP persetujuan wali
                           └── TIDAK: lanjut
                                             │
                                             ▼
                            [ Validasi Cloudflare Turnstile ]
                                            │
                                            ▼
                               [ Klik "Checkout & Bayar" ]
                                            │
                                            ▼
                     [ Server Action: registerTeamsAction ]
                     ├── Kunci kuota masing-masing kategori (FOR UPDATE)
                     ├── Hitung total biaya & buat record orders 'PENDING'
                     ├── Set expires_at = now() + 1 jam
                     └── Minta Snap Token dari Midtrans (expiry 60 menit)
                                            │
                                            ▼
                             [ Tampil Antarmuka Midtrans ]
                             (Pilihan: QRIS / Virtual Account)
                                            │
                    ┌───────────────────────┴────────────────────────┐
                    ▼ (Sukses Bayar)                                 ▼ (Lewat 1 Jam)
      [ Webhook Midtrans -> 'PAID' ]                  [ pg_cron -> 'EXPIRED' ]
      ├── Kirim email & WA portal token               └── Kuota dilepas ke publik
      └── Redirect ke /keranjang/sukses
          (Tampil tombol darurat "Salin Link Portal")
```

---

## 2. Flow 2: Pengelolaan Berkas Mandiri & Kunci Data H-14 (Portal Pembina)

```
[ Pembina Buka /portal/[token] ]
                 │
                 ▼
    [ Tampil Daftar Kartu Tim ] (Status: DRAFT_BERKAS)
                 │
                 ▼
    [ Isi Data Personil Tim ]
    ├── Deteksi Personel Kanonik:
    │   Jika NIK/NISN/NIM pembina/siswa sudah pernah diinput di tim lain:
    │   Sistem menawarkan penautan otomatis -> "Gunakan Data Personel yang Ada"
    ├── Kolom Pembina: Nama Resmi + Gelar Akademik (terpisah)
    └── Kolom Siswa: Nama Bersih (tanpa gelar)
                 │
                 ▼
    [ Unggah Pas Foto & Kartu Identitas ]
    ├── Kompresi otomatis di browser (< 300 KB) via canvas
    ├── Minta Signed Upload URL (TTL 2 menit) via Server Action
    └── Browser kirim file langsung ke bucket private mrc-documents
                 │
                 ▼
    [ Cek Klausul Benturan Jadwal ] (Khusus Peserta Multi-Kategori)
    └── Wajib centang persetujuan konsekuensi jadwal bentrok
                 │
                 ▼
    [ Modal Pratinjau Sertifikat & Kokarde ]
    └── Pembina memverifikasi ejaan nama di mockup tampilan cetak
                 │
                 ▼
    [ Batas Waktu Sebelum H-14? ]
          ├── YA  ──> [ Klik "Ajukan Verifikasi Berkas" ] -> Status: SUBMITTED
          └── TIDAK ──> [ Akses Terkunci Otomatis (Data Freeze H-14) ]
                        (Hanya bisa Emergency Change Request via Super Admin)
```

---

## 3. Flow 3: Meja Registrasi Ulang Hari-H (Hybrid Check-in & LPJ)

```
[ Tim Tiba di Meja Registrasi Manapun (Fleksibel, Bebas Kategori) ]
                               │
                               ▼
        [ Petugas Buka /admin/checkin & Pindai QR Tiket ]
        (Atau cari instan via Nama Tim / Sekolah / Kode Reg)
                               │
                               ▼
        [ Tampil Detail Tim & Foto Wajah Personel di Layar ]
                               │
           ┌───────────────────┴───────────────────┐
           ▼ (Semua Personel Hadir)                ▼ (Sebagian Belum Tiba)
[ Klik "Hadir & Serahkan Kokarde" ]    [ Ketua Mengambilkan Kokarde Anggota ]
(1 klik untuk seluruh anggota fisik)    ├── Anggota Hadir: "Hadir & Serahkan Kokarde"
           │                            └── Anggota Belum Hadir: "Serahkan Kokarde"
           │                                (Catat nama penerima: Ketua Tim)
           │                                Status: Belum Hadir, Kokarde Diserahkan
           │                                       │
           └───────────────────┬───────────────────┘
                               │
                               ▼
           [ Tanda Tangan Basah di Lembar Fisik ]
           (Peserta & Pembina menandatangani Lembar Daftar Hadir Master)
                               │
                               ▼
           [ Sistem Tandai CHECKED_IN & Cetak Log Audit ]
                               │
                               ▼
[ Pasca Penutupan Registrasi: Lembar Fisik Discan & Diunggah ke Sistem (LPJ) ]
```

## 4. Flow 4: Pelanggaran, Putusan, dan Keberatan

```text
[ Petugas/Juri Membuat Laporan + Klausul Versi + Bukti ]
                              │
                              ▼
          [ Perlu Tindakan Keselamatan Sementara? ]
          ├── YA: hentikan aktivitas sementara dan catat alasan
          └── TIDAK: lanjut pemeriksaan
                              │
                              ▼
             [ Pihak Terlapor Diberi Kesempatan Menjelaskan ]
                              │
                              ▼
     [ Komite >= 3 Orang; Konflik Kepentingan Diganti ]
                              │
                              ▼
                [ Putusan Tertulis + Jalur Keberatan ]
                              │
             ┌────────────────┴────────────────┐
             ▼                                 ▼
 [ Tidak Keberatan: berlaku ]      [ Keberatan 60 menit/1x24 jam ]
                                              │
                                              ▼
                              [ Review dengan >= 1 peninjau baru ]
                                              │
                                              ▼
                                      [ Putusan Final Tertulis ]
```

---

## 5. Flow 5: Kasir Penjualan Tiket Tribun OTS di Venue (Audience Desk)

```
[ Pengunjung Umum Tiba di Gedung PKM PNP Ingin Menonton ]
                          │
                          ▼
        [ Diarahkan ke Meja Kasir Tiket Tribun ]
                          │
                          ▼
        [ Petugas Kasir Buka /admin/ots-tribun ]
        ├── Input: Nama Pembeli & No. WhatsApp / Email
        ├── Pilih Jumlah Paket (Tiket Tribun + Merchandise)
        └── Terima Pembayaran (Tunai / QRIS Statis)
                          │
                          ▼
        [ Klik "Cetak Tiket & Bukti Transaksi" ]
        ├── Sistem generate tiket QR Pengunjung unik
        └── Petugas menyerahkan:
            1. Gelang/Struk QR Tiket Tribun
            2. Merchandise Resmi MRC XI (Kaos / Stiker / Gantungan Kunci)
                          │
                          ▼
        [ Pengunjung Naik ke Pintu Masuk Tribun Atas ]
                          │
                          ▼
        [ Petugas Pintu Pindai QR Tiket Tribun ]
        ├── Valid -> Pintu dibuka, catat waktu masuk
        └── Scan Ulang -> Ditolak (Anti-Passback: "Tiket Sudah Digunakan")
```
