# Database Design & Entity Relationship Diagram (ERD)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `DBD-MRCXI-2027-001`

* **Target DBMS:** Supabase PostgreSQL 16 (Single Instance, Isolated `mrc` Custom Schema)

* **Referensi Specs:** `SAD-MRCXI-2027-001`, `API-MRCXI-2027-001`, `INT-MRCXI-2027-001`

## 1. Prinsip Efisiensi & Isolasionalisme Database

Untuk menjaga efisiensi penggunaan kuota komputasi CPU dan memori pada Supabase (Free Tier / General Purpose), perancangan basis data menerapkan 5 standar utama:

1. **Schema Isolation (`mrc`):** Seluruh objek basis data (tabel, fungsi, trigger, enum, dan views) diisolasi penuh di dalam schema `mrc` guna memisahkan lingkungan kompetisi dari tabel aplikasi organisasi UKM Robotik PNP.

2. **Kunci Primer UUID v4 & Sequential Nano ID:** UUID v4 digunakan untuk *portal token* publik agar kebal tebak (*anti-IDOR*), sementara *Order Code* dan *Team Code* menggunakan format terstruktur berbasis string singkat untuk meminimalkan beban memori index.

3. **Partial Indexing & Expression Indexes:** Indeks dibuat secara selektif (*partial indexes*) hanya untuk baris aktif (seperti transaksi status `PENDING` untuk cleanup reservasi kuota) dan *expression indexes* (seperti `lower(full_name)`) untuk *soft-matching* pendaftar tanpa melakukan *full table scan*.

4. **Mekanisme Atomik via PostgreSQL Stored Procedure (RPC):** Alokasi kuota dan *checkout multi-team* dieksekusi di dalam fungsi database berbasis `FOR UPDATE` untuk mencegah kondisi bentrokan (*race condition*) tanpa memerlukan *lock manager* di sisi backend Next.js.

5. **Keamanan RLS Berbasis Sesi SSO:** Hak akses *Back-Office* dikontrol via *Row Level Security* (RLS) dengan mencocokkan `auth.uid()` dari Supabase Auth terhadap role di tabel `mrc.admin_profiles`.

## 2. Entity Relationship Diagram (ERD)

```
erDiagram
    mrc_competition_editions ||--|{ mrc_categories : "memiliki"
    mrc_categories ||--|{ mrc_batch_configs : "dikonfigurasi"
    mrc_categories ||--|{ mrc_teams : "dikompetisikan"
    mrc_orders ||--|{ mrc_teams : "memuat"
    mrc_orders ||--|{ mrc_consent_logs : "dicatat"
    mrc_teams ||--|{ mrc_team_members : "memiliki"
    mrc_persons ||--|{ mrc_team_members : "ditugaskan"
    mrc_persons ||--o{ mrc_consent_logs : "menyetujui"
    mrc_teams ||--o{ mrc_disqualifications : "diberikan"
    mrc_admin_profiles ||--o{ mrc_audit_logs : "mencatat"

    mrc_competition_editions {
        uuid id PK
        string edition_code UK
        string name
        boolean is_active
        timestamp created_at
    }

    mrc_categories {
        varchar id PK
        uuid edition_id FK
        string name
        int min_age
        int max_age
        int max_members_per_team
    }

    mrc_batch_configs {
        uuid id PK
        varchar category_id FK
        int batch_number
        decimal price
        int quota_allocated
        int quota_reserved
        int quota_paid
        timestamp start_date
        timestamp end_date
    }

    mrc_orders {
        uuid id PK
        string order_code UK
        uuid portal_token UK
        string registrant_email
        string registrant_whatsapp
        enum_payment_method payment_method
        enum_order_status status
        decimal subtotal
        decimal service_fee
        decimal total_amount
        timestamp expires_at
        timestamp paid_at
    }

    mrc_teams {
        uuid id PK
        string team_code UK
        uuid order_id FK
        varchar category_id FK
        string team_name
        string institution
        enum_team_status status
        timestamp submitted_at
        timestamp verified_at
    }

    mrc_persons {
        uuid id PK
        string full_name
        string academic_title
        string whatsapp_normalized
        string email
        date birth_date
        string institution
        timestamp created_at
    }

    mrc_team_members {
        uuid id PK
        uuid team_id FK
        uuid person_id FK
        enum_member_role role
        timestamp attended_at
        timestamp badge_delivered_at
        string badge_received_by
    }

    mrc_admin_profiles {
        uuid user_id PK
        string full_name
        enum_admin_role role
        boolean is_active
    }

    mrc_consent_logs {
        uuid id PK
        uuid order_id FK
        uuid person_id FK
        string document_id
        string document_version
        timestamp accepted_at
        inet ip_address
        text user_agent
        string correlation_id
    }

    mrc_disqualifications {
        uuid id PK
        uuid team_id FK
        text reason
        string document_path
        uuid decided_by FK
        timestamp created_at
    }

    mrc_audit_logs {
        uuid id PK
        uuid actor_id FK
        string action
        string target_table
        uuid target_id
        jsonb old_data
        jsonb new_data
        text reason
        timestamp created_at
    }

```

