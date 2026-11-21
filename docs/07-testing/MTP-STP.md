# Master Test Plan (MTP) & System Test Plan (STP)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `MTP-MRCXI-2027-001`
* **Status Dokumen:** Terverifikasi & Selaras dengan Regulasi & SAD
* **Sistem Target:** Portal Kompetisi & Event-Commerce MRC XI (`mrc.robotik-pnp.com`)
* **Referensi Persyaratan:** `LEG-UU12024-MRCXI-001`, `POL-ENF-MRCXI-2027-001`, `SEC-MRCXI-2027-001`, `OPS-AUD-MRCXI-2027-001`
* **Tingkat Pengujian:** Unit Testing, Integration Testing, End-to-End (E2E), Performance/Load, Security Compliance, UAT (Simulasi Hari-H)

---

## 1. Strategi & Cakupan Pengujian

```
                     [ UAT / Simulasi Hari-H ] -> Role-play 3-5 meja check-in & offline fallback
                  [ E2E Critical Flows ]       -> Playwright: Checkout multi-tim -> Midtrans -> portal -> checkin
               [ Integration & Database ]      -> Vitest: RPC kuota 1 jam, deduplikasi person, trigger H-14
            [ Unit Tests & Schema ]            -> Zod validator, format gelar pembina, Signed URL, token UUID
```

Pengujian sistem difokuskan pada 6 area berisiko tinggi (*high-risk operational zones*):
1. **Deduplikasi Personel (*Canonical Person*):** Memastikan 1 orang fisik tidak pernah mendapatkan registrasi ganda atau jatah konsumsi ganda tanpa menggunakan NIK/NISN.
2. **Hard Data Freeze (H-14):** Memastikan sistem menolak mutasi mandiri tepat setelah tenggat H-14 (20 Februari 2027 23.59 WIB).
3. **Konkurensi Kuota & Transaksi Payment Gateway:** Menjamin reservasi kuota 60 menit, penanganan webhook Midtrans dengan validasi Signature Key SHA-512, dan pencegahan *overbooking*.
4. **Alur Presensi Hybrid Meja Registrasi:** Memverifikasi perbedaan status `badge_delivered` (penyerahan kokarde) vs `is_present` (kehadiran fisik per anggota).
5. **Akses Tribun Penonton & Anti-Passback:** Memvalidasi tiket paket tribun + merchandise dan pencegahan penggunaan ulang QR tiket penonton.
6. **Active Consent & Penegakan Aturan:** Memvalidasi pencatatan audit log `mrc.consent_logs` (SHA-256), persetujuan jaminan orang tua/wali oleh PJ, penanganan rilis versi rulebook, serta alur diskualifikasi berdasar Berita Acara Juri.

---

## 2. Matriks Kasus Uji Kritis (Critical Test Scenarios)

### Kelompok 1: Deduplikasi & Hak Personel (Canonical Person)
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-PER-001** | Pembina membawa 3 tim dengan variasi gelar | Daftarkan Tim A ("Budi Santoso"), Tim B ("Budi Santoso, S.Pd."), Tim C ("Dr. Budi Santoso, M.T.") dengan No. WhatsApp/Email yang sama. | Sistem menautkan ketiga tim ke 1 `person_id`. Diterbitkan tepat 1 kokarde pembina fisik dan 1 Sertifikat Pembimbing. |
| **TC-PER-002** | Peserta mendaftar di 2 kategori berbeda | Daftarkan siswa yang sama (Kartu Pelajar & Tanggal Lahir sama) pada kategori Line Follower Junior dan Robot Sumo. | Muncul modal peringatan klausul potensi benturan jadwal yang wajib dicentang. Sistem menerbitkan 2 sertifikat tim, namun hanya 1 kokarde peserta dan 1 jatah konsumsi per sesi makan. |
| **TC-PER-003** | Validasi sanitasi nama siswa vs gelar pembina | Input nama siswa dengan simbol gelar `Ahmad, S.Pd.` dan nama pembina `Drs. M. Nasir, M.Kom.` | Skema Zod siswa menolak tanda gelar/koma; skema pembina meloloskan tanda titik dan koma akademis. |

