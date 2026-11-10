# Minangkabau Robot Contest XI (MRC XI) — Documentation Index

Repositori dokumentasi teknis, arsitektur, dan operasional resmi untuk portal **Minangkabau Robot Contest XI (`mrc.robotik-pnp.com`)** yang diselenggarakan oleh **Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang**.

---

## 1. Navigasi Dokumen SDLC

Dokumentasi distrukturkan mengikuti tahapan rekayasa perangkat lunak standar (SDLC):

| Dokumen | Lokasi | Cakupan Utama |
| :--- | :--- | :--- |
| **BRD** | [`docs/01-business/BRD.md`](./01-business/BRD.md) | Kebutuhan bisnis, stakeholder, pemisahan entitas orang/tim, aturan H-14, kontrol akses venue & tiket tribun. |
| **PRD** | [`docs/PRD.md`](./PRD.md) | Spesifikasi produk, visi portal, roadmap fase 1 (portal publik & Hall of Fame) dan fase 2 (event-commerce). |
| **SRS** | [`docs/03-requirements/SRS.md`](./03-requirements/SRS.md) | Spesifikasi kebutuhan fungsional (FR) dan non-fungsional (NFR) terukur, acceptance criteria, dan matriks hak. |
| **SAD & ADR** | [`docs/04-architecture/SAD.md`](./04-architecture/SAD.md) | Arsitektur sistem Next.js 16 + Supabase 2, C4 container, data flow, dan keputusan arsitektur (ADR). |
| **Database Design & ERD** | [`docs/05-data/database-design.md`](./05-data/database-design.md) | Skema relasional PostgreSQL, normalisasi personil kanonik, penegakan integritas data, dan diagram ERD. |
| **Security & Compliance** | [`docs/07-security-compliance/security-compliance-plan.md`](./07-security-compliance/security-compliance-plan.md) | Model perlindungan token, RBAC, privasi data peserta (anak di bawah umur), sanitasi dokumen, dan audit log. |
| **Aturan & Penegakan** | [`docs/07-security-compliance/policies/participant-rules-and-enforcement.md`](./07-security-compliance/policies/participant-rules-and-enforcement.md) | Persetujuan rulebook berversi + OTP, consent wali, matriks pelanggaran, komite sanksi, dan keberatan. |
| **Referensi Hukum** | [`docs/07-security-compliance/legal/README.md`](./07-security-compliance/legal/README.md) | Salinan kerja UU PDP, PP PSTE, UU ITE, dan Permenkominfo beserta batas penggunaannya. |
| **Draf Syarat & Ketentuan** | [`docs/07-security-compliance/public/syarat-dan-ketentuan.md`](./07-security-compliance/public/syarat-dan-ketentuan.md) | Bahan naskah publik pendaftaran, pembayaran/refund, aturan, sanksi, keberatan, dan sengketa. |
| **Draf Kebijakan Privasi** | [`docs/07-security-compliance/public/kebijakan-privasi.md`](./07-security-compliance/public/kebijakan-privasi.md) | Bahan naskah publik UU PDP, data anak/wali, vendor, foto, hak data, retensi, dan keamanan. |
| **Design System** | [`DESIGN.md`](../DESIGN.md) | Sistem desain tunggal, palet warna Light-Mode Only, tipografi Plus Jakarta Sans, dan panduan komponen UI. |
| **Sitemap & IA** | [`docs/06-ui-ux/sitemap.md`](./06-ui-ux/sitemap.md) | Peta situs hierarkis publik, portal pembina, dan modul kasir OTS tribun penonton. |
| **User Flows** | [`docs/06-ui-ux/user-flows.md`](./06-ui-ux/user-flows.md) | Diagram alur checkout multi-tim, penguncian data H-14, check-in hybrid, dan loket tiket OTS. |
| **Wireframes** | [`docs/06-ui-ux/wireframes.md`](./06-ui-ux/wireframes.md) | Spesifikasi visual low-fidelity beranda, keranjang, portal berkas, meja check-in, dan kasir OTS. |
| **MTP / STP** | [`docs/09-testing/MTP-STP.md`](./09-testing/MTP-STP.md) | Master & System Test Plan: matriks uji kasus kritis, konkurensi kuota, dan UAT meja check-in. |
| **DTR / RTM** | [`docs/12-reports/DTR.md`](./12-reports/DTR.md) | Design Traceability Register / Requirements Traceability Matrix end-to-end (BRD -> SRS -> SAD -> DB -> UI -> Test). |
| **Engineering Tasks** | [`docs/TASK.md`](./TASK.md) | Work Breakdown Structure (WBS), status sprint, dan checklist task implementasi Fase 1 & Fase 2. |
| **Operator Training Plan** | [`docs/10-operations/operator-training-plan.md`](./10-operations/operator-training-plan.md) | Panduan pelatihan panitia meja registrasi, skenario simulasi perwakilan, exception H-14, dan SOP hari-H. |
| **Rulebook Resmi** | [`docs/rules-mrc-x/`](./rules-mrc-x/) | Arsip berkas PDF peraturan resmi kompetisi MRC X sebagai dasar acuan teknis MRC XI. |

---

## 2. Aturan Perubahan & Tata Kelola Dokumen

1. **Konsistensi Penamaan:** Seluruh dokumen wajib menggunakan nama resmi **"Minangkabau Robot Contest XI" (MRC XI)** dan penyelenggara **"Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang"**.
2. **Klausul Frozen Data (H-14):** Segala perubahan terhadap modul pendaftaran atau check-in wajib tunduk pada batasan pembekuan data pada H-14.
3. **Traceability:** Kebutuhan sistem (FR/NFR pada SRS) harus selalu dapat ditelusuri ke aturan bisnis (BRD) dan komponen tabel di Database Design.
