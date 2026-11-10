# Master Test Plan (MTP) & System Test Plan (STP)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `MTP-MRCXI-2027-001`
- **Sistem Target:** Portal Kompetisi & Event-Commerce MRC XI (`mrc.robotik-pnp.com`)
- **Referensi Persyaratan:** `BRD-MRCXI-2027-001`, `SRS-MRCXI-2027-001`, `SAD-MRCXI-2027-001`
- **Tingkat Pengujian:** Unit Testing, Integration Testing, End-to-End (E2E), Performance/Load, Security, UAT (Simulasi Hari-H)

---

## 1. Strategi & Cakupan Pengujian

```
                     [ UAT / Simulasi Hari-H ] -> Role-play 3-5 meja check-in & offline fallback
                  [ E2E Critical Flows ]       -> Playwright: Checkout multi-tim -> bayar -> portal -> checkin
               [ Integration & Database ]      -> Vitest: RPC kuota 1 jam, deduplikasi person, trigger H-14
            [ Unit Tests & Schema ]            -> Zod validator, format gelar pembina, math kuota, token UUID
```

Pengujian difokuskan pada 6 area berisiko tinggi (*high-risk operational zones*):
1. **Deduplikasi Personel (*Canonical Person*):** Memastikan 1 orang fisik tidak pernah mendapatkan kredensial ganda atau konsumsi ganda.
2. **Hard Data Freeze (H-14):** Memastikan sistem menolak mutasi mandiri tepat setelah tenggat H-14.
3. **Konkurensi Kuota & Keranjang Multi-Tim:** Menjamin tidak ada *overbooking* saat perebutan kuota (*war ticket*).
4. **Alur Presensi Hybrid:** Memverifikasi status hadir vs status serah kokarde (termasuk kasus diwakilkan ketua).
5. **Akses Tribun Penonton:** Memvalidasi tiket paket tribun + merchandise dan mekanisme pencegahan tiket ganda (*anti-passback*).
6. **Persetujuan & Penegakan Aturan:** Membuktikan versi aturan, OTP PJ/wali, persetujuan ulang, komite sanksi, dan keberatan.

---

## 2. Matriks Kasus Uji Kritis (Critical Test Scenarios)

### Kelompok 1: Deduplikasi & Hak Personel (Canonical Person)
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-PER-001** | Pembina membawa 3 tim dengan variasi gelar | Daftarkan Tim A ("Budi Santoso"), Tim B ("Budi Santoso, S.Pd."), Tim C ("Dr. Budi Santoso, M.T.") dengan NIK/identitas sama. | Sistem menautkan ketiga tim ke 1 `person_id`. Diterbitkan tepat 1 kokarde fisik dan 1 Sertifikat Pembimbing. |
| **TC-PER-002** | Peserta mendaftar di 2 kategori berbeda | Daftarkan siswa yang sama pada kategori Line Follower dan Robot Sumo. | Muncul modal peringatan klausul benturan jadwal yang wajib dicentang. Sistem menerbitkan 2 sertifikat tim, namun hanya 1 kartu kokarde dan 1 jatah konsumsi per sesi makan. |
| **TC-PER-003** | Validasi sanitasi nama siswa vs gelar pembina | Input nama siswa dengan simbol gelar `Ahmad, S.Pd.` dan nama pembina `Drs. M. Nasir, M.Kom.` | Skema Zod siswa menolak tanda gelar/koma; skema pembina meloloskan tanda titik dan koma akademis. |

### Kelompok 2: Penegakan Batas Beku Data (H-14 Freeze)
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-FRZ-001** | Mutasi mandiri sebelum H-14 | Pendaftar mengubah foto anggota di `/portal/[token]` pada H-16. | Berkas berhasil diperbarui via Signed Upload URL; status tim kembali ke `DRAFT_BERKAS`. |
| **TC-FRZ-002** | Percobaan mutasi mandiri tepat pada H-14 23:59 WIB | Pendaftar memanggil Server Action edit tim setelah timestamp `data_frozen_at`. | Server Action menolak permintaan dengan pesan error: `"Pendaftaran telah dibekukan (Data Freeze H-14)"`. UI portal terkunci (*read-only*). |
| **TC-FRZ-003** | Ralat darurat via Super Admin pasca H-14 | Super Admin melakukan koreksi typo nama peserta via `/admin/pengaturan` pasca H-14. | Sistem mewajibkan input alasan ralat, memperbarui basis data, dan mencatat mutasi lengkap ke `audit_logs`. |

### Kelompok 3: Konkurensi Kuota & Transaksi Midtrans
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-QTA-001** | Reservasi kuota 1 jam | Pendaftar klik checkout tim Sumo pada kuota tersisa 1 slot. | Slot terkunci (`current_reserved_quota` bertambah 1); pendaftar lain melihat status *Penuh* atau *Direservasi*. |
| **TC-QTA-002** | Pelepasan kuota otomatis jika kedaluwarsa | Pesanan tidak dibayar hingga menit ke-61. | Prosedur pembersihan `pg_cron` atomik mengubah status ke `EXPIRED` dan mengembalikan kuota tersisa. |
| **TC-QTA-003** | Webhook idempotency | Midtrans mengirimkan notifikasi sukses bayar 2 kali untuk order yang sama. | Pembayaran ditandai `PAID` pada hit pertama; notifikasi kedua diabaikan tanpa menduplikasi kuota terpotong. |

