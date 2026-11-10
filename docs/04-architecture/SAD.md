# Software Architecture Document (SAD) & Architecture Decision Records (ADR)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `SAD-MRCXI-2027-001`
- **Target Deployment:** Vercel Hobby Tier + Supabase 2 (Free Tier) + Cloudflare DNS + Midtrans

---

## 1. Arsitektur Komponen (C4 Container View)

```
[ Pengunjung / Pembina / Peserta ]
               │
       (HTTPS / DNS via Cloudflare)
               ▼
[ Next.js 16 App Router on Vercel ]
  ├── (public)/                 -> Landing Page, Hall of Fame, Rulebook (Static / ISR)
  ├── /keranjang                -> Multi-Tim Cart & Checkout Midtrans
  ├── /portal/[token]           -> Self-Service Portal Pembina (Signed Uploads)
  ├── /admin/*                  -> Back-Office Panitia & Meja Check-in (Supabase SSR Auth)
  └── /api/webhooks/midtrans    -> Webhook Handler (SHA-512 Signature & Idempotent RPC)
               │
               ├────────────────────────────────────────┐
               ▼ (Server Actions / Postgres RPC)        ▼ (REST / Signed URL)
[ Supabase 2 Project (PostgreSQL 16) ]        [ Supabase Storage ]
  ├── Skema Transaksi (orders, teams)           ├── Bucket Private: mrc-documents
  ├── Skema Personel (persons, assignments)     └── Bucket Public: mrc-badges
  ├── RLS & RBAC (admin_profiles)
  └── pg_cron (Cleanup Reservasi 1 Jam)
```

---

## 2. Architecture Decision Records (ADR)

### ADR-01: Canonical Person Identity & Entitlement Deduplication
- **Status:** Approved
- **Konteks:** Model MRC X lama menyimpan identitas sebagai teks bebas di tiap tim, menyebabkan pembina yang mendaftarkan 3 tim mendapatkan 3 kokarde dan 3 sertifikat berbeda.
- **Keputusan:**
  1. Pisahkan tabel `persons` dengan tabel penugasan `team_members`.
  2. Satu orang fisik hanya memiliki tepat satu ID di `persons`.
  3. Relasi `team_members` menghubungkan `team_id` dan `person_id`.
  4. Penegakan hak: 1 orang = 1 kokarde fisik, 1 kredensial masuk, 1 konsumsi per jadwal, dan 1 Sertifikat Pembimbing per acara. Untuk peserta multi-kategori, sertifikat partisipasi diberikan 1 per tim yang diikutinya.

### ADR-02: Hard Data Freeze pada Batas H-14
- **Status:** Approved
- **Konteks:** Permintaan ubah nama menjelang lomba menimbulkan kerancuan pencetakan sertifikat, kokarde, dan presensi.
- **Keputusan:**
  1. Akses pengeditan mandiri di `/portal/[token]` dikunci permanen pada **H-14 pukul 23:59 WIB**.
  2. Data yang berstatus `SUBMITTED` atau `VERIFIED` menjadi read-only.
  3. Dokumen fisik (kokarde dan lembar daftar hadir) dicetak tepat setelah batas H-14 berlalu.
  4. Setiap permohonan ralat pasca H-14 dialihkan menjadi *Emergency Change Request* yang memerlukan approval Super Admin dan pencatatan audit.

### ADR-03: Hybrid Event-Day Registration (Digital + Tanda Tangan Fisik)
- **Status:** Approved
- **Konteks:** Sistem digital murni membutuhkan tanda tangan elektronik di layar yang rawan antrean panjang dan masalah perangkat. Sementara sistem manual rawan kecurangan dan rekapitulasi lambat.
- **Keputusan:**
  1. Sistem digital bertindak sebagai pencatat kehadiran dan serah-terima kokarde secara real-time via `/admin/checkin`.
  2. Panitia menyediakan lembar daftar hadir fisik berurutan per meja/kategori dengan kolom tanda tangan basah peserta dan pembina.
  3. Pasca sesi pendaftaran ulang, lembar fisik yang telah ditandatangani dipindai (*scan*) dan diunggah ke sistem untuk rekonsiliasi berkas LPJ resmi.

### ADR-04: Audience Access via Paket Tiket Tribun + Merchandise
- **Status:** Approved
- **Konteks:** Orang luar tanpa tanda pengenal memasuki area pertandingan steril Gedung PKM.
- **Keputusan:**
  1. Pengunjung umum tanpa kokarde dilarang memasuki area lapangan.
  2. Pengunjung diarahkan ke pintu khusus tribun atas dengan menunjukkan tiket paket resmi (Tiket + Merchandise).
  3. Tiket tribun diterbitkan via portal dan diverifikasi di pintu tribun atas.

### ADR-05: Versioned Consent & Due Process Penegakan Aturan
- **Status:** Approved
- **Konteks:** Checkbox generik tidak membuktikan bahwa pendaftar menerima versi aturan tertentu, sementara diskualifikasi sepihak tanpa pemeriksaan meningkatkan sengketa dan inkonsistensi.
- **Keputusan:**
  1. Dokumen aturan disimpan berversi dan immutable setelah dipublikasikan; bukti persetujuan mereferensikan ID versi dan checksum.
  2. Pembina/PJ menyetujui melalui OTP; wali memberi persetujuan terpisah untuk peserta junior/belum dewasa.
  3. Perubahan material membuat versi baru dan memerlukan persetujuan ulang; tidak berlaku surut kecuali kontrol keselamatan yang beralasan.
  4. Sanksi berat diputus komite minimal tiga orang, dengan laporan bukti append-only dan jalur keberatan berbatas waktu.
  5. Sistem tidak memakai dark pattern atau klausa “mutlak” untuk menghilangkan hak klarifikasi dan hak hukum.

### ADR-06: Isolated Clean-Slate Supabase Project (Database MRC Terpisah)
- **Status:** Approved
- **Konteks:** UKM Robotik PNP telah memiliki website profil dan sistem manajemen internal di Supabase eksisting. Muncul pertanyaan apakah data kompetisi MRC XI digabung ke skema database tersebut atau dipisah.
- **Keputusan:**
  1. Database MRC XI wajib menggunakan **instance project Supabase baru dan bersih (*clean-slate*)**, terisolasi penuh secara fisik/proyek dari project Supabase website inti UKM Robotik PNP.
  2. **Isolasi Beban & Blast Radius:** Lonjakan traffic registrasi dan scan presensi hari-H tidak boleh mempengaruhi kestabilan database organisasi inti.
  3. **Isolasi Hak Akses & Privasi (UU PDP):** Panitia musiman dan relawan meja registrasi hanya memiliki akses ke project MRC XI tanpa celah eskalasi ke data internal organisasi UKM. Pembersihan/retensi data event (misal pas foto & kartu pelajar anak) dapat dieksekusi tanpa risiko mencederai data keanggotaan UKM.
