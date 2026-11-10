import React from 'react';
import { Trophy, School, MapPin, Award, Users } from 'lucide-react';

const TOP_INSTITUTIONS = [
  { name: 'Politeknik Negeri Padang', city: 'Kota Padang', teams: 18 },
  { name: 'Universitas Andalas', city: 'Kota Padang', teams: 14 },
  { name: 'Universitas Riau', city: 'Kota Pekanbaru', teams: 12 },
  { name: 'SMA Negeri 1 Padang', city: 'Kota Padang', teams: 10 },
  { name: 'SMK Negeri 1 Payakumbuh', city: 'Kota Payakumbuh', teams: 8 },
];

export const StatsSection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-accent-soft text-accent-strong border border-amber-200 mb-3">
            <Trophy className="w-3.5 h-3.5" />
            <span>Statistik Agregat Publik</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            Antusiasme & Jangkauan Delegasi
          </h2>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            Data statistik partisipasi delegasi sekolah, perguruan tinggi, dan perwakilan daerah yang terus berkembang di setiap edisi Minangkabau Robot Contest.
          </p>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="flex items-center gap-4 p-6 rounded-xl border border-border bg-card shadow-xs">
            <div className="size-14 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-foreground tracking-tight">
                139+
              </p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                Total Tim Bertanding
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 rounded-xl border border-border bg-card shadow-xs">
            <div className="size-14 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <School className="w-7 h-7" />
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-foreground tracking-tight">
                48+
              </p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                Sekolah & Perguruan Tinggi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 rounded-xl border border-border bg-card shadow-xs">
            <div className="size-14 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <MapPin className="w-7 h-7" />
            </div>
            <div>
              <p className="font-mono text-3xl font-extrabold text-foreground tracking-tight">
                16+
              </p>
              <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                Kabupaten / Kota se-Sumatera
              </p>
            </div>
          </div>
        </div>

        {/* Top 5 Participating Institutions Card */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-sm sm:text-base text-foreground">
                Instansi Delegasi Berpartisipasi Terbanyak
              </h3>
            </div>
            <span className="text-[11px] font-mono font-semibold text-muted-foreground uppercase bg-slate-100 px-2 py-0.5 rounded">
              Rekam Historis Top 5
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {TOP_INSTITUTIONS.map((inst, index) => (
              <div
                key={index}
                className="p-3.5 rounded-lg border border-border bg-surface flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="size-6 rounded-full bg-primary-soft text-primary font-mono text-xs font-bold flex items-center justify-center">
                      #{index + 1}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-primary">
                      {inst.teams} Tim
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-foreground line-clamp-1">
                    {inst.name}
                  </h4>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  {inst.city}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
