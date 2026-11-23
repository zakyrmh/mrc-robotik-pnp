import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Trophy } from 'lucide-react';
import { DataFreezeCountdown } from './data-freeze-countdown';

export function HeroSection() {
  return (
    <section id="top" className="border-b border-border bg-secondary">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="lg:col-span-7">
          <p className="mb-4 inline-flex items-center rounded-md border border-primary/20 bg-background px-3 py-1.5 text-sm font-semibold text-primary">
            Kompetisi robotika nasional · 2027
          </p>

          <h1 className="max-w-3xl text-balance font-display text-[clamp(1.75rem,1.3rem+1.8vw,2.5rem)] font-bold leading-[1.15] tracking-tight text-foreground">
            Minangkabau Robot Contest XI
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
                <dd className="mt-0.5 text-secondary-foreground">2027 · dua hari kompetisi</dd>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-3.5">
              <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-strong" />
              <div>
                <dt className="font-semibold text-foreground">Lokasi</dt>
                <dd className="mt-0.5 text-secondary-foreground">Gedung PKM PNP, Padang</dd>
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
            <DataFreezeCountdown />
          </div>
        </div>
      </div>
    </section>
  );
}
