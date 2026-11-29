# Product Requirements Document (PRD)

**Project Name:** Padang State Polytechnic Robotics Competition XI (MRC XI 2027) Management & Event System  
**Document ID:** `PRD-MRCXI-2027-001`  
**Version:** 2.0 (Final - Production Ready Architecture)  
**Parent BRD:** `BRD-MRCXI-2027-001`  
**Target Domain:** `mrc.robotik-pnp.com`  

---

## 1. System Vision & Technical Scope

Aplikasi Web MRC XI dirancang sebagai platform *event-commerce* dan manajemen kompetisi terpadu dengan prinsip arsitektur modern:
* **Zero Guest Auth (Public Side):** Calon pendaftar tidak perlu membuat akun/password. Akses portal berkas menggunakan Token Kriptografi unik (`/portal/[access_token]`).
* **Single Supabase Project (Custom Schema `mrc`):** Seluruh data MRC XI diisolasi penuh di dalam schema `mrc` pada database PostgreSQL Supabase utama `robotik-pnp.com`.
* **SSO Administrative Auth:** Seluruh panitia (Admin) melakukan login tunggal via `robotik-pnp.com/login` yang membagikan cookie sesi domain induk.
* **Cost-Efficient Stack:** Memanfaatkan keunggulan **Cloudflare** (Hosting Frontend & Edge Rules), **Supabase** (Database & Storage), dan **Resend** (Transactional Email) tanpa ketergantungan pada layanan berbayar pihak ketiga seperti WhatsApp Gateway API.

---

## 2. System Architecture Blueprint

```
[ Public Users / Registrants ]
              │
              ▼
┌────────────────────────────────────────────────────────┐
│ Cloudflare Edge (Pages / CDN / Turnstile Anti-Bot)     │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Next.js 16.x App Router (Frontend & Server Actions)    │
└──────────────┬───────────────────────────┬─────────────┘
               │                           │
     [ Midtrans Snap API ]           [ Resend Email API ]
    (Payment & Webhook)             (Invoice & Portal Links)
               │                           │
               └─────────────┬─────────────┘
                             ▼
┌────────────────────────────────────────────────────────┐
│ Supabase PostgreSQL (Single Instance)                  │
│ Schema: `mrc` (Tables, RLS Policies, Atomic Functions) │
└────────────────────────────────────────────────────────┘
```

---

## 3. Front-Office User Flows (Pendaftar / Pembina)

### 3.1. Alur Pendaftaran & Payment Cart (War-Ticket Friendly)
1. **Eksplorasi (`/`):** Pendaftar melihat sisa kuota realtime per kategori (LF Junior: 24, LF Umum: 36, SoccerBot: 30, Sumobot: 30) dan mengunduh PDF Rulebook.
2. **Keranjang Belanja (`/keranjang`):** 
   * Pendaftar menambahkan 1 atau lebih tim di berbagai kategori.
   * Mengisi data Penanggung Jawab / Pembina (Nama, Email, No. WA, Instansi).
   * Centang **Checkbox Persetujuan Legal** (Rulebook, S&K, Pernyataan Izin Orang Tua untuk peserta < 19 tahun).
   * Melewati tantangan Cloudflare Turnstile anti-bot.
   * Klik **"Checkout & Bayar"**.
3. **Atomic Reservation & Midtrans Snap (`/checkout`):**
   * Server mengeksekusi fungsi SQL `mrc.reserve_order_quota()` dengan penguncian `FOR UPDATE`.
   * Kuota dikunci selama **60 menit**.
   * Diterbitkan Snap Token Midtrans. Pendaftar melakukan pembayaran (QRIS / VA).
   * Rincian tagihan otomatis menambah biaya admin Midtrans.
4. **Konfirmasi & Penyimpanan Link (`/pembayaran/selesai`):**
   * Setelah Webhook Midtrans mengonfirmasi pembayaran lunas (`settlement`), status order berubah menjadi `PAID`.
   * Sistem membuat `access_token` kriptografi unik (32 karakter hex).
   * Email konfirmasi dikirim via **Resend** berisi invoice dan Link Portal Tiket (`https://mrc.robotik-pnp.com/portal/[access_token]`).
   * Tampilan menyajikan tombol **"Gabung Grup WhatsApp Komunitas"** untuk koordinasi teknis.

