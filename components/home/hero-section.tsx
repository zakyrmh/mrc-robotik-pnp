import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { ArrowRight, CalendarDays, MapPin, Trophy } from 'lucide-react';
import { DATA_FREEZE_AT, DATA_FREEZE_LABEL } from '@/data/event-schedule';
import { formatAgendaDate, formatJakartaDateTime } from '@/lib/event-agenda';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DataFreezeCountdown } from './data-freeze-countdown';

interface HeroData {
  editionName: string;
  year: string;
  scheduleSummary: string;
  location: string;
  freezeAt: string;
  freezeLabel: string;
}

const DEFAULT_HERO_DATA: HeroData = {
  editionName: 'Minangkabau Robot Contest XI',
  year: '2027',
  scheduleSummary: '2027 · dua hari kompetisi',
  location: 'Gedung PKM PNP, Padang',
  freezeAt: DATA_FREEZE_AT,
  freezeLabel: DATA_FREEZE_LABEL,
};

const jakartaYear = new Intl.DateTimeFormat('id-ID', {
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

function HeroBody({ data }: { data: HeroData }) {
  return (
    <section id="top" className="border-b border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <p className="mb-4 inline-flex items-center rounded-md border border-primary/20 bg-background px-3 py-1.5 text-sm font-semibold text-primary">
            Kompetisi robotika nasional · {data.year}
          </p>

          <h1 className="max-w-3xl text-balance font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-foreground">
            {data.editionName}
          </h1>
          <p className="mt-4 font-display text-xl font-semibold tracking-tight text-primary sm:text-2xl">
            Mesin. Logika. Juara.
          </p>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-secondary-foreground">
            Ajang robotika nasional yang mempertemukan pelajar, mahasiswa, dan komunitas untuk menguji rancangan serta strategi robot.
          </p>

          <dl className="mt-7 grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5">
              <CalendarDays aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <dt className="font-semibold text-foreground">Tahun penyelenggaraan</dt>
                <dd className="mt-0.5 text-secondary-foreground">{data.scheduleSummary}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5">
              <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-strong" />
              <div>
                <dt className="font-semibold text-foreground">Lokasi</dt>
                <dd className="mt-0.5 text-secondary-foreground">{data.location}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#kategori"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
              Lihat cabang lomba
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="#hall-of-fame"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Trophy aria-hidden="true" className="size-4 text-accent-strong" />
              Juara MRC X
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-xl border border-border bg-background shadow-soft">
            <DataFreezeCountdown freezeAt={data.freezeAt} freezeLabel={data.freezeLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}

interface HeroEditionRow {
  name: string;
  data_freeze_at: string;
}

interface HeroAgendaRow {
  section: string;
  start_date: string;
  end_date: string | null;
  location: string;
}

async function fetchHeroData(): Promise<HeroData> {
  try {
    const supabase = createSupabaseServerClient();
    const signal = AbortSignal.timeout(5000);
    const [editionRes, agendaRes] = await Promise.all([
      supabase
        .from('competition_editions')
        .select('name, data_freeze_at')
        .eq('is_active', true)
        .is('deleted_at', null)
        .abortSignal(signal)
        .maybeSingle<HeroEditionRow>(),
      supabase
        .from('event_agenda')
        .select('section, start_date, end_date, location')
        .in('section', ['hari-1', 'hari-2'])
        .eq('is_published', true)
        .is('deleted_at', null)
        .order('start_date')
        .abortSignal(signal)
        .returns<HeroAgendaRow[]>(),
    ]);

    const edition = editionRes.error ? null : editionRes.data;
    const agenda = agendaRes.error ? null : agendaRes.data;

    const freezeDate = edition?.data_freeze_at ? new Date(edition.data_freeze_at) : null;
    const hasValidFreeze = freezeDate !== null && !Number.isNaN(freezeDate.getTime());

    const freezeAt = hasValidFreeze && edition ? edition.data_freeze_at : DEFAULT_HERO_DATA.freezeAt;
    const freezeLabel = hasValidFreeze
      ? `${formatJakartaDateTime.format(freezeDate)} WIB`
      : DEFAULT_HERO_DATA.freezeLabel;

    const firstStart = agenda?.[0]?.start_date ?? null;
    const lastEnd = agenda?.reduce<string | null>((latest, item) => {
      const candidate = item.end_date ?? item.start_date;
      return !latest || candidate > latest ? candidate : latest;
    }, null) ?? null;

    const year = firstStart
      ? firstStart.slice(0, 4)
      : hasValidFreeze
        ? jakartaYear.format(freezeDate)
        : DEFAULT_HERO_DATA.year;

    const dayCount = agenda ? new Set(agenda.map((item) => item.section)).size : 0;
    const dayLabel = dayCount === 1 ? 'satu hari kompetisi' : 'dua hari kompetisi';
    const scheduleSummary = firstStart
      ? `${formatAgendaDate(firstStart, lastEnd)} · ${dayLabel}`
      : `${year} · ${dayLabel}`;

    const location =
      agenda?.find((item) => item.location.trim().length > 0)?.location.trim() ||
      DEFAULT_HERO_DATA.location;

    return {
      editionName: edition?.name?.trim() || DEFAULT_HERO_DATA.editionName,
      year,
      scheduleSummary,
      location,
      freezeAt,
      freezeLabel,
    };
  } catch {
    return DEFAULT_HERO_DATA;
  }
}

async function HeroContent() {
  await connection();
  const data = await fetchHeroData();
  return <HeroBody data={data} />;
}

export function HeroSection() {
  return (
    <Suspense fallback={<HeroBody data={DEFAULT_HERO_DATA} />}>
      <HeroContent />
    </Suspense>
  );
}
