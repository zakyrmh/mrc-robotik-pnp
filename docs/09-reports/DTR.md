# Design Traceability Register (DTR) / Requirements Traceability Matrix (RTM)

## Minangkabau Robot Contest XI (MRC XI)

* **Dokumen ID:** `DTR-MRCXI-2027-001`
* **Status Dokumen:** Terverifikasi & Fully Aligned
* **Tujuan:** Menjamin seluruh kebutuhan bisnis (BRD) tertelusuri secara utuh ke spesifikasi sistem (SRS), arsitektur (SAD), skema data (`mrc` schema), antarmuka (DESIGN/UI-UX), keamanan/kepatuhan hukum, dan kasus uji (MTP/STP).

---

## 1. Matriks Penelusuran Kebutuhan (End-to-End Traceability Matrix)

| Aturan Bisnis (BRD) | Spesifikasi Sistem (SRS) | Keputusan Arsitektur (SAD) | Entitas Basis Data (`mrc.*`) | Komponen Antarmuka (UI/UX) | Dokumen Keamanan & Legal | Kasus Uji Verifikasi (MTP/STP) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BR-01: Batas Beku Data H-14** | `FR-FRZ-001`, `FR-FRZ-002` | `ADR-02: Hard Data Freeze H-14` | `mrc.orders.data_frozen_at`, trigger penguncian mutasi mandiri | UI Portal terkunci (*Lock Banner*), Modal Emergency Change Request | `SEC-MRCXI-2027-001`, `public/syarat-dan-ketentuan.md` | `TC-FRZ-001`, `TC-FRZ-002`, `TC-FRZ-003` |
| **BR-02: Kredensial Tunggal Personel** | `FR-REG-004` | `ADR-01: Canonical Person Identity` | `mrc.persons`, `mrc.team_members` (relasi N:1) | Pratinjau live nama sertifikat/kokarde, alert personil terdeteksi duplikat | `POL-RET-MRCXI-2027-001` (UU PDP) | `TC-PER-001`, `TC-PER-003` |
| **BR-03: Sertifikat Pembimbing & Rekap Konsumsi** | `FR-REG-004` | `ADR-01: Canonical Person Identity` | `mrc.team_members` (`role = 'ADVISOR'`), `mrc.persons` | Halaman ringkasan portal pembina, generator cetak PDF sertifikat & rekap LO | `POL-RET-MRCXI-2027-001` | `TC-PER-001` |
| **BR-04: Peserta Multi-Kategori & Bentrok Jadwal** | `FR-REG-005` | `ADR-01: Canonical Person Identity` | `mrc.team_members.schedule_clash_acknowledged` | Modal peringatan benturan jadwal & checkbox persetujuan wajib | `public/syarat-dan-ketentuan.md` | `TC-PER-002` |
| **BR-05: Event-Commerce Cart & Midtrans Core API** | `FR-PAY-001` s.d. `FR-PAY-006` | `ADR-07: Payment Engine & Dynamic Fees`, `ADR-08: Batch Quota Rollover` | `mrc.orders`, `mrc.order_items`, `mrc.categories`, `mrc.fn_checkout_cart` | Dynamic Cart Counter, Checkout Drawer, Rincian Breakdown Biaya Midtrans | `SEC-MRCXI-2027-001`, `policies/vendor-register.md` | `TC-QTA-001`, `TC-QTA-002`, `TC-QTA-003`, `TC-QTA-004` |
| **BR-06: Presensi Hybrid Hari-H (2 Hari Lomba)** | `FR-CHK-001` s.d. `FR-CHK-005` | `ADR-03: Hybrid Event-Day Registration` | `mrc.member_checkins`, `mrc.checkin_physical_sheets` | `/admin/checkin` (viewport scanner, toggle status perwakilan & penempelan stiker) | `operations/operator-training-plan.md`, `ops-aud-mrcxi.md` | `TC-CHK-001`, `TC-CHK-002`, `TC-CHK-003`, `TC-CHK-004` |
| **BR-07: Persetujuan Aturan Berbukti (Active Consent)** | `FR-CNS-001` s.d. `FR-CNS-004` | `ADR-05: Active Consent & Legal Audit Trail` | `mrc.consent_logs` (SHA-256 hash, IP, User-Agent, Timestamp UTC) | Active Checkbox Granular, modal pernyataan izin wali (peserta < 19 th) | `LEG-UU12024-MRCXI-001`, `public/kebijakan-privasi.md` | `TC-CNS-001`, `TC-CNS-002`, `TC-CNS-003` |
| **BR-08: Perubahan Material Rulebook** | `FR-CNS-005` | `ADR-05: Active Consent & Legal Audit Trail` | File PDF versi baru di storage publik, log rilis | Banner rilis PDF Rulebook baru di portal & landing page | `POL-ENF-MRCXI-2027-001` | `TC-CNS-004` |
| **BR-09: Sanksi, Diskualifikasi & Berita Acara** | `FR-ENF-001` s.d. `FR-ENF-003` | `ADR-05: Active Consent & Legal Audit Trail` | Status `mrc.teams.status = 'DISQUALIFIED'`, `mrc-documents` bucket | Modal aksi diskualifikasi admin & form pengunggahan PDF Berita Acara Juri | `POL-ENF-MRCXI-2027-001`, `ops-aud-mrcxi.md` | `TC-ENF-001`, `TC-ENF-002` |
| **BR-10: Cross-Subdomain SSO & RBAC Admin** | `FR-SEC-001`, `FR-SEC-002` | `ADR-06: Schema Isolation & Cookie Session SSO` | `mrc.admin_profiles`, Auth SSO `robotik-pnp.com` | Interface Admin khusus role (`admin_verifikator`, `admin_checkin`, `super_admin`) | `SEC-MRCXI-2027-001`, `policies/vendor-register.md` | Security Audit & Release Gate |
| **BR-11: Edge Compute & Heavy Compute Handover** | `NFR-PERF-001`, `NFR-PERF-002` | `ADR-09: Edge Runtime Architecture & Client Compute` | Storage Signed URLs (`mrc-documents`) | Web-Worker Client Compressor, Client PDF Generator, In-App Browser Modal | `SEC-MRCXI-2027-001` | `TC-FRZ-001`, Load Testing |
| **BR-12: Pelindungan Data, Storage Privasi & Opt-Out** | `FR-PRIV-001`, `FR-PRIV-002` | `ADR-06: Schema Isolation & Private Storage` | Storage Bucket Privat `mrc-documents` (Signed URL 2 menit) | Portal Mandiri, Toggle Keberatan Promosi (*Opt-Out*) | `LEG-UU12024-MRCXI-001`, `public/kebijakan-privasi.md` | `TC-FRZ-001`, `TC-CHK-001` |
| **BR-13: Zonasi Gedung PKM & Tiket Penonton (OTS)** | Out-of-Scope App (Operasional Venue) | `ADR-04: Audience Access via SOP Venue` | N/A (Penjualan Tiket Fisik & Paket Merch di Loket OTS) | N/A (Verifikasi Manual Tiket Fisik oleh Tim Keamanan di Tangga Tribun) | `POL-ENF-MRCXI-2027-001`, `operations/operator-training-plan.md` | `TC-TCK-001`, `TC-TCK-002` (Simulasi SOP) |

