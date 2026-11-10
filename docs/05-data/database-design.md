# Database Design & Entity Relationship Diagram (ERD)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `DBD-MRCXI-2027-001`
- **Engine Basis Data:** PostgreSQL 16 (Supabase 2 — Project Terpisah & Bersih / *Isolated Clean-Slate*)
- **Ekstensi Wajib:** `uuid-ossp`, `pg_trgm`, `pg_cron`

> **Penting (Prinsip Isolasi Database):** Sesuai `ADR-06`, database ini dieksekusi pada instance project Supabase yang **terpisah penuh** dari database website inti organisasi UKM Robotik PNP. Seluruh DDL di bawah ini diterapkan pada database baru yang steril dari tabel keorganisasian untuk menjamin isolasi beban, kepatuhan retensi data UU PDP, dan pembatasan akses panitia lomba.

---

## 1. Diagram Relasi Entitas (Logical ERD)

```
[ orders ] (1 Transaksi Checkout Pembina)
  ├── 1 : N ──< [ teams ] (Tim per Kategori Lomba)
  │               ├── N : 1 ──> [ categories ]
  │               └── 1 : N ──< [ team_members ] (Penugasan Peran)
  │                               ├── N : 1 ──> [ persons ] (Identitas Kanonik)
  │                               └── 1 : 1 ──< [ member_checkins ]
  │
  └── 1 : N ──< [ audience_tickets ] (Tiket Tribun & Merchandise)

[ persons ] (Data Induk Orang Bersih / Canonical)
  ├── id (PK, UUID)
  ├── full_name_official (VARCHAR)
  ├── academic_prefix / academic_suffix (Gelar Pembina)
  ├── identity_number (NISN / NIM / NIK)
  └── photo_url (Storage Path)

[ legal_documents ] (Dokumen aturan immutable per versi)
  └── 1 : N ──< [ consent_records ] (Bukti PJ/Wali per order/person)

[ violation_reports ]
  └── 1 : 1 ──< [ enforcement_decisions ]
                    └── 1 : N ──< [ decision_appeals ]

[ member_checkins ] (Presensi Hari-H per Personil)
  ├── person_id & team_id
  ├── attendance_status ('PRESENT', 'ABSENT')
  ├── badge_delivered (BOOLEAN)
  ├── delivered_to_representative ('SELF', 'LEADER', 'ADVISOR')
  └── attended_at (TIMESTAMPTZ)

[ checkin_physical_sheets ] (Arsip Pindaian Tanda Tangan Fisik LPJ)
  ├── desk_session_id
  ├── category_id
  ├── scanned_sheet_url
  └── uploaded_at
```

---

## 2. Definisi Skema Tabel Inti (DDL)

