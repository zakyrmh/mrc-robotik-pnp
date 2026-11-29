# Environment Supabase

## Development lokal

1. Dari direktori database, periksa status stack. Jalankan `supabase start` dari direktori yang sama jika stack belum berjalan.

   ```bash
   cd /home/zakyramadhan/Documents/Project/robotik-pnp-db
   supabase status
   ```

2. Di root repositori MRC, buat `.env.local` dari [`.env.example`](../../.env.example) jika file tersebut belum ada. Jika sudah ada, tambahkan dua variabel Supabase ke file yang ada.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_GANTI_DENGAN_KEY_LOKAL
   ```

   Salin nilai **Project URL** dan **Publishable** dari keluaran `supabase status`. Next.js mendahulukan `.env.local` atas `.env`. Setel `MRC_ADMIN_PREVIEW=1` di `.env.local` jika ingin membuka pratinjau panitia.

3. Jalankan atau mulai ulang `pnpm dev` dari root repositori MRC.

## Produksi

1. Buka proyek Supabase organisasi yang ditunjuk untuk produksi. Ambil **Project URL** dari dialog **Connect** dan **Publishable key** dari **Settings → API Keys**. Pastikan URL HTTPS dan key berasal dari proyek yang sama.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_GANTI_DENGAN_KEY_PRODUKSI
   ```

2. Setel kedua variabel pada environment build di platform deployment. Untuk target Cloudflare Workers dengan OpenNext, gunakan **Build variables and secrets** jika memakai Workers Builds, atau environment CI jika build dijalankan dari CI. Next.js menyisipkan nilai `NEXT_PUBLIC_*` ketika build. Jalankan build dan deployment ulang setelah mengganti URL atau key.
3. Pastikan migrasi `mrc` sudah diterapkan dan skema `mrc` terdaftar di **Exposed schemas** pada pengaturan Data API. Akses tabel mengikuti grant dan kebijakan RLS pada migrasi. Gunakan URL dan key proyek staging saat membangun deployment staging.

Gunakan hanya publishable key untuk variabel `NEXT_PUBLIC_*`. Simpan secret key, service-role key, kredensial PostgreSQL, dan kredensial S3 di penyimpanan rahasia server apabila integrasi yang memerlukannya ditambahkan. Git mengabaikan `.env.local` dan file environment lain selain `.env.example`.

## Client server

Impor `createSupabaseServerClient` dari `@/lib/supabase/server` pada kode server. Factory membaca konfigurasi saat dipanggil dan memakai skema `mrc` dengan akses anonim sesuai RLS. Akses panitia memerlukan integrasi sesi SSO dan otorisasi yang tercatat di [checklist implementasi](../TASK.md).

```ts
import { createSupabaseServerClient } from "@/lib/supabase/server";

const supabase = createSupabaseServerClient();
const { data, error } = await supabase.from("categories").select("id").limit(1);

if (error) {
  throw error;
}
```

## Uji koneksi

Jalankan kueri baca berikut di Bash. Untuk produksi, ganti URL dengan **Project URL** produksi dan masukkan publishable key pasangannya.

```bash
read -rsp 'Publishable key Supabase: ' supabase_key
printf '\n'
curl --fail-with-body --silent --show-error \
  --header "apikey: ${supabase_key}" \
  --header 'Accept-Profile: mrc' \
  'http://127.0.0.1:54321/rest/v1/categories?select=id&limit=1'
unset supabase_key
```

Respons HTTP 200 dengan array JSON menunjukkan bahwa Data API dapat membaca tabel dengan akses publik. Array kosong valid jika belum ada kategori aktif. Untuk HTTP 401, periksa pasangan URL dan key. Jika skema atau tabel tidak ditemukan, periksa konfigurasi Data API dan status migrasi.

