# Register Vendor & Penyedia Layanan (Sub-processors)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `VDR-MRCXI-2027-001`
* **Status:** Berlaku / Terverifikasi
* **Pengendali Data:** UKM Robotik Politeknik Negeri Padang

---

## 1. Daftar Penyedia Layanan Pihak Ketiga (Sub-processors)

Penyelenggara MRC XI menggunakan infrastruktur dan layanan pihak ketiga yang terdaftar di bawah ini untuk mendukung operasional platform pendaftaran, pembayaran, dan pelaksanaan kompetisi:

| Nama Vendor | Peran / Fungsi Layanan | Data Pribadi yang Diproses | Lokasi Region Server | Tautan Kebijakan Privasi | Status Evaluasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cloudflare, Inc.** | Edge Hosting (Workers via OpenNext), WAF, DNS, Turnstile Anti-Bot | IP Address, User-Agent, Network Request Logs, Anti-Bot Challenge Tokens | Global Edge / Singapura (Asia-Pacific) | `https://www.cloudflare.com/privacypolicy/` | Disetujui (SOC 2, ISO 27001) |
| **Supabase, Inc.** | Database PostgreSQL (`mrc` schema), Auth API, Private File Storage (`mrc-documents`) | Data Tim, Identitas Peserta, Pas Foto, Scan Identitas, Hash Persetujuan, Audit Logs | Singapore Region (`ap-southeast-1`) | `https://supabase.com/privacy` | Disetujui (SOC 2 Type II, HIPAA ready) |
| **PT Midtrans (GoTo Financial)** | Payment Gateway (Core API) — QRIS, Virtual Account, GoPay | Nama Pendaftar, Email, No. WA, Total Nominal, Order Code, ID Transaksi Bank | Indonesia | `https://midtrans.com/privacy-policy` | Disetujui (Izin Bank Indonesia, PCI-DSS Level 1) |
| **Resend, Inc.** | Email Transactional Provider (Konfirmasi Order & Tautan Portal) | Nama Pendaftar, Email Tujuan, Metadata Notifikasi | US East / Global Relay | `https://resend.com/privacy` | Disetujui (GDPR compliant) |
| **Upstash, Inc.** | Distributed Redis Cache (Rate Limiting API & Dynamic Fee Cache) | IP Address (Hashed), Endpoint Path, Rate Limit Counters | Singapore Region (`ap-southeast-1`) | `https://upstash.com/privacy` | Disetujui |
| **Domain Induk `robotik-pnp.com`** | SSO Identity Provider khusus Akun Admin/Panitia | User ID Auth Supabase, Email Admin, System Role | Singapore Region (`ap-southeast-1`) | Internal UKM Robotik PNP Policy | Disetujui (Internal Organization SSO) |

---

## 2. Kewajiban & Kontrol Vendor

1. **Prinsip Minimisasi Akses:** Seluruh vendor hanya menerima data yang minimum dan relevan untuk menjalankan fungsinya masing-masing.
2. **Ketersediaan Enkripsi:** Data dalam perjalanan (*in-transit*) wajib dilindungi enkripsi TLS 1.3, dan data tersimpan (*at-rest*) pada Supabase/Cloudflare dienkripsi menggunakan standar AES-256.
3. **Pemberitahuan Perubahan Vendor:** Apabila terdapat penambahan atau penggantian vendor utama di kemudian hari, perubahan akan dicatat dalam revisi dokumen ini dan diumumkan pada halaman Kebijakan Privasi resmi.