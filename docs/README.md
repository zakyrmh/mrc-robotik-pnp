# Indeks Dokumentasi MRC XI

Dokumentasi ini mencakup kebutuhan bisnis, rancangan produk dan sistem, kebijakan penyelenggaraan, serta rencana implementasi **Minangkabau Robot Contest XI 2027** (`mrc.robotik-pnp.com`). MRC XI diselenggarakan oleh UKM Robotik Politeknik Negeri Padang.

## Peta dokumen

| Area | Dokumen | Isi |
| --- | --- | --- |
| Bisnis dan aturan lomba | [BRD](./01-business/BRD.md) | Tujuan bisnis, ruang lingkup, stakeholder, dan aturan penyelenggaraan MRC XI. |
|  | [Aturan Line Follower Digital Junior](./01-business/domain-rules/rule-line-follower-digital-junior.md) · [PDF resmi](./01-business/domain-rules/Rule%20Line%20Follower%20Digital%20JUNIOR%20MRC%20X%202026v1.1.pdf) | Ekstraksi aturan MRC X untuk kategori Junior. |
|  | [Aturan Line Follower Digital Umum](./01-business/domain-rules/rule-line-follower-digital-umum.md) · [PDF resmi](./01-business/domain-rules/Rule%20Line%20Follower%20Digital%20UMUM%20MRC%20X%202026v1.1.pdf) | Ekstraksi aturan MRC X untuk kategori Umum. |
|  | [Aturan Robot Soccer](./01-business/domain-rules/rule-robot-soccer.md) · [PDF resmi](./01-business/domain-rules/Rule%20Robot%20Soccer%20MRC%20X%202026.pdf) | Ekstraksi aturan Robot Soccer MRC X. |
|  | [Aturan Robot Sumo](./01-business/domain-rules/rule-robot-sumo.md) · [PDF resmi](./01-business/domain-rules/Rule%20Robot%20Sumo%20MRC%20X%202026.pdf) | Ekstraksi aturan Robot Sumo MRC X. |
| Kebutuhan | [PRD](./02-requirements/PRD.md) | Visi produk, alur pengguna, modul, dan ruang lingkup platform. |
|  | [SRS](./02-requirements/SRS.md) | Kebutuhan fungsional dan nonfungsional sistem. |
| Arsitektur | [SAD](./03-architecture/SAD.md) | Batas sistem, arsitektur, keputusan desain, dan deployment. |
|  | [Integrasi eksternal](./03-architecture/integrations.md) | Kontrak dan konfigurasi layanan eksternal yang direncanakan. |
|  | [Environment Supabase](./03-architecture/supabase-environment.md) | Konfigurasi lokal dan produksi, penggunaan client, dan uji koneksi. |
| Data | [Model basis data dan ERD](./04-data/database_design_erd.md) | Entitas, relasi, skema, dan aturan integritas data. |
| UI/UX | [Sitemap](./05-ui-ux/sitemap.md) | Struktur halaman dan navigasi produk. |
|  | [User flows](./05-ui-ux/user_flows.md) | Alur peserta, pembina, dan operasional panitia. |
|  | [Wireframes](./05-ui-ux/wireframes.md) | Rancangan antarmuka utama. |
|  | [Design system](../DESIGN.md) | Token visual dan pedoman komponen antarmuka. |
| Keamanan dan kepatuhan | [Rencana keamanan](./06-security-compliance/security-compliance-plan.md) | Kontrol keamanan dan model akses sistem. |
|  | [Checklist keamanan](./06-security-compliance/operations/security-compliance-checklist.md) · [Rencana audit log](./06-security-compliance/operations/audit_logging_plan.md) · [Tanggap insiden](./06-security-compliance/operations/incident-response-plan.md) | Pemeriksaan operasional keamanan dan penanganan insiden. |
|  | [Klasifikasi dan retensi data](./06-security-compliance/policies/data-classification-and-retention.md) · [Aturan peserta dan penegakan](./06-security-compliance/policies/participant-rules-and-enforcement.md) · [Register vendor](./06-security-compliance/policies/vendor-register.md) | Kebijakan data, aturan kompetisi, dan layanan pihak ketiga. |
|  | [Kebijakan privasi](./06-security-compliance/public/kebijakan-privasi.md) · [Syarat dan ketentuan](./06-security-compliance/public/syarat-dan-ketentuan.md) | Draf dokumen publik untuk peserta. |
|  | [Indeks referensi hukum](./06-security-compliance/legal/README.md) | Ringkasan dan referensi peraturan yang digunakan dalam rancangan. |
| Pengujian | [MTP/STP](./07-testing/MTP-STP.md) | Strategi, skenario, lingkungan, dan kriteria uji sistem. |
| Operasional | [Rencana pelatihan operator](./08-operations/operator-training-plan.md) | Pelatihan panitia dan prosedur meja registrasi hari-H. |
| Pelacakan | [DTR/RTM](./09-reports/DTR.md) | Pemetaan kebutuhan bisnis ke spesifikasi, desain, kontrol, dan pengujian. |
| Pelaksanaan | [TASK/WBS](./TASK.md) | Status tahap pengembangan dan daftar pekerjaan berikutnya. |

## Cara membaca dokumentasi

Gunakan BRD sebagai sumber aturan bisnis, PRD dan SRS untuk cakupan serta kebutuhan sistem, SAD dan dokumen data untuk rancangan teknis, lalu UI/UX, keamanan, pengujian, dan operasional untuk rincian pelaksanaan. DTR menghubungkan kebutuhan tersebut lintas dokumen; TASK mencatat progres implementasi.

Sistem autentikasi admin mengikuti sistem SSO organisasi di `robotik-pnp.com`. MRC tidak menyediakan halaman atau penyimpanan kredensial login sendiri; integrasi akses dan pemetaan role MRC tetap menjadi pekerjaan implementasi.