### 3.2. Portal Berkas & Deduplikasi (`/portal/[access_token]`)
1. **Pengisian Data Anggota:**
   * **Pembina:** Sistem menyediakan opsi *"Gunakan Pembina yang Sudah Diinput"* (deduplikasi `person_id` via No. WA/Email) agar tidak terjadi duplikasi data.
   * **Peserta:** Mengisi Nama Lengkap, Peran (Ketua/Anggota), Tanggal Lahir, dan pas foto.
   * **Khusus LF Junior / Peserta < 19 Tahun:** Wajib mengunggah scan Kartu Pelajar / Identity Card untuk verifikasi tanggal lahir.
2. **Unggah Foto Privat:** Foto dikirim langsung dari browser ke bucket privat Supabase `mrc-documents` menggunakan **Signed Upload URL** berdurasi 2 menit.
3. **Pratinjau ID Card & Submit:** Pendaftar dapat melihat pratinjau ID Card/Kokarde digital, lalu menekan tombol **"Ajukan Verifikasi Berkas"**.
4. **Data Freeze (H-14):** Tepat pada H-14 pukul 23:59 WIB, seluruh formulir edit di portal terkunci secara permanen (`is_locked = true`).

---

## 4. Back-Office Specifications (Panitia / Admin Panel)

Admin Panel terintegrasi penuh melalui SSO `robotik-pnp.com`. Struktur modul diselaraskan dari kebutuhan historis dan fitur baru MRC XI:

### 4.1. Dashboard Utama (`/admin/dashboard`)
* **KPI Metrics:** Total tim terdaftar, total pembayaran lunas (Rp), pending verifikasi berkas, dan sisa kuota per kategori.
* **Quota Overbooking Alert Banner:** Sistem memberikan peringatan visual jika terjadi anomali kuota.
* **Realtime Analytics:** Grafik tren pendaftaran harian dan pie chart distribusi kategori lomba.
* **Quick Actions:** Akses cepat ke Verifikasi Berkas, Buka/Tutup Pendaftaran, dan Cetak Presensi.

### 4.2. Manajemen Data Pendaftar & Transaksi (`/admin/pendaftar`)
* **Filter & Search:** Filter berdasarkan Kategori, Status Berkas (`DRAFT`, `SUBMITTED`, `VERIFIED`, `REVISION`), Status Bayar (`PENDING`, `PAID`, `EXPIRED`), dan pencarian teks nama tim/instansi.
* **Detail Transaksi:** Menampilkan log tagihan Midtrans, rincian biaya admin, log audit persetujuan legal (`consent_logs`), dan status pendaftaran.
* **Ekspor LPJ:** Tombol ekspor data penuh ke format Excel/CSV untuk kebutuhan Laporan Pertanggungjawaban kampus.

### 4.3. Verifikasi Berkas & Persyaratan (`/admin/verifikasi`)
* **Dual-Pane Viewer:** Sisi kiri menampilkan formulir data tim; sisi kanan menampilkan dokumen/kartu pelajar (via **Signed Read URL** berdurasi 15 menit).
* **Validasi Usia < 19 Tahun:** Indikator otomatis menghitung umur peserta berdasarkan Tanggal Lahir vs Tanggal Event.
* **Keputusan Verifikasi:** 
  * **Lolos (`VERIFIED`):** Mengunci berkas dan menerbitkan E-Tiket QR.
  * **Revisi (`REVISION_REQUIRED`):** Mengirim catatan revisi ke portal pendaftar.

### 4.4. Presensi Hari-H & Check-in (`/admin/checkin`)
* **Scanner Kamera Browser:** Scan E-Tiket QR milik tim di lokasi acara.
* **Check-in Per-Personil & Kokarde:** Menandai Kehadiran fisik per `person_id` dan penyerahan Kokarde Fisik (mencatat jika pembina diwakilkan oleh ketua tim).
* **Upload Scan LPJ Basah:** Mengunggah hasil scan lembar presensi fisik basah yang telah ditandatangani di meja registrasi per kategori.

### 4.5. Manajemen Kategori Lomba (`/admin/pengaturan#kategori-lomba`)
* **Katalog publik:** Informasi kategori lomba tersedia di beranda pada bagian Kategori Lomba.
* **CRUD Kategori:** Super Admin mengelola data kategori dan statusnya melalui Pengaturan. Harga, kuota, dan jadwal per batch juga tersedia di `/admin/pengaturan`.
* **Jadwal Event:** Pengelompokan Hari-1 (LF Junior & Sumobot) dan Hari-2 (LF Umum & SoccerBot).

### 4.6. Timeline Acara & Pengaturan (`/admin/timeline`)
* **Jadwal:** Tanggal buka dan tutup tiap batch serta batas pembekuan dibaca dari Pengaturan. Super Admin mengelola technical meeting dan rundown pertandingan di Jadwal Acara. Agenda tayang edisi aktif tampil di bagian jadwal beranda.
* **Data Freeze Override:** Sakelar darurat untuk mengizinkan perubahan data khusus (*Emergency Change Request*) dengan pencatatan otomatis di `mrc.audit_logs`.