```sql
-- 1. Master Kategori Lomba
CREATE TABLE public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    registration_fee NUMERIC(12, 2) NOT NULL DEFAULT 0,
    max_quota INT NOT NULL DEFAULT 32,
    current_reserved_quota INT NOT NULL DEFAULT 0,
    current_paid_quota INT NOT NULL DEFAULT 0,
    min_members INT NOT NULL DEFAULT 2,
    max_members INT NOT NULL DEFAULT 3,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Transaksi Order / Checkout Kolektif
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code VARCHAR(30) UNIQUE NOT NULL,
    access_token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    registrant_name VARCHAR(150) NOT NULL,
    registrant_email VARCHAR(150) NOT NULL,
    registrant_phone VARCHAR(25) NOT NULL,
    institution_name VARCHAR(200) NOT NULL,
    total_amount NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (payment_status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
    payment_method VARCHAR(50),
    midtrans_transaction_id VARCHAR(100),
    snap_token VARCHAR(255),
    expires_at TIMESTAMPTZ NOT NULL, -- now() + interval '1 hour'
    paid_at TIMESTAMPTZ,
    data_frozen_at TIMESTAMPTZ,      -- Ditandai saat batas H-14 tercapai
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Identitas Personel Kanonik (Canonical Person Deduplication)
CREATE TABLE public.persons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name_official VARCHAR(150) NOT NULL,
    academic_prefix VARCHAR(30),             -- Gelar depan (misal: Dr., Ir.)
    academic_suffix VARCHAR(50),             -- Gelar belakang (misal: S.Pd., M.T.)
    identity_type VARCHAR(20) NOT NULL       -- 'NISN', 'NIM', 'NIK', 'KTP'
        CHECK (identity_type IN ('NISN', 'NIM', 'NIK', 'KTP', 'PASSPORT')),
    identity_number VARCHAR(100) NOT NULL,   -- Nomor resmi identitas
    photo_url TEXT,                          -- Pas foto resmi di mrc-documents
    identity_card_url TEXT,                  -- Foto kartu pelajar/KTM
    normalized_name VARCHAR(150) NOT NULL,   -- Index pencocokan duplikat
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(identity_type, identity_number)
);

-- 4. Tim Peserta per Kategori Lomba
CREATE TABLE public.teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    team_name VARCHAR(100) NOT NULL,
    team_status VARCHAR(30) NOT NULL DEFAULT 'DRAFT_BERKAS'
        CHECK (team_status IN ('DRAFT_BERKAS', 'SUBMITTED', 'REVISION_REQUIRED', 'VERIFIED', 'DISQUALIFIED')),
    revision_notes TEXT,
    qr_checkin_code VARCHAR(100) UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Penugasan Personel ke Tim (Team Members)
CREATE TABLE public.team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES public.persons(id) ON DELETE RESTRICT,
    role VARCHAR(20) NOT NULL CHECK (role IN ('LEADER', 'MEMBER', 'ADVISOR')),
    schedule_clash_acknowledged BOOLEAN NOT NULL DEFAULT false, -- Persetujuan benturan jadwal
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(team_id, person_id)
);

-- 6. Presensi Hari-H per Personel (Hybrid Check-in)
CREATE TABLE public.member_checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_member_id UUID NOT NULL REFERENCES public.team_members(id) ON DELETE RESTRICT UNIQUE,
    is_present BOOLEAN NOT NULL DEFAULT false,
    present_at TIMESTAMPTZ,
    badge_delivered BOOLEAN NOT NULL DEFAULT false,
    delivered_to_type VARCHAR(20) CHECK (delivered_to_type IN ('SELF', 'LEADER', 'ADVISOR')),
    recipient_name VARCHAR(150),
    checked_in_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. Tiket Penonton Tribun + Merchandise
CREATE TABLE public.audience_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_code VARCHAR(50) UNIQUE NOT NULL,
    buyer_name VARCHAR(150) NOT NULL,
    buyer_phone VARCHAR(25) NOT NULL,
    buyer_email VARCHAR(150),
    order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
    is_checked_in BOOLEAN NOT NULL DEFAULT false,
    checked_in_at TIMESTAMPTZ,
    merchandise_delivered BOOLEAN NOT NULL DEFAULT false,
    merchandise_delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Arsip Lembar Tanda Tangan Fisik LPJ (Global per Meja Registrasi, Tanpa Sekat Kategori)
CREATE TABLE public.checkin_physical_sheets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sheet_code VARCHAR(50) UNIQUE NOT NULL, -- e.g. 'MRCXI-SHEET-MEJA1-BATCH01'
    category_id UUID REFERENCES public.categories(id), -- Nullable: lembar disusun fleksibel lintas kategori
    desk_name VARCHAR(50) NOT NULL,
    scanned_file_url TEXT NOT NULL,
    verified_by UUID NOT NULL REFERENCES auth.users(id),
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. Dokumen Legal/Rulebook Berversi (baris published tidak boleh diubah)
CREATE TABLE public.legal_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_key VARCHAR(100) NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
    version VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    document_type VARCHAR(30) NOT NULL
        CHECK (document_type IN ('TERMS', 'PRIVACY', 'RULEBOOK', 'CODE_OF_CONDUCT', 'REFUND', 'ENFORCEMENT')),
    content_url TEXT NOT NULL,
    checksum_sha256 CHAR(64) NOT NULL,
    change_type VARCHAR(20) NOT NULL CHECK (change_type IN ('INITIAL', 'MINOR', 'MATERIAL')),
    effective_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ NOT NULL,
    supersedes_id UUID REFERENCES public.legal_documents(id) ON DELETE RESTRICT,
    UNIQUE(document_key, version)
);

-- 10. Bukti Persetujuan Append-Only (nilai OTP/token tidak disimpan)
CREATE TABLE public.consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
    person_id UUID REFERENCES public.persons(id) ON DELETE RESTRICT,
    legal_document_id UUID NOT NULL REFERENCES public.legal_documents(id) ON DELETE RESTRICT,
    actor_type VARCHAR(20) NOT NULL CHECK (actor_type IN ('REGISTRANT', 'PARENT_GUARDIAN')),
    actor_name VARCHAR(150) NOT NULL,
    contact_masked VARCHAR(150) NOT NULL,
    authority_declared BOOLEAN NOT NULL,
    comprehension_passed BOOLEAN NOT NULL,
    otp_channel VARCHAR(20) NOT NULL CHECK (otp_channel IN ('EMAIL', 'WHATSAPP')),
    otp_verified_at TIMESTAMPTZ NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT NOT NULL,
    correlation_id UUID NOT NULL,
    consented_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    revoked_at TIMESTAMPTZ
);

-- 11. Laporan Pelanggaran dan Putusan (lampiran bukti berada di bucket private)
CREATE TABLE public.violation_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE RESTRICT,
    legal_document_id UUID NOT NULL REFERENCES public.legal_documents(id) ON DELETE RESTRICT,
    clause_reference VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('ADMINISTRATIVE', 'MINOR', 'MAJOR', 'INTEGRITY')),
    occurred_at TIMESTAMPTZ NOT NULL,
    location VARCHAR(150),
    narrative TEXT NOT NULL,
    reported_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.enforcement_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    violation_report_id UUID NOT NULL UNIQUE REFERENCES public.violation_reports(id) ON DELETE RESTRICT,
    decision_type VARCHAR(30) NOT NULL CHECK (decision_type IN ('NO_VIOLATION', 'WARNING', 'REMEDIATION', 'POINT_OR_ROUND_PENALTY', 'ACCESS_REMOVAL', 'DISQUALIFICATION', 'RESULT_REVOCATION')),
    findings TEXT NOT NULL,
    reasoning TEXT NOT NULL,
    effective_at TIMESTAMPTZ NOT NULL,
    appeal_deadline TIMESTAMPTZ NOT NULL,
    decided_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE public.enforcement_decision_members (
    decision_id UUID NOT NULL REFERENCES public.enforcement_decisions(id) ON DELETE RESTRICT,
    admin_id UUID NOT NULL REFERENCES auth.users(id),
    committee_role VARCHAR(50) NOT NULL,
    vote VARCHAR(10) NOT NULL CHECK (vote IN ('APPROVE', 'REJECT', 'ABSTAIN')),
    conflict_declared BOOLEAN NOT NULL DEFAULT false,
    PRIMARY KEY (decision_id, admin_id)
);

CREATE TABLE public.decision_appeals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    decision_id UUID NOT NULL REFERENCES public.enforcement_decisions(id) ON DELETE RESTRICT,
    submitted_reason TEXT NOT NULL,
    evidence_summary TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    review_result VARCHAR(20) CHECK (review_result IN ('UPHELD', 'AMENDED', 'REVERSED')),
    review_reasoning TEXT,
    reviewed_at TIMESTAMPTZ
);

-- 12. Indeks Performa & Pencarian Trigram Hari-H
CREATE INDEX idx_persons_trgm ON public.persons USING gin (full_name_official gin_trgm_ops);
CREATE INDEX idx_teams_trgm ON public.teams USING gin (team_name gin_trgm_ops);
CREATE INDEX idx_orders_code ON public.orders(order_code);
CREATE INDEX idx_orders_token ON public.orders(access_token);
```

`legal_documents` yang telah dipublikasikan, `consent_records`, laporan, putusan, anggota komite, dan keberatan bersifat append-only bagi role aplikasi. Sanksi berat tidak boleh diterapkan oleh RPC finalisasi bila anggota komite aktif kurang dari tiga atau seluruh peninjau keberatan identik dengan komite pertama. Bukti file disimpan di bucket private; tabel hanya menyimpan path dan metadata aman.