## 3. Kamus Data & Spesifikasi Tabel (`mrc` Schema)

### 3.1 Custom ENUM Types

```
CREATE TYPE mrc.order_status AS ENUM (
    'PENDING',
    'PAID',
    'EXPIRED',
    'CANCELLED'
);

CREATE TYPE mrc.team_status AS ENUM (
    'DRAFT_BERKAS',
    'SUBMITTED',
    'VERIFIED',
    'REVISION_REQUIRED',
    'DISQUALIFIED'
);

CREATE TYPE mrc.member_role AS ENUM (
    'PEMBINA',
    'KETUA',
    'ANGGOTA'
);

CREATE TYPE mrc.admin_role AS ENUM (
    'SUPER_ADMIN',
    'VERIFICATOR',
    'CHECKIN_DESK'
);

CREATE TYPE mrc.payment_method AS ENUM (
    'qris',
    'gopay',
    'bca_va',
    'bni_va',
    'bri_va',
    'mandiri_va',
    'permata_va',
    'bsi_va',
    'cimb_va'
);

```

### 3.2 Tabel Konfigurasi & Event

#### `mrc.competition_editions`

Menyimpan master data edisi perlombaan MRC XI.

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `edition_code` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | Kode unik (misal: `MRC-2027`) | 
| `name` | `VARCHAR(100)` | `NOT NULL` | Nama edisi perlombaan | 
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT false` | Status edisi berjalan | 
| `data_freeze_at` | `TIMESTAMPTZ` | `NOT NULL` | Batas H-14 Data Freeze | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu pembuat | 

#### `mrc.categories`

Master kategori perlombaan (LF Junior, LF Umum, Sumobot, SoccerBot).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `VARCHAR(30)` | `PRIMARY KEY` | Slug unik (misal: `lf-junior`) | 
| `edition_id` | `UUID` | `NOT NULL, REFERENCES mrc.competition_editions(id)` | Foreign Key edisi | 
| `name` | `VARCHAR(100)` | `NOT NULL` | Nama resmi kategori | 
| `min_age_years` | `INT` | `NOT NULL, DEFAULT 0` | Usia minimal peserta | 
| `max_age_years` | `INT` | `NULL` | Usia maksimal (misal: 18 untuk LF Junior) | 
| `max_members_per_team` | `INT` | `NOT NULL, DEFAULT 3` | Kapasitas maksimal anggota tim | 
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status aktif | 

#### `mrc.batch_configs`

Menyimpan kuota bertahap (Batch 1 & Batch 2) dan harga pendaftaran.

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `category_id` | `VARCHAR(30)` | `NOT NULL, REFERENCES mrc.categories(id)` | Foreign Key Kategori | 
| `batch_number` | `INT` | `NOT NULL` | Nomor Batch (1 atau 2) | 
| `price` | `NUMERIC(12, 2)` | `NOT NULL, CHECK (price >= 0)` | Harga pendaftaran per tim | 
| `quota_allocated` | `INT` | `NOT NULL, CHECK (quota_allocated >= 0)` | Total alokasi kuota batch | 
| `quota_reserved` | `INT` | `NOT NULL, DEFAULT 0` | Kuota sedang dipesan (PENDING) | 
| `quota_paid` | `INT` | `NOT NULL, DEFAULT 0` | Kuota terisi (PAID) | 
| `start_date` | `TIMESTAMPTZ` | `NOT NULL` | Tanggal mulai batch | 
| `end_date` | `TIMESTAMPTZ` | `NOT NULL` | Tanggal berakhir batch | 

### 3.3 Tabel Transaksi & Keranjang

#### `mrc.orders`

Menyimpan transaksi pendaftaran multi-tim.

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key Internal | 
| `order_code` | `VARCHAR(40)` | `UNIQUE, NOT NULL` | Kode order publik (misal: `MRC11-20270215-XYZ12`) | 
| `portal_token` | `UUID` | `UNIQUE, NOT NULL, DEFAULT gen_random_uuid()` | Token rahasia portal mandiri | 
| `registrant_email` | `VARCHAR(255)` | `NOT NULL` | Email PJ / Pembina | 
| `registrant_whatsapp` | `VARCHAR(20)` | `NOT NULL` | WhatsApp ternormalisasi (`628...`) | 
| `payment_method` | `mrc.payment_method` | `NOT NULL` | Metode bayar Midtrans | 
| `status` | `mrc.order_status` | `NOT NULL, DEFAULT 'PENDING'` | Status transaksi | 
| `subtotal` | `NUMERIC(12, 2)` | `NOT NULL` | Total biaya pendaftaran tim | 
| `service_fee` | `NUMERIC(12, 2)` | `NOT NULL` | Biaya layanan Midtrans | 
| `total_amount` | `NUMERIC(12, 2)` | `NOT NULL` | Nominal akhir yang wajib dibayar | 
| `midtrans_transaction_id` | `VARCHAR(100)` | `NULL` | Transaction ID dari Midtrans | 
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Waktu kedaluwarsa reservasi (60 menit) | 
| `paid_at` | `TIMESTAMPTZ` | `NULL` | Waktu pembayaran terkonfirmasi | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu pembuatan | 

#### `mrc.teams`

Menyimpan entitas tim perlombaan.

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key Internal | 
| `team_code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | Kode tim unik (misal: `LFJ-001`) | 
| `order_id` | `UUID` | `NOT NULL, REFERENCES mrc.orders(id) ON DELETE CASCADE` | Relasi ke transaksi | 
| `category_id` | `VARCHAR(30)` | `NOT NULL, REFERENCES mrc.categories(id)` | Relasi ke kategori lomba | 
| `batch_config_id` | `UUID` | `NOT NULL, REFERENCES mrc.batch_configs(id)` | Relasi ke konfigurasi batch | 
| `team_name` | `VARCHAR(100)` | `NOT NULL` | Nama tim | 
| `institution` | `VARCHAR(150)` | `NOT NULL` | Nama sekolah / perguruan tinggi / umum | 
| `status` | `mrc.team_status` | `NOT NULL, DEFAULT 'DRAFT_BERKAS'` | Status kelengkapan berkas tim | 
| `rejection_reason` | `TEXT` | `NULL` | Catatan revisi berkas dari verifikator | 
| `submitted_at` | `TIMESTAMPTZ` | `NULL` | Tanggal pengajuan berkas | 
| `verified_at` | `TIMESTAMPTZ` | `NULL` | Tanggal berkas disetujui | 
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel pembaruan data | 

