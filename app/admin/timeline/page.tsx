import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ErrorToast } from '@/components/ui/toast';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { agendaColumns, agendaSections, formatAgendaDate, formatJakartaDateTime, type AgendaEntry } from '@/lib/event-agenda';
import { checkEditionAdmin, localEditionLoginEnabled } from '@/lib/supabase/edition-admin';
import { AgendaDelete, AgendaEditor, AgendaVisibility } from './agenda-forms';

export const metadata: Metadata = {
  title: 'Jadwal Acara | MRC XI',
  robots: { index: false, follow: false },
};

const panel = 'space-y-3 rounded-lg border border-border bg-card p-4 sm:p-5';
const agendaLink = 'text-sm font-semibold text-primary underline underline-offset-4';

function ScheduleUnavailable({ message }: { message: string }) {
  return (
    <div className={panel}>
      <p>{message}</p>
      <Link href="/admin/timeline" className={agendaLink}>Muat ulang jadwal</Link>
      <ErrorToast message={message} />
    </div>
  );
}

async function EditionSchedule({ searchParams }: { searchParams: PageProps<'/admin/timeline'>['searchParams'] }) {
  const admin = await checkEditionAdmin();
  if (admin.status === 'signed-out') {
    return (
      <section className={panel}>
        <h2 className="font-display font-bold">Akses Super Admin</h2>
        <p className="text-sm text-secondary-foreground">Masuk untuk meninjau dan mengelola jadwal acara.</p>
        {localEditionLoginEnabled() ? (
          <Link className={agendaLink} href="/admin/pengaturan">Masuk melalui Pengaturan</Link>
        ) : (
          <a className={agendaLink} href="https://robotik-pnp.com/login?next=https%3A%2F%2Fmrc.robotik-pnp.com%2Fadmin%2Ftimeline">
            Masuk lewat Robotik PNP
          </a>
        )}
      </section>
    );
  }
  if (admin.status === 'forbidden') return <p className={panel}>Pengelolaan jadwal memerlukan profil Super Admin yang aktif.</p>;
  if (admin.status !== 'authorized') return <ScheduleUnavailable message="Akses Super Admin belum dapat diperiksa." />;

  const { edisi } = await searchParams;
  const { data: editions, error } = await admin.supabase.from('competition_editions')
    .select('id, edition_code, name, is_active, data_freeze_at')
    .is('deleted_at', null).order('is_active', { ascending: false }).order('created_at', { ascending: false });
  if (error || !editions) return <ScheduleUnavailable message="Daftar edisi belum dapat dimuat." />;
  if (!editions.length) {
    return (
      <div className={panel}>
        <p>Belum ada edisi untuk menyiapkan agenda.</p>
        <Link className={agendaLink} href="/admin/pengaturan">Buat edisi di Pengaturan</Link>
      </div>
    );
  }

  const edition = editions.find((entry) => entry.id === edisi) ?? editions[0];
  const [agendaResult, registrationResult] = await Promise.all([
    admin.supabase.from('event_agenda').select(agendaColumns).eq('edition_id', edition.id)
      .order('start_date').order('id').overrideTypes<AgendaEntry[], { merge: false }>(),
    admin.supabase.from('categories')
      .select('id, name, batch_configs (batch_number, start_date, end_date)')
      .eq('edition_id', edition.id).eq('is_active', true).order('name')
      .order('batch_number', { referencedTable: 'batch_configs' }),
  ]);
  if (agendaResult.error || registrationResult.error) return <ScheduleUnavailable message="Jadwal edisi belum dapat dimuat." />;

  const agenda = agendaResult.data ?? [];
  const categories = registrationResult.data ?? [];
  return (
    <>
      <nav aria-label="Edisi kompetisi" className="flex flex-wrap gap-2">
        {editions.map((entry) => (
          <Link key={entry.id} href={`/admin/timeline?edisi=${entry.id}`}
            aria-current={entry.id === edition.id ? 'page' : undefined}
            className="rounded-md border border-border px-3 py-2 text-sm aria-[current=page]:border-primary aria-[current=page]:bg-primary-soft aria-[current=page]:font-semibold aria-[current=page]:text-primary">
            {entry.edition_code} · {entry.is_active ? 'Aktif' : 'Draf'}
          </Link>
        ))}
      </nav>

      <section className={panel} aria-labelledby="registration-heading">
        <h2 id="registration-heading" className="font-display text-lg font-bold">Pendaftaran {edition.name}</h2>
        <p className="text-sm">Batas pembekuan data{' '}
          <time dateTime={edition.data_freeze_at} className="font-semibold">{formatJakartaDateTime.format(new Date(edition.data_freeze_at))} WIB</time>
        </p>
        {categories.some((category) => category.batch_configs.length) ? (
          <ul className="divide-y divide-border text-sm">
            {categories.filter((category) => category.batch_configs.length).map((category) => (
              <li key={category.id} className="space-y-1 py-2">
                <p className="font-semibold">{category.name}</p>
                {category.batch_configs.map((batch) => (
                  <p key={batch.batch_number} className="text-secondary-foreground">
                    Batch {batch.batch_number} ·{' '}
                    <time dateTime={batch.start_date}>{formatJakartaDateTime.format(new Date(batch.start_date))} WIB</time>
                    {' – '}
                    <time dateTime={batch.end_date}>{formatJakartaDateTime.format(new Date(batch.end_date))} WIB</time>
                  </p>
                ))}
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-secondary-foreground">Jadwal batch belum tersedia.</p>}
        <Link href="/admin/pengaturan#kategori-lomba" className={agendaLink}>Lihat konfigurasi batch di Pengaturan</Link>
      </section>

      <details key={edition.id} className={panel}>
        <summary className="cursor-pointer font-semibold text-primary">Tambah agenda</summary>
        <AgendaEditor edition={edition.id} />
      </details>

      {agendaSections.map((section) => {
        const items = agenda.filter((entry) => entry.section === section.id);
        return (
          <section key={section.id} aria-labelledby={`agenda-${section.id}`} className="space-y-3">
            <h2 id={`agenda-${section.id}`} className="font-display text-lg font-bold">{section.label}</h2>
            {items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong p-4 text-sm text-secondary-foreground">Belum ada agenda di bagian ini.</p>
            ) : (
              <ul className="grid gap-4 lg:grid-cols-2">
                {items.map((entry) => (
                  <li key={entry.id} className={panel}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-display font-bold">{entry.title}</h3>
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${entry.is_published ? 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]' : 'border-border-strong bg-muted text-secondary-foreground'}`}>
                        {entry.is_published ? (edition.is_active ? 'Tayang' : 'Siap tayang') : 'Draf'}
                      </span>
                    </div>
                    <p className="text-sm text-secondary-foreground">{formatAgendaDate(entry.start_date, entry.end_date)}{entry.clock && ` · ${entry.clock}`}</p>
                    {entry.location && <p className="text-sm">{entry.location}</p>}
                    {entry.note && <p className="whitespace-pre-wrap text-sm text-secondary-foreground">{entry.note}</p>}
                    <div className="space-y-3 border-t border-border pt-3">
                      <AgendaVisibility edition={edition.id} entry={entry} />
                      <details className="space-y-3">
                        <summary className="cursor-pointer text-sm font-medium text-primary">Ubah agenda</summary>
                        <AgendaEditor edition={edition.id} entry={entry} />
                      </details>
                      <details className="space-y-3">
                        <summary className="cursor-pointer text-sm font-medium text-destructive">Hapus agenda</summary>
                        <AgendaDelete edition={edition.id} entry={entry} />
                      </details>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}

export default function AdminTimelinePage({ searchParams }: PageProps<'/admin/timeline'>) {
  return (
    <AdminPreviewShell currentPath="/admin/timeline" target="timeline">
      <main id="timeline" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="border-b border-border pb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Jadwal Acara</h1>
          <p className="mt-1.5 text-sm text-secondary-foreground">Kelola agenda per edisi. Agenda tayang dari edisi aktif tampil di beranda.</p>
        </header>
        <Suspense fallback={<p role="status" className="text-sm text-secondary-foreground">Memuat jadwal acara…</p>}>
          <EditionSchedule searchParams={searchParams} />
        </Suspense>
      </main>
    </AdminPreviewShell>
  );
}
