# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Pembina / guru pendamping (SD/SMP/SMA/SMK) dan dosen pembimbing** — mendaftarkan satu atau beberapa tim, melengkapi berkas, membayar tagihan kolektif, lalu memakai portal tiket mandiri.
- **Peserta lomba** — termasuk kategori Line Follower Junior yang diverifikasi lewat tanggal lahir (usia < 19 tahun pada hari-H), bukan NISN/NIK/NIM.
- **Panitia back-office** — verifikator berkas, operator meja registrasi hari-H (`admin_checkin` / `CHECKIN_DESK`), dan super admin. Akses produksi melalui SSO domain induk `robotik-pnp.com`; tidak ada rute `/login` lokal.
- **Kurator Puspresnas dan pengunjung tribun** — audiens eksternal arsip juara dan informasi publik.

## Product Purpose

Portal resmi Minangkabau Robot Contest XI 2027 (MRC XI) milik UKM Robotik Politeknik Negeri Padang: menyajikan informasi publik dan arsip juara terverifikasi, menerima pendaftaran multi-tim dan pembayaran, menerbitkan E-Tiket QR, serta menyediakan back-office untuk verifikasi berkas, rekonsiliasi transaksi, dan presensi hybrid hari-H. Sukses diukur dari check-in maksimal 90 detik per tim (BRD BG-04), tidak adanya duplikasi kokarde/konsumsi untuk satu identitas fisik pembina (BG-03), dan tersedianya arsip LPJ berbasis lembar presensi tanda tangan basah bernomor register (BG-05).

## Positioning

Satu identitas fisik kanonik (`mrc.persons`) dipetakan ke satu jatah kokarde dan konsumsi lintas semua tim yang dibimbingnya. Mekanisme ini dipasangkan dengan presensi hybrid: pemindaian QR digital di meja registrasi **dan** lembar presensi fisik bernomor register untuk akuntabilitas LPJ kampus, dengan `is_present` (kehadiran fisik) dan `badge_delivered` (serah terima kokarde) dicatat sebagai dua fakta yang tidak saling menyimpulkan.

## Operating Context

- Empat kategori lomba dalam dua hari: Hari 1 — Line Follower Junior & Robot Sumo; Hari 2 — Line Follower Umum & Robot Soccer. Hari-H jatuh pada 6–7 Maret 2027; batas beku data H-14 adalah 20 Februari 2027 pukul 23.59 WIB.
- Meja registrasi di Gedung PKM PNP: operator memindai QR E-Tiket, mencocokkan foto, memeriksa status opt-out dokumentasi promosi, menyerahkan kokarde, lalu meminta tanda tangan basah. Skenario penting: kokarde diwakilkan Ketua Tim tanpa menandai anggota lain hadir, kehadiran susulan tanpa kokarde baru, dan pembina multi-tim yang tidak boleh menerima kokarde kedua.
- SOP opt-out promosi: stiker lingkaran merah ditempel pada kokarde fisik agar Tim Media tidak mengambil foto *close-up*.
- Jika jaringan putus, operator beralih ke hardcopy master presensi dan melakukan rekonsiliasi susulan.

## Capabilities and Constraints

- Stack: Next.js 16 App Router (tanpa `src/`), TypeScript, Tailwind CSS v4 `@theme inline`, pnpm, komponen `shadcn/ui` di atas `@base-ui/react`, ikon `lucide-react`.
- **Light Mode permanen** (`color-scheme: light`) — tanpa dark mode, tanpa theme toggle, tanpa class `dark:*`. Alasan fungsional: akurasi pemindaian QR dan ketajaman foto identitas.
- Halaman transaksional termasuk `/admin/*` dilarang memakai `framer-motion`; transisi CSS sebagai default, GSAP khusus sidebar admin, dengan penghormatan `prefers-reduced-motion`.
- Target produksi Cloudflare Workers via OpenNext Free Tier (CPU 10 ms/request); pembuatan PDF LPJ dan kompresi gambar dilakukan di browser, bukan server.
- Pratinjau admin lokal: rute `/admin/*` memakai data simulasi dan hanya tersedia saat development dengan `MRC_ADMIN_PREVIEW=1` (repo memiliki `.env` yang menyetelnya); produksi mengembalikan 404. SSO, RLS, Supabase, dan Midtrans produksi mengikuti rancangan di `docs/`.
- **Belum tersedia (jangan diklaim sebagai fitur hidup):** kamera pemindai QR sungguhan, integrasi Midtrans/Supabase/SSO, unggah scan LPJ, endpoint API check-in. Seluruh halaman admin saat ini adalah pratinjau baca/tulis lokal di browser.

## Brand Commitments

- Nama: Minangkabau Robot Contest XI (MRC XI 2027), UKM Robotik Politeknik Negeri Padang, domain `mrc.robotik-pnp.com`.
- Konsep **Clean Institutional Event-Commerce**, 100% Light Mode, harmoni 70-20-10 (netral terang / Navy Soft `#3b5b84` / Orange PNP `#f0975a` & `#ad5116`).
- Tipografi: Plus Jakarta Sans (display), Inter (body/UI), `ui-monospace` + `tabular-nums` untuk kode order, nominal Rupiah, kuota, dan waktu.
- Voice & tone: Jelas, Tegas, Membimbing, Transparan. Email transaksi via Resend, tanpa WhatsApp Gateway otomatis.
- Aset: `/public/images/logo-mrc.webp` dan logo ko-branding UKM Robotik PNP / PNP.

## Evidence on Hand

- Dokumen keputusan: `AGENTS.md`, `DESIGN.md` v3.0.0, `docs/README.md`, `docs/TASK.md`, BRD/PRD/SRS/SAD/ERD, `docs/05-ui-ux/` (sitemap, user_flows, wireframes), `docs/06-security-compliance/`, `docs/07-testing/MTP-STP.md`, `docs/08-operations/operator-training-plan.md`, `docs/09-reports/DTR.md`.
- Arsip rulebook MRC X di `docs/01-business/domain-rules/` (arsip, bukan aturan MRC XI).
- Kode berjalan: beranda publik, `data/hall-of-fame-data.ts`, dan pratinjau admin `dashboard`, `pendaftar`, `verifikasi`, `transaksi`.
- **Absen:** tidak ada foto peserta asli, tidak ada data transaksi nyata, tidak ada testimoni atau hasil kompetisi XI. Seluruh nilai pada pratinjau admin adalah simulasi dan wajib diberi label demikian.

## Product Principles

1. Kejelasan transaksi dan status mengalahkan ekspresi visual; latar terang permanen adalah keputusan operasional, bukan preferensi estetika.
2. Satu orang, satu jatah: deduplikasi identitas mencegah pemborosan konsumsi, kokarde, dan sertifikat.
3. Fakta lapangan dipisahkan: hadir fisik dan kokarde diserahkan adalah dua status independen, termasuk saat diwakilkan.
4. Akuntabilitas hibrida: bukti digital tidak menggantikan lembar presensi basah bernomor register untuk LPJ kampus.
5. Minimisasi data UU PDP: tidak meminta NISN/NIK/NIM; opt-out dokumentasi promosi dihormati dengan penanda fisik.

## Accessibility & Inclusion

WCAG 2.2 Level AA pada latar terang, navigasi keyboard utuh, fokus terlihat, dan penghormatan `prefers-reduced-motion`. Aksen `#ad5116` dipakai untuk teks urgensi karena kontrasnya 5,30:1 pada putih.
