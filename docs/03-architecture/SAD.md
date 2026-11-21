# Software Architecture Document (SAD) & Architecture Decision Records (ADR)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `SAD-MRCXI-2027-001`
* **Target Deployment:** Cloudflare Workers Edge (OpenNext `@opennextjs/cloudflare`) + Supabase PostgreSQL (Single Instance, `mrc` schema) + Midtrans Core API + Resend + Upstash Redis

---

## 1. Arsitektur Komponen (C4 Container View)

```
[ Pengunjung / Pembina / Peserta / Admin ]
                    │
            (HTTPS / Cloudflare WAF & Turnstile)
                    ▼
[ Next.js 16 App Router on Cloudflare Workers (OpenNext) ]
  ├── (public)/                 -> Landing Page, Hall of Fame, Rulebook (Static / ISR)
  ├── /keranjang                -> Multi-Tim Cart & Checkout Midtrans Core API
  ├── /pembayaran/[order_code]  -> Custom Payment UI (Supabase Realtime + Polling Fallback)
  ├── /portal/[token]           -> Self-Service Portal Pembina (Client-side Heavy Compute)
  ├── /admin/*                  -> Back-Office Panitia (SSO Cookie .robotik-pnp.com & RLS)
  ├── proxy.ts                  -> SSO Middleware & Route Guard
  └── /api/v1/webhooks/midtrans -> Webhook Handler (SHA-512 Signature & Idempotent RPC)
               │                                       │
               │ (Server Actions / Postgres RPC)       │ (API REST Calls)
               ▼                                       ▼
[ Supabase PostgreSQL 16 (Schema `mrc`) ]  [ External Services ]
  ├── Skema Transaksi (orders, teams)       ├── Midtrans Core API (QRIS, VA, E-Wallet)
  ├── Skema Personel (persons, members)     ├── Resend API (Magic Link & Emails)
  ├── RLS & RBAC (admin_profiles)           ├── Upstash Redis (Server Actions Rate Limit)
  ├── Supabase Realtime (Order Status)      └── Cloudflare Turnstile (Captcha)
  ├── Supabase Storage (mrc-documents)
  └── pg_cron (Cleanup Reservasi 1 Jam)
```

---

## 2. Architecture Decision Records (ADR)

### ADR-01: Identity Deduplication via Soft-Matching & Canonical Person Entity
* **Status:** Approved
* **Konteks:** Menghindari pendaftaran ganda dan pemborosan sertifikat/kokarde tanpa membebani pendaftar dengan input NIK wajib.
* **Keputusan:**
  1. Identitas dipisahkan ke dalam tabel `mrc.persons` yang dihubungkan ke `mrc.team_members`.
  2. **Pembina:** Deduplikasi menggunakan nomor WhatsApp ternormalisasi (`628...`) dan alamat email terverifikasi.
  3. **Peserta:** Deduplikasi menggunakan algoritma *soft-matching* (`Nama Lengkap` + `Tanggal Lahir` + `Instansi`).
  4. **Line Follower Junior:** Wajib menyertakan `Tanggal Lahir` (validasi $< 19$ tahun) dan unggah kartu identitas resmi.

### ADR-02: Hard Data Freeze pada Batas H-14 tanpa Penonaktifan Otomatis
* **Status:** Approved
* **Konteks:** Mengunci mutasi data pendaftar pada H-14 pukul 23:59 WIB untuk pencetakan dokumen fisik tanpa menggugurkan tim lunas yang durung melengkapi berkas.
* **Keputusan:**
  1. Seluruh status form tim (`DRAFT_BERKAS`, `REVISION_REQUIRED`, `SUBMITTED`, `VERIFIED`) dikunci menjadi *Read-Only* permanen di portal pendaftar pada **H-14 23:59 WIB**.
  2. Tim berstatus lunas yang berkasnya belum lengkap tidak dianggap gugur secara otomatis oleh sistem. Penanganan diserahkan pada kebijakan panitia.
  3. Penyesuaian data pasca H-14 wajib melalui *Emergency Override* oleh Super Admin dan dicatat di `mrc.audit_logs`.

### ADR-03: Presensi Hari-H Hybrid & Client-Side PDF LPJ Generation
* **Status:** Approved
* **Konteks:** Menghindari batas CPU time $10\text{ ms}$ Cloudflare Workers saat pembuatan berkas presensi fisik dan laporan pertanggungjawaban panitia.
* **Keputusan:**
  1. Presensi real-time dan pencatatan serah-terima kokarde dilakukan via `/admin/checkin`.
  2. Pembuatan lembar presensi fisik (PDF) dikelompokkan **per hari lomba dan per kategori lomba** (Hari 1: LF Junior & Sumobot; Hari 2: LF Umum & SoccerBot) dan **wajib di-generate penuh di browser admin (client-side)**.
  3. Hasil pindaian lembar presensi fisik ber-tanda tangan basah diunggah ke bucket privat `mrc-documents` untuk arsip LPJ.

