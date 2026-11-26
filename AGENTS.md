<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Proyek dan alur kerja

Repositori ini berisi situs dan back-office Minangkabau Robot Contest XI 2027 milik UKM Robotik Politeknik Negeri Padang. Aplikasi memakai Next.js App Router, TypeScript, Tailwind CSS v4, dan pnpm. Rute berada di `app/`, komponen di `components/`, data statis dan simulasi di `data/`, serta logika bersama di `lib/`. Periksa dependensi dan skrip di [`package.json`](package.json).

1. Mulai dari [indeks dokumentasi](docs/README.md) dan [checklist implementasi](docs/TASK.md). Cocokkan keadaan fitur dengan rute dan kode yang tersedia.
2. Baca dokumen yang mengatur perubahan sebelum mengedit kode. Jika dokumen memberi keputusan berbeda, catat perbedaannya dan rujuk dokumen pemilik keputusan untuk area tersebut.
3. Jalankan `pnpm run typecheck`, `pnpm run lint`, dan `pnpm run build` untuk perubahan aplikasi. Uji alur yang berubah dengan skenario relevan dari rencana pengujian. Perbarui checklist atau dokumentasi terkait ketika perilaku dan status implementasi berubah.

### Rujukan berdasarkan perubahan

| Perubahan | Dokumen yang dirujuk |
| --- | --- |
| Aturan dan cakupan kompetisi | [BRD](docs/01-business/BRD.md), [PRD](docs/02-requirements/PRD.md), dan [SRS](docs/02-requirements/SRS.md). Rulebook di `docs/01-business/domain-rules/` adalah arsip MRC X. |
| Rute, alur, dan antarmuka | [Sitemap](docs/05-ui-ux/sitemap.md), [alur pengguna](docs/05-ui-ux/user_flows.md), [wireframe](docs/05-ui-ux/wireframes.md), dan [DESIGN.md](DESIGN.md). Gunakan token dari `app/globals.css` dan komponen yang sesuai dengan design system. |
| Basis data, pembayaran, SSO, dan deployment | [SAD](docs/03-architecture/SAD.md), [integrasi](docs/03-architecture/integrations.md), dan [ERD](docs/04-data/database_design_erd.md). |
| Akses, data peserta, audit, dan kepatuhan | [Rencana keamanan](docs/06-security-compliance/security-compliance-plan.md) dan [kebijakan klasifikasi dan retensi](docs/06-security-compliance/policies/data-classification-and-retention.md). Terapkan otorisasi di server dan lapisan data sesuai fitur. |
| Pengujian, operasional, dan pelacakan | [MTP/STP](docs/07-testing/MTP-STP.md), [panduan operator](docs/08-operations/operator-training-plan.md), dan [DTR/RTM](docs/09-reports/DTR.md). |

### Pratinjau admin

Jalankan `pnpm dev` untuk beranda. Gunakan `MRC_ADMIN_PREVIEW=1 pnpm dev` untuk menguji `/admin/dashboard` dan `/admin/pendaftar` dengan data simulasi. Kedua rute mengembalikan 404 jika flag mati atau aplikasi berjalan di produksi. Pertahankan pemeriksaan akses di server sebelum memuat data simulasi. SSO melalui `robotik-pnp.com`, RLS, dan integrasi data operasional mengikuti rancangan produksi di `docs/`.

## Memori proyek MRC XI

Untuk melanjutkan pekerjaan lintas sesi, periksa catatan `mrc-robotik-pnp-*` di `.brain/02_agent_memory/`. Symlink lokal `.brain` menunjuk ke `~/Documents/agents_brain/`. Di vault, `04_projects/mrc-robotik-pnp/` menunjuk kembali ke `docs/` repositori ini.

Simpan keputusan teknis dan temuan yang dapat dipakai kembali di `02_agent_memory/`, lalu tautkan catatan baru dari `Index.md`. Gunakan `docs/` dan kode repositori sebagai sumber status implementasi terkini.