### 3.4 Tabel Identitas Personel & Penugasan

#### `mrc.persons`

Kanonikal data identitas fisik manusia (Deduplikasi Personel).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `full_name` | `VARCHAR(150)` | `NOT NULL` | Nama lengkap resmi tanpa gelar | 
| `academic_title` | `VARCHAR(50)` | `NULL` | Gelar akademik (khusus pembina) | 
| `whatsapp_normalized` | `VARCHAR(20)` | `NULL` | Format baku `628...` | 
| `email` | `VARCHAR(255)` | `NULL` | Email personel | 
| `birth_date` | `DATE` | `NULL` | Tanggal lahir (Wajib untuk peserta) | 
| `institution` | `VARCHAR(150)` | `NOT NULL` | Asal instansi | 
| `pass_photo_path` | `VARCHAR(500)` | `NULL` | Path relatif berkas foto di Supabase Storage | 
| `identity_card_path` | `VARCHAR(500)` | `NULL` | Path kartu pelajar/identitas LF Junior | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu pendaftaran | 

#### `mrc.team_members`

Penugasan personel ke dalam tim perlombaan (Relasi Multi-Team).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `team_id` | `UUID` | `NOT NULL, REFERENCES mrc.teams(id) ON DELETE CASCADE` | Relasi ke tim | 
| `person_id` | `UUID` | `NOT NULL, REFERENCES mrc.persons(id)` | Relasi ke data personel | 
| `role` | `mrc.member_role` | `NOT NULL` | Peran (PEMBINA, KETUA, ANGGOTA) | 
| `attended_at` | `TIMESTAMPTZ` | `NULL` | Stempel waktu scan kehadiran lokasi | 
| `badge_delivered_at` | `TIMESTAMPTZ` | `NULL` | Stempel waktu penyerahan kokarde | 
| `badge_received_by` | `VARCHAR(150)` | `NULL` | Nama penerima perwakilan kokarde | 

