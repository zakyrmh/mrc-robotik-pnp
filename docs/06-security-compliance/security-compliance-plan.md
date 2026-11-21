# Security & Compliance Plan

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `SEC-MRCXI-2027-001`
* **Kerangka Kepatuhan:** UU PDP (UU No. 27/2022), Perubahan UU ITE (UU No. 1/2024), OWASP Top 10 Web Application Security

---

## 1. Arsitektur Keamanan Infrastruktur

1. **Edge Hosting & WAF:**
   * Aplikasi berjalan pada **Cloudflare Workers** (OpenNext `@opennextjs/cloudflare`).
   * Seluruh *traffic* melewati Cloudflare WAF untuk proteksi DDoS, SQL Injection, dan Cross-Site Scripting (XSS).
   * **Cloudflare Turnstile** dipasang pada formulir pendaftaran dan checkout untuk mencegah serangan *automated bot*.
2. **Database & Private Storage (Supabase):**
   * Isolasi skema database pada `mrc` schema.
   * Dokumentasi sensitif (kartu pelajar, pas foto, berita acara) disimpan pada Private Bucket `mrc-documents`. Access Control dikunci *Deny-by-Default* dan hanya dapat dibuka via *Signed URL* berdurasi 2 menit.
3. **Rate Limiting Berlapis:**
   * Proteksi rate limit pada endpoint sensitif (seperti pengiriman order & check-in) ditangani oleh kombinasi Cloudflare WAF dan **Upstash Redis**.

---

## 2. Model Otorisasi & Row Level Security (RLS)

1. **Akses Publik & Pendaftar:**
   * Role `anon` Supabase tidak memiliki akses `SELECT` / `UPDATE` langsung ke tabel `orders` dan `teams`.
   * Pendaftar mengakses portal mandiri via UUID v4 token (`/portal/[token]`).
2. **Akses Panitia (Cross-Subdomain SSO):**
   * Otentikasi admin memanfaatkan SSO domain induk `robotik-pnp.com` via Cookie Sesi aman (`Domain=.robotik-pnp.com`).
   * Akses internal dibagi berdasarkan Role:
     * `admin_verifikator`: Memeriksa berkas identitas & persetujuan tim.
     * `admin_checkin`: Pemindaian QR presensi hari-H & penyerahan kokarde.
     * `super_admin`: Override data beku H-14, kelola user admin, dan ekspor LPJ.

---

## 3. Data Freeze H-14 Enforce Mechanism

* Database constraint menolak perubahan data tim oleh pendaftar jika waktu sistem telah melewati batas `H-14` (20 Februari 2027 23.59 WIB).
* Setelah H-14, portal pendaftar berubah menjadi mode *Read-Only*. Perubahan darurat (*Emergency Change*) hanya dapat diproses oleh `super_admin` berdasarkan surat resmi instansi.

---

## 4. Keamanan Integrasi Midtrans Core API

* Webhook handler `/api/v1/webhooks/midtrans` melakukan verifikasi wajib atas `signature_key` SHA-512 (`order_id + status_code + gross_amount + ServerKey`) sebelum memperbarui status order.
* Mencegah *replay attack* dan manipulasi status pembayaran lokal.