### ADR-04: Penjualan Tiket Tribun Out-of-Scope dari Sistem Web MRC
* **Status:** Superseded (Out-of-Scope Web)
* **Konteks:** Menyederhanakan lingkup aplikasi web dan menghindari beban transaksi tiket penonton non-peserta di platform online.
* **Keputusan:**
  1. Sistem web MRC XI murni digunakan untuk pendaftaran peserta lomba.
  2. Penjualan tiket tribun + merchandise pengunjung umum dilaksanakan secara *On-The-Spot* (OTS) oleh tim operasional lapangan.

### ADR-05: Active Checkbox Consent & Log Append-Only (TTE Tidak Tersertifikasi)
* **Status:** Approved
* **Konteks:** Memberikan keabsahan hukum persetujuan aturan dan persetujuan orang tua (peserta $< 19$ tahun) tanpa hambatan integrasi OTP/SMS.
* **Keputusan:**
  1. Menggunakan *Active Checkbox* di portal pendaftar sebelum *submit* berkas.
  2. Bukti persetujuan direkam ke tabel `mrc.consent_logs` secara *append-only* (ID Personel, versi rulebook, timestamp UTC, IP address, *User-Agent*, *Correlation ID*).
  3. Diskualifikasi tim dicatat melalui status `DISQUALIFIED` berbasis berita acara digital juri/panitia.

### ADR-06: Single Supabase Instance with `mrc` Schema Isolation & Cross-Subdomain SSO
* **Status:** Approved
* **Konteks:** Mengintegrasikan platform MRC XI dengan ekosistem UKM Robotik PNP tanpa memisah database PostgreSQL.
* **Keputusan:**
  1. Seluruh entitas MRC XI ditempatkan pada schema tersendiri: `mrc`.
  2. Autentikasi administrator memanfaatkan SSO cookie domain `.robotik-pnp.com`.
  3. Hak akses panitia dibatasi menggunakan *Row Level Security* (RLS) berbasis tabel `mrc.admin_profiles`.

### ADR-07: Cloudflare Workers Edge Runtime & Mandatory Client-Side Heavy Compute
* **Status:** Approved
* **Konteks:** Mengoperasikan aplikasi Next.js 16 di atas Cloudflare Workers Edge (OpenNext) dengan batas ketat $10\text{ ms}$ CPU time.
* **Keputusan:**
  1. Operasi kompresi foto (`browser-image-compression`), pembuatan PDF ID Card/Sertifikat, generator QR Code, dan ekspor spreadsheet wajib dieksekusi di *client-side* (browser).
  2. Portal pendaftar menyajikan *fallback* unggah langsung jika Web Worker diblokir oleh *In-App Browser* (Instagram/TikTok WebView).

### ADR-08: Midtrans Core API Integration with Dynamic Gross-Up Fee & Atomic Lock
* **Status:** Approved
* **Konteks:** Menyajikan pengalaman pembayaran internal (Custom UI) yang fleksibel untuk QRIS, GoPay, dan 6 Bank VA (BCA, BNI, BRI, Mandiri, Permata, BSI, CIMB) tanpa Snap popup.
* **Keputusan:**
  1. Menggunakan **Midtrans Core API** secara langsung dari Next.js Server Actions.
  2. Biaya layanan dihitung transparan: Virtual Account flat Rp 4.500; QRIS dihitung dengan rumus *gross-up* $0,7\%$:
     $$\text{gross\_amount} = \left\lceil \frac{\text{subtotal}}{1 - 0.007} \right\rceil$$
  3. Reservasi kuota dikunci secara atomik menggunakan PostgreSQL `FOR UPDATE` selama 60 menit, dipantau pembersihannya oleh `pg_cron` setiap 5 menit.

### ADR-09: Hybrid Rate-Limiting Strategy (Cloudflare WAF Edge + Upstash Redis)
* **Status:** Approved
* **Konteks:** Melindungi sistem dari serangan DDoS, *brute-force* Magic Link, dan *checkout spam*.
* **Keputusan:**
  1. **Layer 1 (Edge):** Cloudflare WAF Rate Limiting memblokir lonjakan traffic abnormal per IP.
  2. **Layer 2 (Application):** Upstash Redis (`@upstash/ratelimit`) menerapkan *sliding window limit* granular pada endpoint sensitive (Magic Link: 5 req/menit; Checkout: 10 req/menit).

---

## 3. Strategi Keamanan & Alur Data Transaksi (Sequence Diagram)

```
[ Pendaftar ]            [ Next.js Server ]        [ Midtrans Core API ]     [ Supabase DB ]
      │                         │                           │                       │
      │── 1. Select Payment ───►│                           │                       │
      │   & Click Pay           │── 2. FOR UPDATE Quota ───►│                       │
      │                         │   & Create Pending Order  │──────────────────────►│
      │                         │                           │                       │
      │                         │── 3. Call Core API ──────►│                       │
      │                         │   (Charge Charge Payload) │                       │
      │                         │◄─ 4. Return Pay Code/QR ──│                       │
      │◄─ 5. Render Custom UI ──│                           │                       │
      │                           (Listen Realtime / Poll)  │                       │
      │                                                     │                       │
      │                                                     │── 6. Send Webhook ───►│ (API Route)
      │                                                     │   (SHA-512 Signed)    │── 7. Update status = 'PAID'
      │◄───────────────────────── 8. Realtime Event Push ───────────────────────────│
```