### Kelompok 4: Meja Registrasi Hari-H & Rekonsiliasi
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-CHK-001** | Pencarian instan respon cepat | Eksekusi pencarian nama tim di meja registrasi dengan 500 tim di database. | Hasil pencarian tampil dalam waktu $\le 500\text{ ms}$ (p95). |
| **TC-CHK-002** | Serah-terima kokarde diwakilkan ketua | Anggota 2 belum tiba; ketua mengambil kokarde tim. | Anggota 2 tercatat `badge_delivered = true` (penerima: Ketua), namun `is_present = false`. |
| **TC-CHK-003** | Uji kehadiran susulan | Anggota 2 yang kokardenya telah diambil ketua tiba di venue. | Petugas menekan *Catat Hadir Saja*; sistem mengunci status kokarde (tidak dobel) dan memperbarui kehadiran. |
| **TC-CHK-004** | Rekonsiliasi pindaian tanda tangan fisik | Unggah berkas pindaian daftar hadir meja 1 pasca registrasi ditutup. | Berkas PDF/gambar tersimpan di `checkin_physical_sheets` terhubung dengan meja registrasi (lembar global tanpa sekat kategori). |

### Kelompok 5: Tiket Penonton Tribun & Akses Kontrol
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-TCK-001** | Pemindaian tiket tribun valid | Pengunjung menunjukkan QR tiket paket tribun di pintu masuk atas. | Pindai sukses: sistem mencatat waktu masuk dan menandai hak merchandise diserahkan. |
| **TC-TCK-002** | Deteksi tiket dipakai ulang (*anti-passback*) | Tiket yang sama dipindai kedua kalinya oleh orang berbeda di pintu tribun. | Sistem memunculkan alert merah: `"Tiket telah digunakan pada 08:24 WIB"` dan menolak akses masuk. |

### Kelompok 6: Persetujuan Aturan & Due Process
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-CNS-001** | PJ belum membaca ringkasan/OTP | Lewati ringkasan atau masukkan OTP salah/kedaluwarsa. | Checkout/submission ditolak; tidak ada consent sukses; retry dibatasi dan OTP tidak dapat dipakai ulang. |
| **TC-CNS-002** | Peserta junior tanpa wali | Daftarkan peserta junior dan selesaikan persetujuan PJ saja. | Tim tidak dapat `SUBMITTED` sampai wali terpisah menyetujui melalui OTP. |
| **TC-CNS-003** | Bukti versi aturan | Setujui v1.0 lalu publikasikan perubahan material v1.1. | Bukti v1.0 tetap immutable; pihak terdampak menerima notifikasi dan wajib menyetujui v1.1 sebelum lanjut. |
| **TC-CNS-004** | Perubahan minor | Perbaiki ejaan tanpa perubahan hak/kewajiban. | Perubahan tercatat tetapi tidak meminta persetujuan ulang. |
| **TC-ENF-001** | Diskualifikasi tanpa quorum | Coba terbitkan sanksi berat oleh satu admin. | Sistem menolak sampai komite minimal tiga orang lengkap dan konflik kepentingan ditangani. |
| **TC-ENF-002** | Keberatan tepat waktu | Ajukan keberatan hari-H dalam 60 menit. | Keberatan diterima dan minimal satu peninjau baru diwajibkan; putusan pertama tidak dihapus. |
| **TC-ENF-003** | Aturan baru berlaku surut | Coba menghukum tindakan lama memakai rulebook material yang baru. | Sistem/komite menolak dasar versi yang belum berlaku/disetujui saat kejadian. |

---

## 3. Lingkungan Pengujian (Test Environments)

| Parameter | Lingkungan Lokal (Dev) | Lingkungan Staging | Lingkungan Produksi |
| :--- | :--- | :--- | :--- |
| **Hosting Web** | Localhost:3000 | Vercel Preview Branch | `mrc.robotik-pnp.com` |
| **Supabase DB** | Supabase CLI (Docker) | Supabase Project Staging | Supabase Project Production |
| **Storage Bucket** | MinIO / Local Storage | Supabase Storage Private | Supabase Storage Private |
| **Midtrans Mode** | Sandbox Simulator | Sandbox Simulator | Production Live |
| **Email Gateway** | Mailpit / Local Mock | Resend Test API Key | Resend Production API Key |

---

## 4. Kriteria Kelulusan Rilis (Release Gate Criteria)

Aplikasi hanya dapat dideploy ke lingkungan produksi jika memenuhi:
1. **Zero High/Critical Vulnerabilities:** Audit keamanan form dan API bersih dari celah IDOR dan SQL Injection.
2. **Test Suite Coverage:** Unit test skema Zod dan Server Actions $\ge 90\%$ passing.
3. **Simulasi Meja Registrasi (UAT):** Petugas meja registrasi berhasil mensimulasikan minimal 50 transaksi check-in hybrid dalam gladi bersih tanpa inkonsistensi data.
4. **Sinkronisasi Dokumen Fisik:** Seluruh lembar cetak presensi pasca H-14 memiliki nomor register yang cocok $100\%$ dengan data digital di sistem.
5. **Consent & Enforcement Gate:** Seluruh skenario OTP PJ/wali, versioning, anti-replay, persetujuan ulang, quorum komite, dan keberatan lulus tanpa token/PII sensitif masuk log.
