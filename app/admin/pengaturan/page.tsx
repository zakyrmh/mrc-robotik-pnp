import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ErrorToast } from '@/components/ui/toast';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { checkEditionAdmin, localEditionLoginEnabled } from '@/lib/supabase/edition-admin';
import { ActivateEditionForm, CategorySetupForm, DeleteCompetitionForm, DraftEditionForm, EditCategoryForm, LocalEditionLogin, LocalSignOut } from './edition-forms';

export const metadata: Metadata = {
  title: 'Pengaturan | MRC XI',
  robots: { index: false, follow: false },
};

const panel = 'space-y-4 rounded-lg border border-border bg-card p-4 shadow-xs sm:p-5';
const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 2 });
const numbers = new Intl.NumberFormat('id-ID');

type BatchSummary = {
  batch_number: number;
  price: number;
  quota_allocated: number;
  quota_reserved: number;
  quota_paid: number;
  start_date: string;
  end_date: string;
};

function PublishedBatches({ batches }: { batches: readonly BatchSummary[] }) {
  return (
    <section className="space-y-2 border-t border-border pt-3">
      <h4 className="text-sm font-semibold">Batch pendaftaran</h4>
      {batches.length === 0 ? (
        <p className="text-sm text-secondary-foreground">Belum ada batch pendaftaran.</p>
      ) : (
        <ul className="divide-y divide-border">
          {batches.map((batch) => {
            const remaining = Math.max(0, batch.quota_allocated - batch.quota_reserved - batch.quota_paid);
            return (
              <li key={batch.batch_number} className="space-y-1 py-2 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-semibold">Batch {batch.batch_number}</span>
                  <span className="tabular-nums">{rupiah.format(batch.price)}</span>
                  <span className="tabular-nums text-secondary-foreground">{numbers.format(remaining)} dari {numbers.format(batch.quota_allocated)} slot tersisa</span>
                </div>
                <p className="text-secondary-foreground">
                  Buka <time dateTime={batch.start_date}>{dateTime.format(new Date(batch.start_date))} WIB</time>
                  {' · Tutup '}
                  <time dateTime={batch.end_date}>{dateTime.format(new Date(batch.end_date))} WIB</time>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const signInUrl = 'https://robotik-pnp.com/login?next=https%3A%2F%2Fmrc.robotik-pnp.com%2Fadmin%2Fpengaturan';

async function EditionSettings() {
  const admin = await checkEditionAdmin();
  if (admin.status === 'signed-out') {
    return (
      <section className={`${panel} max-w-lg`}>
        <h2 className="font-display text-lg font-bold">Masuk sebagai Super Admin</h2>
        {localEditionLoginEnabled() ? <LocalEditionLogin /> : (
          <a className="inline-flex min-h-10 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground" href={signInUrl}>
            Masuk lewat Robotik PNP
          </a>
        )}
      </section>
    );
  }
  if (admin.status === 'forbidden') {
    return (
      <div className={panel}>
        <p>Akses Pengaturan memerlukan profil Super Admin yang aktif.</p>
        <ErrorToast message="Akun ini tidak memiliki profil Super Admin MRC yang aktif." />
        {localEditionLoginEnabled() && <LocalSignOut />}
      </div>
    );
  }
  if (admin.status !== 'authorized') {
    return <SettingsUnavailable message="Akses Super Admin belum dapat diperiksa. Muat ulang halaman." />;
  }

  const { data: editions, error } = await admin.supabase.from('competition_editions')
    .select(`id, edition_code, name, is_active, data_freeze_at,
      batch1_start_at, batch1_end_at, batch2_start_at, batch2_end_at,
      categories (id, name, is_active, min_age_years, max_age_years, max_members_per_team,
        batch_configs (batch_number, price, quota_allocated, quota_reserved, quota_paid, start_date, end_date))`)
    .is('deleted_at', null)
    .order('is_active', { ascending: false })
    .order('created_at', { ascending: false })
    .order('name', { referencedTable: 'categories' })
    .order('batch_number', { referencedTable: 'categories.batch_configs' });

  if (error || !editions) return <SettingsUnavailable message="Edisi belum dapat dimuat. Muat ulang halaman." />;

  const activeEdition = editions.find((edition) => edition.is_active);
  return (
    <>
      <section className={panel} aria-labelledby="buat-edisi">
        <h2 id="buat-edisi" className="font-display text-lg font-bold">Buat edisi</h2>
        <p className="text-sm text-secondary-foreground">Simpan draf, isi kategori dan kedua batch, lalu aktifkan setelah konfigurasi siap.</p>
        <DraftEditionForm />
      </section>
      <h2 id="kategori-lomba" className="scroll-mt-20 font-display text-lg font-bold xl:scroll-mt-6">
        Kategori Lomba per Edisi
      </h2>
      {editions.length === 0 && <p className="text-sm text-secondary-foreground">Buat edisi untuk menambahkan kategori lomba.</p>}
      {editions.map((edition) => {
        const categories = edition.categories.filter((category) => category.is_active);
        const ready = categories.length > 0 && categories.every((category) =>
          [1, 2].every((batch) => category.batch_configs.some((entry) => entry.batch_number === batch)));
        const hasSchedule = Boolean(
          edition.batch1_start_at && edition.batch1_end_at && edition.batch2_start_at && edition.batch2_end_at,
        );
        return (
          <section key={edition.id} className={panel} aria-labelledby={`edition-${edition.id}`}>
            <header className="space-y-1">
              <p className="text-sm text-secondary-foreground">{edition.edition_code} · {edition.is_active ? 'Aktif' : 'Nonaktif'}</p>
              <h3 id={`edition-${edition.id}`} className="font-display text-lg font-bold">{edition.name}</h3>
              <p className="text-sm text-secondary-foreground">Batas pembekuan data {dateTime.format(new Date(edition.data_freeze_at))} WIB</p>
              {hasSchedule && (
                <div className="space-y-0.5 pt-1 text-sm text-secondary-foreground">
                  <p>
                    Batch 1: <time dateTime={edition.batch1_start_at!}>{dateTime.format(new Date(edition.batch1_start_at!))} WIB</time>
                    {' – '}
                    <time dateTime={edition.batch1_end_at!}>{dateTime.format(new Date(edition.batch1_end_at!))} WIB</time>
                  </p>
                  <p>
                    Batch 2: <time dateTime={edition.batch2_start_at!}>{dateTime.format(new Date(edition.batch2_start_at!))} WIB</time>
                    {' – '}
                    <time dateTime={edition.batch2_end_at!}>{dateTime.format(new Date(edition.batch2_end_at!))} WIB</time>
                  </p>
                </div>
              )}
            </header>
            <details className="space-y-4 rounded-md border border-border p-3">
              <summary className="cursor-pointer font-medium">Edit edisi & jadwal pendaftaran</summary>
              <DraftEditionForm edition={edition} />
            </details>
            {edition.categories.map((category) => (
              <details key={category.id} className="space-y-4 rounded-md border border-border p-3">
                <summary className="cursor-pointer font-medium">{category.name}{!category.is_active && ' · Nonaktif'}</summary>
                {edition.is_active || !category.is_active ? (
                  <EditCategoryForm edition={edition.id} category={category} />
                ) : (
                  <CategorySetupForm edition={edition.id} category={category} />
                )}
                {edition.is_active && <PublishedBatches batches={category.batch_configs} />}
                <details className="space-y-4 border-t border-border pt-3">
                  <summary className="cursor-pointer font-medium text-destructive">Hapus kategori</summary>
                  <DeleteCompetitionForm edition={edition.id} category={category.id} />
                </details>
              </details>
            ))}
            {hasSchedule ? (
              <details className="space-y-4 rounded-md border border-border p-3">
                <summary className="cursor-pointer font-medium">Tambah kategori lomba</summary>
                <CategorySetupForm edition={edition.id} />
              </details>
            ) : (
              <p className="text-sm text-secondary-foreground">Atur jadwal pendaftaran Batch 1 dan Batch 2 pada &ldquo;Edit edisi &amp; jadwal pendaftaran&rdquo; sebelum menambahkan kategori.</p>
            )}
            {!edition.is_active && (
              <>
                {activeEdition ? (
                  <p className="text-sm text-secondary-foreground">Edisi {activeEdition.edition_code} masih aktif.</p>
                ) : ready ? (
                  <ActivateEditionForm edition={edition.id} />
                ) : (
                  <p className="text-sm text-secondary-foreground">Lengkapi minimal satu kategori dengan Batch 1 dan Batch 2 untuk melanjutkan ke aktivasi.</p>
                )}
              </>
            )}
            <details className="space-y-4 border-t border-border pt-3">
              <summary className="cursor-pointer font-medium text-destructive">Hapus edisi</summary>
              <DeleteCompetitionForm edition={edition.id} />
            </details>
          </section>
        );
      })}
      {localEditionLoginEnabled() && <LocalSignOut />}
    </>
  );
}

function SettingsUnavailable({ message }: { message: string }) {
  return (
    <div className={panel}>
      <p>Pengaturan belum tersedia.</p>
      <a href="/admin/pengaturan" className="text-sm font-semibold text-primary underline">Muat ulang halaman</a>
      <ErrorToast message={message} />
    </div>
  );
}

export default function AdminPengaturanPage() {
  return (
    <AdminPreviewShell currentPath="/admin/pengaturan" target="pengaturan">
      <main id="pengaturan" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="border-b border-border pb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Pengaturan</h1>
          <p className="mt-1.5 text-sm text-secondary-foreground">Edisi kompetisi, kategori, dan konfigurasi pendaftaran.</p>
        </header>
        <Suspense fallback={<p role="status">Memuat pengaturan edisi…</p>}>
          <EditionSettings />
        </Suspense>
      </main>
    </AdminPreviewShell>
  );
}
