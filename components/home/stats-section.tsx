import { MapPinned, School, Users, Waypoints } from 'lucide-react';
import type { EditionArchiveStats } from '@/types/hall-of-fame';

interface StatsSectionProps {
  stats: EditionArchiveStats;
}

export function StatsSection({ stats }: StatsSectionProps) {
  const metrics = [
    { label: 'Tim terdaftar', value: stats.totalTeamsRegistered, icon: Waypoints },
    { label: 'Sekolah dan kampus', value: stats.totalInstitutions, icon: School },
    { label: 'Peserta', value: stats.totalParticipants, icon: Users },
    { label: 'Provinsi terwakili', value: stats.provincesRepresented.length, icon: MapPinned },
  ];

  return (
    <section aria-labelledby="mrc-x-stats-title" className="border-b border-border bg-secondary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="mb-3 text-sm font-semibold text-primary">Arsip {stats.edition}</p>
          <h2 id="mrc-x-stats-title" className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Rekam jejak kompetisi sebelumnya
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            Rekap partisipasi arsip {stats.edition}; data ini bukan indikator pendaftaran MRC XI.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border border-border bg-card p-4 shadow-xs sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <dd className="font-mono text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                    {value.toLocaleString('id-ID')}
                  </dd>
                  <dt className="mt-1 text-sm font-medium text-secondary-foreground">{label}</dt>
                </div>
              </div>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-sm text-muted-foreground">
          Daerah peserta: {stats.provincesRepresented.join(', ')}.
        </p>
      </div>
    </section>
  );
}