### Kelompok 2: Penegakan Batas Beku Data (H-14 Freeze) & Storage Privasi
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-FRZ-001** | Mutasi mandiri sebelum H-14 | Pendaftar mengunggah pas foto baru di `/portal/[token]` pada H-16. | Berkas berhasil diperbarui via Signed Upload URL (validitas 2 menit); status tim kembali ke `REVISION_SUBMITTED`. |
| **TC-FRZ-002** | Percobaan mutasi mandiri tepat pada H-14 23:59 WIB | Pendaftar memanggil Server Action edit tim setelah timestamp `data_frozen_at` (20 Feb 2027 23.59 WIB). | Server Action menolak permintaan dengan pesan error: `"Pendaftaran telah dibekukan (Data Freeze H-14)"`. UI portal terkunci (*read-only*). |
| **TC-FRZ-003** | Ralat darurat via Super Admin pasca H-14 | Super Admin melakukan koreksi typo nama peserta via `/admin/pengaturan` pasca H-14. | Sistem mewajibkan input alasan ralat resmi, memperbarui database, dan mencatat audit trail lengkap ke database log. |

### Kelompok 3: Konkurensi Kuota & Transaksi Midtrans Core API
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-QTA-001** | Reservasi kuota 60 menit | Pendaftar klik checkout tim Sumo pada kuota tersisa 1 slot. | Slot terkunci selama 60 menit; pendaftar lain melihat status *Direservasi/Habis*. |
| **TC-QTA-002** | Pelepasan kuota otomatis jika kedaluwarsa | Pesanan tidak dibayar hingga menit ke-61. | Prosedur pembersihan otomatis menguji status `EXPIRED` dan mengembalikan kuota tersisa ke publik. |
| **TC-QTA-003** | Validasi Webhook Midtrans & Signature SHA-512 | Kirim request webhook callback Midtrans dengan `signature_key` valid dan invalid. | Webhook dengan signature SHA-512 valid mengubah order ke `PAID`. Signature invalid ditolak dengan HTTP 403 Forbidden. |
| **TC-QTA-004** | Webhook Idempotency | Midtrans mengirimkan notifikasi callback sukses 2 kali untuk order ID yang sama. | Transaksi ditandai `PAID` pada hit pertama; callback kedua diabaikan tanpa menduplikasi kuota atau order. |

### Kelompok 4: Meja Registrasi Hari-H & Rekonsiliasi Hybrid
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-CHK-001** | Pencarian instan respon cepat | Eksekusi pencarian nama tim/sekolah di meja registrasi dengan 500 tim di database. | Hasil pencarian tampil dalam waktu $\le 500\text{ ms}$ (p95). |
| **TC-CHK-002** | Serah-terima kokarde diwakilkan ketua | Anggota 2 belum tiba di venue; ketua mengambil seluruh paket kokarde tim. | Anggota 2 tercatat `badge_delivered = true` (penerima: Ketua), namun `is_present = false`. |
| **TC-CHK-003** | Record Kehadiran Fisik Susulan | Anggota 2 yang kokardenya telah diambil ketua tiba di venue dan melapor ke meja penanggung jawab. | Petugas menekan *Catat Hadir Saja*; sistem mengunci status kokarde (tidak dobel) dan memperbarui `is_present = true`. |
| **TC-CHK-004** | Rekonsiliasi pindaian tanda tangan fisik | Unggah berkas pindaian lembar presensi fisik meja registrasi pasca check-in selesai. | Berkas PDF/gambar tersimpan di storage `checkin_physical_sheets` terhubung dengan ID Meja Registrasi. |

### Kelompok 5: Tiket Penonton Tribun & Akses Kontrol
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-TCK-001** | Pemindaian tiket tribun valid | Pengunjung menunjukkan QR tiket paket tribun di pintu masuk atas Gedung PKM. | Pindai sukses: sistem mencatat waktu masuk dan menandai hak merchandise diserahkan. |
| **TC-TCK-002** | Deteksi tiket dipakai ulang (*anti-passback*) | Tiket QR yang sama dipindai kedua kalinya oleh penonton lain di pintu tribun. | Sistem memunculkan alert merah: `"Tiket telah digunakan pada 08:24 WIB"` dan menolak akses masuk. |

