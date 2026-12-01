import { CalendarDays } from 'lucide-react';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { agendaSections, formatAgendaDate } from '@/lib/event-agenda';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const sectionLabels = new Map<string, string>(
  agendaSections.map((section) => [section.id, section.label]),
);

async function PublishedAgenda() {
  await connection();

  const { data, error } = await (async () => {
    try {
      return await createSupabaseServerClient()
        .from('event_agenda')
        .select('id, section, title, start_date, end_date, clock, location, note')
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('start_date')
        .order('id')
        .abortSignal(AbortSignal.timeout(5000));
    } catch {
      return { data: null, error: true };
    }
  })();

  if (error || !data) {
    return <p className="text-sm text-secondary-foreground">Jadwal belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.</p>;
  }
  if (!data.length) {
    return <p className="text-sm text-secondary-foreground">Panitia belum memublikasikan jadwal acara.</p>;
  }

  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {data.map((item) => {
        const sectionLabel = sectionLabels.get(item.section);
        return (
          <li key={item.id} className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
            {sectionLabel && (
              <p className="mb-2 inline-flex items-center rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                {sectionLabel}
              </p>
            )}
            <p className="text-sm font-semibold text-primary">
              {formatAgendaDate(item.start_date, item.end_date)}{item.clock && ` · ${item.clock}`}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-foreground">{item.title}</h3>
            {item.location && <p className="mt-2 text-sm font-medium text-foreground">{item.location}</p>}
            {item.note && <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-secondary-foreground">{item.note}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function TimelineSection() {
  return (
    <section id="jadwal" className="border-b border-border bg-secondary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl sm:mb-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-md bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary">
            <CalendarDays aria-hidden="true" className="size-4" />
            Agenda MRC XI
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Tahapan kompetisi
          </h2>
        </div>
        <Suspense fallback={<p role="status" className="text-sm text-secondary-foreground">Memuat jadwal acara…</p>}>
          <PublishedAgenda />
        </Suspense>
      </div>
    </section>
  );
}