### 4.7. Configuration & Payment Gateway (`/admin/pembayaran`)
* **Midtrans Settings:** Kredensial dan lingkungan Core API di environment server. Aktivasi kanal dan URL notifikasi di Dashboard Midtrans.
* **Manual Sync:** Sinkronisasi order ke Core API saat webhook bermasalah memerlukan akses panitia. Selama halaman terbuka, pemeriksaan transaksi tersedia melalui Dashboard Midtrans dan perintah baca dari terminal operator.

---

## 5. Database Schema Specification (PostgreSQL - Schema `mrc`)

```sql
-- Create Schema
CREATE SCHEMA IF NOT EXISTS mrc;

-- Enum Types
CREATE TYPE mrc.order_status AS ENUM ('PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'REFUNDED');
CREATE TYPE mrc.verification_status AS ENUM ('DRAFT', 'SUBMITTED', 'VERIFIED', 'REVISION_REQUIRED', 'DISQUALIFIED');
CREATE TYPE mrc.gender_type AS ENUM ('MALE', 'FEMALE');

-- 1. Persons Table (Canonical Person Engine)
CREATE TABLE mrc.persons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    identity_number VARCHAR(50), -- NIK / NISN / NIM (Optional)
    phone_number VARCHAR(30), -- WhatsApp normalized format (+62...)
    email VARCHAR(100),
    birth_date DATE,
    institution VARCHAR(150),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories Table
CREATE TABLE mrc.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(50) UNIQUE NOT NULL, -- 'lf-junior', 'lf-umum', 'soccerbot', 'sumobot'
    name VARCHAR(100) NOT NULL,
    price NUMERIC(12, 2) NOT NULL,
    max_quota INT NOT NULL,
    event_day INT NOT NULL CHECK (event_day IN (1, 2)), -- Day 1 or Day 2
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Orders Table (Event-Commerce Cart)
CREATE TABLE mrc.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(30) UNIQUE NOT NULL, -- Format: MRC11-YYYYMMDD-XXXX
    contact_name VARCHAR(150) NOT NULL,
    contact_email VARCHAR(100) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    institution VARCHAR(150) NOT NULL,
    subtotal_amount NUMERIC(12, 2) NOT NULL,
    admin_fee NUMERIC(12, 2) DEFAULT 0,
    total_amount NUMERIC(12, 2) NOT NULL,
    status mrc.order_status DEFAULT 'PENDING',
    access_token VARCHAR(64) UNIQUE NOT NULL,
    snap_token VARCHAR(255),
    paid_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL, -- 60 minutes expiry
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Teams Table
CREATE TABLE mrc.teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES mrc.orders(id) ON DELETE CASCADE,
    category_id UUID REFERENCES mrc.categories(id),
    team_name VARCHAR(100) NOT NULL,
    verification_status mrc.verification_status DEFAULT 'DRAFT',
    revision_notes TEXT,
    qr_code_token VARCHAR(64) UNIQUE,
    is_checked_in BOOLEAN DEFAULT FALSE,
    checked_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Team Members Table (Linking Teams to Canonical Persons)
CREATE TABLE mrc.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES mrc.teams(id) ON DELETE CASCADE,
    person_id UUID REFERENCES mrc.persons(id),
    role VARCHAR(30) NOT NULL, -- 'PEMBINA', 'KETUA', 'ANGGOTA'
    id_card_url TEXT, -- Private bucket path
    photo_url TEXT, -- Private bucket path
    badge_issued BOOLEAN DEFAULT FALSE,
    consumption_issued BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(team_id, person_id, role)
);

-- 6. Legal & Audit Log Table (Clickwrap TTE Compliance)
CREATE TABLE mrc.consent_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES mrc.orders(id) ON DELETE CASCADE,
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT NOT NULL,
    rulebook_version VARCHAR(20) NOT NULL,
    consent_text_hash VARCHAR(64) NOT NULL, -- SHA-256 Hash
    accepted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. System Audit Logs
CREATE TABLE mrc.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID, -- Admin ID from main auth
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 6. Atomic Quota Reservation Function (PostgreSQL Procedure)

```sql
CREATE OR REPLACE FUNCTION mrc.reserve_order_quota(
    p_order_code VARCHAR,
    p_contact_name VARCHAR,
    p_contact_email VARCHAR,
    p_contact_phone VARCHAR,
    p_institution VARCHAR,
    p_items JSONB, -- Array of {category_id, team_name}
    p_admin_fee NUMERIC
) RETURNS JSONB AS $$
DECLARE
    v_order_id UUID;
    v_access_token VARCHAR(64);
    v_item RECORD;
    v_cat_price NUMERIC;
    v_cat_name VARCHAR;
    v_max_q INT;
    v_current_q INT;
    v_subtotal NUMERIC := 0;
    v_total NUMERIC := 0;
