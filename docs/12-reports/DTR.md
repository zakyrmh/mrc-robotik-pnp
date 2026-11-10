# Design Traceability Register (DTR) / Requirements Traceability Matrix (RTM)
## Minangkabau Robot Contest XI (MRC XI)

- **Dokumen ID:** `DTR-MRCXI-2027-001`
- **Tujuan:** Menjamin seluruh kebutuhan bisnis (BRD) tertelusuri secara utuh ke spesifikasi teknis (SRS), arsitektur (SAD), skema data (Database), antarmuka (DESIGN), dan kasus uji (MTP/STP).

---

## 1. Matriks Penelusuran Kebutuhan (End-to-End Traceability Matrix)

| Aturan Bisnis (BRD) | Spesifikasi Sistem (SRS) | Keputusan Arsitektur (SAD) | Entitas Basis Data | Komponen Antarmuka (DESIGN.md) | Kasus Uji Verifikasi (MTP/STP) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BR-01: Batas Beku Data H-14** | `FR-FRZ-001`, `FR-FRZ-002` | `ADR-02: Hard Data Freeze H-14` | `orders.data_frozen_at`, trigger penguncian update | UI Portal terkunci (*Lock Banner*), Modal Emergency Change Request | `TC-FRZ-001`, `TC-FRZ-002`, `TC-FRZ-003` |
| **BR-02: Kredensial Tunggal Personel** | `FR-REG-004` | `ADR-01: Canonical Person Identity` | `public.persons`, `public.team_members` (relasi N:1) | Pratinjau live nama sertifikat/kokarde, modal konfirmasi personil duplikat | `TC-PER-001`, `TC-PER-003` |
| **BR-03: Sertifikat Pembimbing Tunggal** | `FR-REG-004` | `ADR-01: Canonical Person Identity` | `team_members.role = 'ADVISOR'` | Halaman ringkasan portal pembina, modul cetak sertifikat tunggal | `TC-PER-001` |
| **BR-04: Peserta Multi-Kategori & Risiko Bentrok** | `FR-REG-005` | `ADR-01: Canonical Person Identity` | `team_members.schedule_clash_acknowledged` | Modal peringatan benturan jadwal & checkbox persetujuan wajib | `TC-PER-002` |
| **BR-05: Zonasi Akses & Tiket Tribun** | `FR-TCK-001`, `FR-TCK-002` | `ADR-04: Audience Access via Paket Tiket` | `public.audience_tickets` | Checkout tiket penonton, scanner tiket tribun atas | `TC-TCK-001`, `TC-TCK-002` |
| **BR-06: Validasi LPJ Hybrid Hari-H** | `FR-CHK-001` s.d. `FR-CHK-005` | `ADR-03: Hybrid Event-Day Registration` | `member_checkins`, `checkin_physical_sheets` | `/admin/checkin` (viewport scanner + checklist serah terima per personil) | `TC-CHK-001`, `TC-CHK-002`, `TC-CHK-003`, `TC-CHK-004` |
| **BR-07: Persetujuan Aturan Berbukti** | `FR-CNS-001` s.d. `FR-CNS-004` | `ADR-05: Versioned Consent & Due Process` | `legal_documents`, `consent_records` | Ringkasan wajib baca, checkbox granular, OTP PJ/wali | `TC-CNS-001`, `TC-CNS-002`, `TC-CNS-003` |
| **BR-08: Perubahan Material** | `FR-CNS-005` | `ADR-05: Versioned Consent & Due Process` | `legal_documents.supersedes_id`, `change_type` | Banner perubahan dan alur persetujuan ulang | `TC-CNS-003`, `TC-CNS-004` |
| **BR-09: Due Process Sanksi** | `FR-ENF-001` s.d. `FR-ENF-003` | `ADR-05: Versioned Consent & Due Process` | `violation_reports`, `enforcement_decisions`, `enforcement_decision_members`, `decision_appeals` | Laporan bukti, panel komite, putusan dan formulir keberatan | `TC-ENF-001`, `TC-ENF-002`, `TC-ENF-003` |

---

## 2. Status Penyelarasan Dokumen SDLC

| Fase SDLC | Dokumen Terkait | Status Penyelarasan |
| :--- | :--- | :--- |
| **1. Business Initiation** | [`docs/01-business/BRD.md`](../01-business/BRD.md) | **Aligned** (Memuat aturan H-14, Canonical Person, dan Zonasi Gedung PKM) |
| **2. Product Definition** | [`docs/PRD.md`](../PRD.md) | **Aligned** (Pemisahan Fase 1 Portal/Hall of Fame dan Fase 2 Event-Commerce) |
| **3. System Requirements** | [`docs/03-requirements/SRS.md`](../03-requirements/SRS.md) | **Aligned** (Kebutuhan fungsional dan non-fungsional terukur) |
| **4. Architecture Design** | [`docs/04-architecture/SAD.md`](../04-architecture/SAD.md) | **Aligned** (C4 Container View dan 6 ADR inti terkunci, termasuk ADR-06 Isolasi Supabase) |
| **5. Data Engineering** | [`docs/05-data/database-design.md`](../05-data/database-design.md) | **Aligned** (Skema DDL ternormalisasi untuk personil kanonik dan arsip lembar tanda tangan) |
| **6. User Interface** | [`DESIGN.md`](../../DESIGN.md) | **Aligned** (Light Mode Only, Plus Jakarta Sans, pemetaan status operasional) |
| **7. Security & Compliance** | [`docs/07-security-compliance/security-compliance-plan.md`](../07-security-compliance/security-compliance-plan.md) | **Aligned** (UU PDP/data anak, persetujuan OTP, aturan berversi, RBAC, audit, dan due process) |
| **8. Testing & QA** | [`docs/09-testing/MTP-STP.md`](../09-testing/MTP-STP.md) | **Aligned** (Matriks TC-PER, TC-FRZ, TC-QTA, TC-CHK, TC-TCK, TC-CNS, TC-ENF) |
| **9. Operation Readiness** | [`docs/10-operations/operator-training-plan.md`](../10-operations/operator-training-plan.md) | **Aligned** (Simulasi meja check-in, perwakilan kokarde, dan offline fallback) |
| **10. Official Rules Archive**| [`docs/rules-mrc-x/`](../rules-mrc-x/) | **Aligned** (4 Berkas PDF resmi telah diekstrak ke format Markdown) |