### 3.5 Tabel Tata Kelola, Legal & Administrasi

#### `mrc.admin_profiles`

Profil otorisasi administrator yang terikat ke Supabase Auth (`auth.users`).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `user_id` | `UUID` | `PRIMARY KEY, REFERENCES auth.users(id) ON DELETE CASCADE` | ID User dari Supabase Auth | 
| `full_name` | `VARCHAR(150)` | `NOT NULL` | Nama lengkap petugas | 
| `role` | `mrc.admin_role` | `NOT NULL` | Peran administrasi | 
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT true` | Status keaktifan akun | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu | 

#### `mrc.consent_logs`

Catatan bukti persetujuan legal & izin orang tua (Append-Only).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `order_id` | `UUID` | `NOT NULL, REFERENCES mrc.orders(id)` | Transaksi terkait | 
| `person_id` | `UUID` | `NULL, REFERENCES mrc.persons(id)` | Personel penanggung jawab / wali | 
| `document_id` | `VARCHAR(100)` | `NOT NULL` | ID Dokumen Aturan / Izin | 
| `document_version` | `VARCHAR(20)` | `NOT NULL` | Versi Rulebook (misal: `1.0`) | 
| `accepted_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu UTC saat centang aktif | 
| `ip_address` | `INET` | `NOT NULL` | Alamat IP penanda tangan | 
| `user_agent` | `TEXT` | `NOT NULL` | Informasi browser/perangkat | 
| `correlation_id` | `VARCHAR(100)` | `NOT NULL` | Identifier unik jejak transaksi | 

#### `mrc.disqualifications`

Pencatatan kasus diskualifikasi tim berdasarkan Berita Acara Digital.

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `team_id` | `UUID` | `NOT NULL, REFERENCES mrc.teams(id)` | Tim yang didiskualifikasi | 
| `reason` | `TEXT` | `NOT NULL` | Pertimbangan & alasan keputusan juri | 
| `document_path` | `VARCHAR(500)` | `NOT NULL` | Path file scan Berita Acara di Storage | 
| `decided_by` | `UUID` | `NOT NULL, REFERENCES mrc.admin_profiles(user_id)` | Administrator/Juri eksekutor | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu eksekusi | 

#### `mrc.audit_logs`

Catatan mutasi data sensitif & override Super Admin (Append-Only).