---

## 2. Status Penyelarasan Dokumen SDLC (SDLC Document Alignment Status)

| Fase SDLC | Dokumen Terkait | Path File | Status Penyelarasan |
| :--- | :--- | :--- | :--- |
| **1. Business Initiation** | Business Requirements Document (BRD) | `docs/01-business/BRD.md` | **Aligned** (Aturan H-14, Canonical Person, Zonasi Gedung PKM, & Opt-Out PDP) |
| **2. Product Definition** | Product Requirement Document (PRD) | `docs/PRD.md` | **Aligned** (Pemisahan Fase 1 Hall of Fame & Fase 2 Event-Commerce Multi-Team) |
| **3. System Requirements** | System Requirements Specification (SRS) | `docs/03-requirements/SRS.md` | **Aligned** (Kebutuhan Fungsional & Non-Fungsional Edge Runtime) |
| **4. Architecture Design** | System Architecture Document (SAD) | `docs/04-architecture/SAD.md` | **Aligned** (9 ADR Inti: OpenNext Workers, Schema `mrc`, Dynamic Fee Midtrans, Client Compute) |
| **5. API Specification** | API & Webhook Specifications | `docs/04-architecture/api-spec.md` | **Aligned** (Endpoint Core API Midtrans, Turnstile, Upload Signed URL, Realtime Checkin) |
| **6. Integration Matrix** | External Services Matrix | `docs/04-architecture/integrations.md` | **Aligned** (Cloudflare, Supabase, Midtrans Core API, Resend, Upstash, SSO Domain) |
| **7. Data Engineering** | Database Schema Specification | `docs/05-data/database-design.md` | **Aligned** (Skema `mrc.*`, `mrc.consent_logs`, `mrc.fn_checkout_cart`, Trigger H-14) |
| **8. UI/UX Specification** | User Interface Design & Sitemap | `DESIGN.md`, `docs/06-ui-ux/sitemap.md` | **Aligned** (Light Mode Only, Plus Jakarta Sans, Dynamic Cart, Status Badges) |
| **9. Security & Compliance** | Security Compliance Plan | `security-compliance-plan.md` | **Aligned** (Signed URL 2 menit, Active Consent SHA-256, WAF Anti-Enumeration) |
| **10. Legal & Public Policy** | UU PDP & ITE Reference, Syarat/Privasi | `legal/uu-1-2024.md`, `public/kebijakan-privasi.md` | **Aligned** (Persetujuan Wali < 19 th, Active Checkbox, Vendor Register, SOP Opt-Out) |
| **11. Testing & QA** | Master & System Test Plan | `testing/master-test-plan.md` | **Aligned** (Matriks TC-PER, TC-FRZ, TC-QTA, TC-CHK, TC-CNS, TC-ENF) |
| **12. Operation Readiness** | Operator Training Plan | `operations/operator-training-plan.md` | **Aligned** (Simulasi Meja Registrasi Ulang, SOP Opt-Out Stiker Merah, Fallback Paper Sheet) |
| **13. Official Rules Archive**| Extract Rulebook Official | `docs/rules-mrc-x/` | **Aligned** (4 Berkas Rulebook PDF resmi telah diekstrak dan diselaraskan) |