### Kelompok 6: Persetujuan Aturan (Active Consent) & Penegakan Sanksi
| ID Tes | Deskripsi Skenario | Langkah Pengujian | Hasil yang Diharapkan |
| :--- | :--- | :--- | :--- |
| **TC-CNS-001** | Active Checkbox Belum Dicentang | Pendaftar menekan tombol bayar tanpa mencentang persetujuan Syarat & Kebijakan Privasi. | Tombol checkout ter-disable / Server Action menolak dengan pesan error persetujuan wajib. |
| **TC-CNS-002** | Audit Log Consent Integrity | Selesaikan checkout dengan centang persetujuan aktif. | Record baru di `mrc.consent_logs` menyimpan `document_version`, SHA-256 hash dokumen, Timestamp UTC, IP Address, dan User-Agent. |
| **TC-CNS-003** | Jaminan Wali untuk Peserta Junior | Pendaftar mendaftarkan peserta berusia $< 18$ tahun pada kategori LF Junior. | Form mewajibkan centang jaminan bahwa Pembina/PJ telah mengantongi izin sah Orang Tua/Wali. |
| **TC-CNS-004** | Penanganan Perubahan Material Rulebook | Terbitkan versi baru rulebook material (misal v1.1). | Pengguna yang terdaftar pada versi v1.0 menerima email notifikasi rincian perubahan rulebook. |
| **TC-ENF-001** | Diskualifikasi & Unggah Berita Acara Juri | Juri menetapkan diskualifikasi tim atas kecurangan teknis berat. | Panitia mengunggah PDF Berita Acara Juri ke storage terproteksi; status tim berubah menjadi `DISQUALIFIED` secara permanen tanpa refund. |
| **TC-ENF-002** | Pengajuan Keberatan (Protest) Hari-H | Pembina mengajukan surat keberatan resmi dalam batas waktu 60 menit pasca laga. | Keberatan terdaftar di sistem admin, status peninjauan diaktifkan, dan pemberitahuan hasil peninjauan Juri dicatat secara formal. |

---

## 3. Lingkungan Pengujian (Test Environments)

| Parameter | Lingkungan Lokal (Dev) | Lingkungan Staging | Lingkungan Produksi |
| :--- | :--- | :--- | :--- |
| **Hosting Web & Edge** | Localhost:3000 (Next.js Dev) | Cloudflare Workers (OpenNext Staging) | `mrc.robotik-pnp.com` (Cloudflare Production) |
| **Supabase DB** | Supabase CLI (Docker Local) | Supabase Project Staging (`ap-southeast-1`) | Supabase Project Production (`ap-southeast-1`) |
| **Storage Bucket** | Local Storage Mock | Supabase Private Bucket `mrc-documents` | Supabase Private Bucket `mrc-documents` |
| **Rate Limiting** | Disabled / Memory Store | Upstash Redis (Staging REST API) | Upstash Redis (Production REST API) |
| **Midtrans Mode** | Midtrans Sandbox Simulator | Midtrans Sandbox Simulator | Midtrans Production Live Key |
| **Email Gateway** | Local Email Log / Mailpit | Resend Test API Key | Resend Production API Key |

---

## 4. Kriteria Kelulusan Rilis (Release Gate Criteria)

Aplikasi pendaftaran dan portal MRC XI hanya dapat dideploy ke lingkungan produksi jika memenuhi kriteria berikut:
1. **Zero High/Critical Vulnerabilities:** Audit keamanan form, API webhook, dan Private Storage Signed URL bersih dari celah IDOR, SQL Injection, dan Bypassing Authentication.
2. **Test Suite Coverage:** Unit test skema Zod, Midtrans signature validator, dan Server Actions $\ge 90\%$ passing.
3. **Simulasi Meja Registrasi (UAT):** Petugas meja registrasi berhasil mensimulasikan minimal 50 transaksi check-in hybrid dalam gladi bersih tanpa inkonsistensi data.
4. **Sinkronisasi Dokumen Fisik:** Seluruh lembar cetak presensi pasca H-14 memiliki nomor register yang cocok $100\%$ dengan data digital di sistem.
5. **Kepatuhan Privasi & Legal Gate:** Seluruh skenario *Active Checkbox*, pembuatan audit trail `mrc.consent_logs`, dan mekanisme opt-out foto promosi teruji valid tanpa kebocoran data sensitif ke publik.