| Kolom | Tipe Data | Constraint | Deskripsi | 
| ----- | ----- | ----- | ----- | 
| `id` | `UUID` | `PRIMARY KEY, DEFAULT gen_random_uuid()` | Primary Key | 
| `actor_id` | `UUID` | `NULL, REFERENCES auth.users(id)` | User pencetus aksi | 
| `action` | `VARCHAR(100)` | `NOT NULL` | Jenis aksi (misal: `EMERGENCY_OVERRIDE_H14`) | 
| `target_table` | `VARCHAR(100)` | `NOT NULL` | Nama tabel yang diubah | 
| `target_id` | `UUID` | `NOT NULL` | ID baris yang diubah | 
| `old_data` | `JSONB` | `NULL` | Snapshot data sebelum diubah | 
| `new_data` | `JSONB` | `NULL` | Snapshot data sesudah diubah | 
| `reason` | `TEXT` | `NOT NULL` | Alasan perubahan data | 
| `created_at` | `TIMESTAMPTZ` | `NOT NULL, DEFAULT now()` | Stempel waktu | 

## 4. Strategi Indeksasi & Optimasi Query

Untuk mempercepat *lookup* API dan menekan beban CPU Supabase pada 500+ tim dan traffic tinggi hari-H, indeks berikut wajib diterapkan:

```
-- 1. Index Lookup Fast-Path
CREATE INDEX idx_orders_portal_token ON mrc.orders(portal_token);
CREATE INDEX idx_orders_order_code ON mrc.orders(order_code);
CREATE INDEX idx_teams_team_code ON mrc.teams(team_code);
CREATE INDEX idx_teams_order_id ON mrc.teams(order_id);

-- 2. Partial Index untuk Clean-up Reservasi Kuota yang Masih PENDING
CREATE INDEX idx_orders_pending_expiry 
ON mrc.orders(expires_at) 
WHERE status = 'PENDING';

-- 3. Expression Index untuk Soft-Matching Personel (Deduplikasi Tanpa Full Scan)
CREATE INDEX idx_persons_soft_matching 
ON mrc.persons(lower(full_name), birth_date, lower(institution));

CREATE INDEX idx_persons_whatsapp 
ON mrc.persons(whatsapp_normalized) 
WHERE whatsapp_normalized IS NOT NULL;

-- 4. Index Presensi Hari-H (Scan QR & List Queue)
CREATE INDEX idx_team_members_team_person 
ON mrc.team_members(team_id, person_id);

CREATE INDEX idx_team_members_attendance 
ON mrc.team_members(attended_at, badge_delivered_at);

```

## 5. PostgreSQL Stored Procedures, Functions & Triggers

### 5.1 Reservasi Kuota Atomik & Checkout (`mrc.fn_checkout_cart`)

Fungsi atomik untuk mengunci kuota menggunakan PostgreSQL `FOR UPDATE` guna mencegah kondisi bentrokan pendaftar (*overbooking*):