Referensi [API keys Supabase](https://supabase.com/docs/guides/getting-started/api-keys) dan [environment OpenNext](https://opennext.js.org/cloudflare/howtos/env-vars).

## Pengaturan edisi

Terapkan [migrasi Pengaturan Edisi](../../supabase/migrations/20261129000000_manage_competition_editions.sql) sekali melalui pipeline database setelah migrasi skema dasar `mrc`. Jika stack lokal dibuat ulang dari repositori `robotik-pnp-db`, sertakan migrasi aplikasi ini dalam riwayat migrasi stack tersebut sebelum reset.

Buka `/admin/pengaturan` setelah menjalankan `pnpm dev`. Saat environment menunjuk ke Supabase localhost, halaman menyediakan login dengan akun uji Supabase Auth. Akun harus mempunyai profil `SUPER_ADMIN` aktif. Di produksi, halaman memakai cookie `sb-access-token` dari SSO organisasi dan memvalidasi identitasnya ke Supabase. Proyek Supabase harus sama dengan proyek yang menerbitkan sesi.

Simpan draf edisi, tambahkan kategori dengan Batch 1 dan Batch 2, lalu konfirmasi aktivasi. Waktu pada formulir memakai WIB. Aktivasi membutuhkan minimal satu kategori, jadwal kedua batch yang berurutan, dan belum ada edisi lain yang aktif. Database memeriksa peran serta mencatat perubahan di `mrc.audit_logs`. Setelah aktivasi, Super Admin dapat meninjau kategori dan batch di `/admin/pengaturan#kategori-lomba`.

Untuk pembagian kuota, isi total kategori dan alokasi Batch 1. Pengaturan menghitung Batch 2. Terapkan juga [migrasi rollover kuota](../../supabase/migrations/20261129000100_schedule_batch_quota_rollover.sql) agar pengalihan berjalan otomatis lewat Supabase Cron. Contoh pembagian total 30 tim dengan Batch 1 sebanyak 10 tim menghasilkan Batch 2 sebanyak 20 tim. Jika hanya 7 slot Batch 1 yang terpakai dan tidak ada reservasi tertahan, Batch 2 bertambah menjadi 23 tim.

### Edit dan arsip

Terapkan [migrasi edit dan soft-delete](../../supabase/migrations/20261129000200_edit_and_soft_delete_editions.sql) setelah dua migrasi Pengaturan sebelumnya. Di Pengaturan, Super Admin dapat mengubah kode dan nama edisi. Batas pembekuan baru bersifat opsional dan harus berada setelah jadwal batch yang tersimpan. Setelah batas pembekuan tercapai, perubahan data peserta mengikuti prosedur darurat yang berlaku.

Kategori draf dapat diedit bersama konfigurasi batch. Pada edisi aktif, formulir kategori mengubah nama, usia, dan ukuran tim; konfigurasi batch yang telah dipublikasikan dikunci. Penghapusan kategori mengarsipkan kategori, batch, dan timnya; penghapusan edisi mencakup semua kategori di edisi itu. Data arsip dikeluarkan dari katalog dan daftar operasional tim, serta tidak menerima reservasi baru. Riwayat order, pembayaran, persetujuan, dan audit tetap tersedia sesuai kebijakan retensi. Satu order dapat mencakup tim dari kategori lain yang masih aktif.

## Jadwal Acara

Terapkan [migrasi agenda](../../supabase/migrations/20261129000300_manage_event_schedule.sql) setelah migrasi Pengaturan. Masuk sebagai `SUPER_ADMIN`, buka `/admin/timeline`, lalu pilih edisi dan tambahkan agenda. Jadwal batch dan batas pembekuan dibaca langsung dari Pengaturan dalam WIB.

Agenda baru berstatus draf. Tombol **Tayangkan** menerbitkan agenda pada beranda ketika edisinya aktif. Agenda pada edisi draf siap tayang setelah edisi diaktifkan. Aksi pengubahan, publikasi, dan arsip dicatat di `mrc.audit_logs`. Perubahan darurat H-14 tetap menunggu alur perubahan data peserta.