BEGIN
    -- 1. Check & Lock Categories Quota Atomically
    FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(category_id UUID, team_name VARCHAR) LOOP
        SELECT name, price, max_quota INTO v_cat_name, v_cat_price, v_max_q 
        FROM mrc.categories 
        WHERE id = v_item.category_id AND is_active = TRUE 
        FOR UPDATE;
        
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Kategori lomba tidak ditemukan atau tidak aktif.';
        END IF;
        
        -- Count paid + pending active reservations
        SELECT COUNT(t.id) INTO v_current_q
        FROM mrc.teams t
        JOIN mrc.orders o ON t.order_id = o.id
        WHERE t.category_id = v_item.category_id 
          AND (o.status = 'PAID' OR (o.status = 'PENDING' AND o.expires_at > NOW()));
        
        IF (v_current_q + 1) > v_max_q THEN
            RAISE EXCEPTION 'Kuota untuk kategori % telah penuh.', v_cat_name;
        END IF;
        
        v_subtotal := v_subtotal + v_cat_price;
    END LOOP;

    v_total := v_subtotal + p_admin_fee;
    v_access_token := encode(gen_random_bytes(32), 'hex');

    -- 2. Create Order
    INSERT INTO mrc.orders (
        order_code, contact_name, contact_email, contact_phone, 
        institution, subtotal_amount, admin_fee, total_amount, 
        access_token, expires_at
    ) VALUES (
        p_order_code, p_contact_name, p_contact_email, p_contact_phone, 
        p_institution, v_subtotal, p_admin_fee, v_total, 
        v_access_token, NOW() + INTERVAL '60 minutes'
    ) RETURNING id INTO v_order_id;

    -- 3. Create Teams
    FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(category_id UUID, team_name VARCHAR) LOOP
        INSERT INTO mrc.teams (order_id, category_id, team_name, qr_code_token)
        VALUES (v_order_id, v_item.category_id, v_item.team_name, encode(gen_random_bytes(16), 'hex'));
    END LOOP;

    RETURN jsonb_build_object(
        'order_id', v_order_id,
        'access_token', v_access_token,
        'total_amount', v_total,
        'expires_at', NOW() + INTERVAL '60 minutes'
    );
END;
$$ LANGUAGE plpgsql;
```

---

## 7. Security, Performance & NFR Specifications

1. **Security & Data Privacy:**
   * **Private Storage Buckets:** Seluruh berkas identitas dan pas foto disimpan di Supabase Storage privat `mrc-documents`. Akses pembacaan wajib menggunakan **Signed Read URL** dengan durasi *Time-To-Live (TTL)* maksimal 15 menit.
   * **Zero Guest Auth Tokens:** Access token portal dibuat menggunakan generator entropi tinggi (256-bit hex).
   * **Clickwrap Auditability:** Setiap consent disimpan bersama hash teks untuk membuktikan keabsahan persetujuan hukum di kemudian hari.
2. **Performance & Reliability:**
   * **Cloudflare Turnstile:** Dipanggang pada form checkout dan modal cek status tiket untuk mencegah serangan *bot submission*.
   * **Automated Expiry Cleanup:** Eksekusi `pg_cron` setiap 5 menit untuk memperbarui order yang melewati batas 60 menit dari status `PENDING` menjadi `EXPIRED`.
3. **SSO Integration Contract:**
   * Domain Cookie: `.robotik-pnp.com`.
   * Pengecekan otorisasi admin memanfaatkan middleware Next.js yang melakukan verifikasi JWT Supabase Auth dan pencocokan role pada tabel `mrc.admin_profiles`.

---

## 8. Implementation Roadmap (Phased Delivery Plan)

```
[ Phase 1: Core Portal & Setup ]  ──► [ Phase 2: Registration & Commerce ] ──► [ Phase 3: Match-Day Operations ]
• Cloudflare & Domain Setup            • Cart & Midtrans Integration            • Admin Check-in QR Scanner
• Database Schema `mrc` Migration      • Atomic Quota Function                  • PDF Presensi Generator
• Public Web & Rulebook PDF            • Consent Audit Log & Resend             • Export Data LPJ Admin
```