```
CREATE OR REPLACE FUNCTION mrc.fn_checkout_cart(
    p_registrant_email VARCHAR,
    p_registrant_wa VARCHAR,
    p_payment_method mrc.payment_method,
    p_teams JSONB, -- Array: [{"category_id": "lf-junior", "team_name": "Robo1", "institution": "SMA 1"}]
    p_subtotal NUMERIC,
    p_service_fee NUMERIC,
    p_total_amount NUMERIC,
    p_order_code VARCHAR
)
RETURNS TABLE (
    order_id UUID,
    order_code VARCHAR,
    portal_token UUID,
    expires_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_order_id UUID;
    v_portal_token UUID := gen_random_uuid();
    v_expires_at TIMESTAMPTZ := now() + INTERVAL '1 hour';
    v_team JSONB;
    v_cat_id VARCHAR;
    v_batch_id UUID;
    v_price NUMERIC;
    v_avail_quota INT;
    v_team_code VARCHAR;
BEGIN
    -- 1. Validasi Kuota untuk Setiap Tim di Keranjang dengan Rantai Kunci (FOR UPDATE)
    FOR v_team IN SELECT * FROM jsonb_array_elements(p_teams)
    LOOP
        v_cat_id := v_team->>'category_id';

        -- Cari Batch Aktif & Kunci Baris Konfigurasi Batch
        SELECT id, price, (quota_allocated - quota_reserved - quota_paid)
        INTO v_batch_id, v_price, v_avail_quota
        FROM mrc.batch_configs
        WHERE category_id = v_cat_id 
          AND now() BETWEEN start_date AND end_date
        ORDER BY batch_number ASC
        LIMIT 1
        FOR UPDATE;

        IF v_batch_id IS NULL THEN
            RAISE EXCEPTION 'Kategori % tidak memiliki batch pendaftaran aktif.', v_cat_id;
        END IF;

        IF v_avail_quota < 1 THEN
            RAISE EXCEPTION 'Kuota untuk kategori % telah habis.', v_cat_id;
        END IF;

        -- Increment Kuota Reservasi Sementara
        UPDATE mrc.batch_configs
        SET quota_reserved = quota_reserved + 1
        WHERE id = v_batch_id;
    END LOOP;

    -- 2. Buat Record Transaksi Order
    INSERT INTO mrc.orders (
        order_code, portal_token, registrant_email, registrant_whatsapp,
        payment_method, status, subtotal, service_fee, total_amount, expires_at
    ) VALUES (
        p_order_code, v_portal_token, p_registrant_email, p_registrant_wa,
        p_payment_method, 'PENDING', p_subtotal, p_service_fee, p_total_amount, v_expires_at
    )
    RETURNING id INTO v_order_id;

    -- 3. Inisiasi Record Tim Berstatus DRAFT_BERKAS
    FOR v_team IN SELECT * FROM jsonb_array_elements(p_teams)
    LOOP
        v_cat_id := v_team->>'category_id';
        
        SELECT id INTO v_batch_id FROM mrc.batch_configs
        WHERE category_id = v_cat_id AND now() BETWEEN start_date AND end_date
        LIMIT 1;

        v_team_code := UPPER(v_cat_id) || '-' || SUBSTRING(md5(random()::text) FROM 1 FOR 5);

        INSERT INTO mrc.teams (
            team_code, order_id, category_id, batch_config_id, team_name, institution, status
        ) VALUES (
            v_team_code, v_order_id, v_cat_id, v_batch_id, v_team->>'team_name', v_team->>'institution', 'DRAFT_BERKAS'
        );
    END LOOP;

    RETURN QUERY SELECT v_order_id, p_order_code, v_portal_token, v_expires_at;
END;
$$;

```

### 5.2 `pg_cron` Clean-up Reservasi Kedaluwarsa

Pembersihan otomatis transaksi `PENDING` yang telah melewati $60\text{ menit}$ tanpa konfirmasi Midtrans untuk mengembalikan reservasi kuota:

```
CREATE OR REPLACE FUNCTION mrc.fn_cleanup_expired_orders()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    r_order RECORD;
    r_team RECORD;
BEGIN
    FOR r_order IN 
        SELECT id FROM mrc.orders 
        WHERE status = 'PENDING' AND expires_at < now()
        FOR UPDATE SKIP LOCKED
    LOOP
        -- Kurangi Kuota Reservasi di Batch Config
        FOR r_team IN SELECT batch_config_id FROM mrc.teams WHERE order_id = r_order.id
        LOOP
            UPDATE mrc.batch_configs
            SET quota_reserved = GREATEST(0, quota_reserved - 1)
            WHERE id = r_team.batch_config_id;
        END LOOP;

        -- Update Status Order menjadi EXPIRED
        UPDATE mrc.orders SET status = 'EXPIRED' WHERE id = r_order.id;
    END LOOP;
END;
$$;

-- Registrasi Job di pg_cron Supabase (Berjalan Setiap 5 Menit)
SELECT cron.schedule(
    'mrc-cleanup-expired-reservations',
    '*/5 * * * *',
    'SELECT mrc.fn_cleanup_expired_orders();'
);

```

### 5.3 Rollover Kuota Batch 1 ke Batch 2 Otomatis

Di Pengaturan, Super Admin memasukkan total kuota kategori dan alokasi awal Batch 1. Alokasi awal Batch 2 dihitung dari selisih keduanya dan disimpan sebagai `quota_allocated` Batch 2. Total kuota kategori adalah jumlah alokasi kedua batch.

Setelah Batch 1 tutup, job `mrc-rollover-batch-quota` berjalan setiap menit selama Batch 2 belum berakhir. Fungsi mengunci baris kedua batch dan memindahkan slot bebas (`quota_allocated - quota_paid - quota_reserved`) untuk kategori dan edisi aktif. Slot dengan reservasi pembayaran tetap ditahan sampai dibayar atau dilepas oleh pembersihan reservasi. Jumlah alokasi kedua batch tetap sama dan tarif slot yang dialihkan mengikuti tarif Batch 2.

Implementasi dan jadwal job tersedia di [migrasi rollover kuota](../../supabase/migrations/20261129000100_schedule_batch_quota_rollover.sql).

### 5.4 Soft-delete edisi dan kategori

Kolom `deleted_at` menandai arsip pada `mrc.competition_editions`, `mrc.categories`, `mrc.batch_configs`, dan `mrc.teams`. Aksi Super Admin mengarsipkan anak dari edisi atau kategori dalam satu transaksi, menutup jalur reservasi, dan mencatat audit. Relasi tetap utuh agar order campuran, pembayaran, dan riwayat persetujuan dapat ditelusuri. [Migrasi edit dan soft-delete](../../supabase/migrations/20261129000200_edit_and_soft_delete_editions.sql)

### 5.5 Agenda acara per edisi

`mrc.event_agenda` merujuk `mrc.competition_editions` dan menyimpan bagian acara, judul, tanggal, jam, lokasi, catatan, status publikasi, dan waktu arsip. RLS membatasi akses publik ke agenda tayang dari edisi aktif. Mutasi memerlukan Super Admin dan mencatat audit dalam transaksi yang sama. Jadwal pendaftaran tetap berasal dari `mrc.batch_configs`. [Migrasi agenda](../../supabase/migrations/20261129000300_manage_event_schedule.sql)

## 6. Aturan Keamanan Row Level Security (RLS)

Seluruh tabel pada schema `mrc` diwajibkan mengaktifkan RLS (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`). Access Control membedakan akses publik/portal mandiri dengan administrator.

```
-- 1. Enable RLS di Seluruh Tabel Schema mrc
ALTER TABLE mrc.competition_editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.batch_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.consent_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.disqualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE mrc.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Policy Publik (Read Only untuk Katalog Kategori)
CREATE POLICY "Publik dapat membaca kategori aktif" 
ON mrc.categories FOR SELECT 
USING (is_active = true);

CREATE POLICY "Publik dapat membaca batch aktif" 
ON mrc.batch_configs FOR SELECT 
USING (true);

-- 3. Policy Akses Back-Office Panitia Berdasarkan Admin Profile
CREATE POLICY "Admin dapat mengakses seluruh data orders" 
ON mrc.orders FOR ALL 
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM mrc.admin_profiles 
        WHERE user_id = auth.uid() AND is_active = true
    )
);

CREATE POLICY "Admin dapat mengelola data tim" 
ON mrc.teams FOR ALL 
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM mrc.admin_profiles 
        WHERE user_id = auth.uid() AND is_active = true
    )
);

CREATE POLICY "Admin Checkin dapat mencatat kehadiran" 
ON mrc.team_members FOR UPDATE 
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM mrc.admin_profiles 
        WHERE user_id = auth.uid() 
          AND role IN ('SUPER_ADMIN', 'CHECKIN_DESK') 
          AND is_active = true
    )
);

-- 4. Audit Log & Consent Log Append-Only Protection (Dilarang UPDATE & DELETE)
CREATE POLICY "Audit logs append-only insert" 
ON mrc.audit_logs FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Consent logs append-only insert" 
ON mrc.consent_logs FOR INSERT 
TO anon, authenticated 
WITH CHECK (true);

```