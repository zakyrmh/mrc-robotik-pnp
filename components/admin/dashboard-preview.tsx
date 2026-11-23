'use client';

import { useState } from 'react';
import {
  Activity, AlertTriangle, BarChart3, ClipboardCheck, LayoutDashboard, LockKeyhole,
  Printer, Settings2, Table2, Users, Wallet, Zap,
} from 'lucide-react';
import { DATA_FREEZE_AT, DATA_FREEZE_LABEL } from '@/data/event-schedule';
import {
  getDashboardMetrics, type BatchFilter, type DashboardCategory,
  type DashboardSnapshot, type ScenarioName,
} from '@/lib/admin-dashboard';

const batchOptions = { all: 'Semua batch', '1': 'Batch 1', '2': 'Batch 2' } as const;
const scenarioOptions = {
  normal: 'Normal', empty: 'Kosong', overbooked: 'Overbooking', frozen: 'H-14 berlaku',
} as const;
const quotaStatuses = {
  available: { label: 'Tersedia', color: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]' },
  low: { label: 'Sisa sedikit', color: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]' },
  full: { label: 'Penuh', color: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]' },
  overbooked: { label: 'Melebihi alokasi', color: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]' },
  unconfigured: { label: 'Belum diatur', color: 'border-[#cbd5e1] bg-muted text-[#475569]' },
};
const navigation = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'kuota', label: 'Kuota kategori', icon: Table2 },
  { id: 'analitik', label: 'Analitik', icon: BarChart3 },
  { id: 'aksi', label: 'Aksi cepat', icon: Zap },
];
const actions = [
  { label: 'Verifikasi Berkas', icon: ClipboardCheck },
  { label: 'Buka/Tutup Pendaftaran', icon: Settings2 },
  { label: 'Cetak Presensi', icon: Printer },
];
const chartColors = ['var(--primary)', 'var(--accent-strong)', '#466b68', '#6a527a'];
const numbers = new Intl.NumberFormat('id-ID');
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const previewTime = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
});
const panel = 'min-w-0 rounded-lg border border-border bg-card shadow-xs';
const numeric = 'font-mono tabular-nums';
type DashboardMetrics = ReturnType<typeof getDashboardMetrics>;

function QuotaTable({ quotas }: { quotas: DashboardMetrics['quotas'] }) {
  return (
    <section id="kuota" aria-labelledby="quota-heading" className={panel}>
      <div className="px-4 py-5 sm:px-6">
        <h2 id="quota-heading" className="font-display text-xl font-bold">Kuota per kategori</h2>
      </div>
      <div role="region" aria-label="Tabel kuota per kategori" tabIndex={0} className="overflow-x-auto focus-visible:-outline-offset-4">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead className="bg-muted text-secondary-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 sm:px-6">Kategori</th>
              {['Alokasi', 'Reservasi', 'Lunas', 'Sisa'].map((label) => (
                <th key={label} scope="col" className="px-3 py-3 text-right">{label}</th>
              ))}
              <th scope="col" className="px-4 py-3 sm:px-6">Status</th>
            </tr>
          </thead>
          <tbody>
            {quotas.map((row) => {
              const status = quotaStatuses[row.status];
              return (
                <tr key={row.id} className="border-t border-border even:bg-surface">
                  <th scope="row" className="px-4 py-3 font-semibold sm:px-6">{row.name}</th>
                  {[row.allocated, row.reserved, row.paid, row.remaining].map((value, index) => (
                    <td key={index} className={`px-3 py-3 text-right ${numeric}`}>{numbers.format(value)}</td>
                  ))}
                  <td className="whitespace-nowrap px-4 py-3 sm:px-6">
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${status.color}`}>{status.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Analytics({ metrics }: { metrics: DashboardMetrics }) {
  const maxDay = Math.max(1, ...metrics.dailyPaid.map(({ count }) => count));
  const segments: string[] = [];
  let boundary = 0;
  for (const [index, { paid }] of metrics.quotas.entries()) {
    const start = boundary;
    boundary += metrics.paid ? (paid / metrics.paid) * 100 : 0;
    segments.push(`${chartColors[index]} ${start}% ${boundary}%`);
  }

  return (
    <section id="analitik" aria-labelledby="analytics-heading" className="space-y-3">
      <h2 id="analytics-heading" className="font-display text-xl font-bold">Analitik pendaftaran</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <section aria-labelledby="trend-heading" className={`${panel} p-4 sm:p-6`}>
          <h3 id="trend-heading" className="font-display text-base font-bold">Tren pembayaran lunas</h3>
          <p className="mt-1 text-sm text-secondary-foreground">Jumlah tim per hari selama tujuh hari terakhir.</p>
          {metrics.paid === 0 && <p className="mt-4 text-sm font-medium">Belum ada pembayaran lunas pada pilihan ini.</p>}
          <ul aria-label="Tim lunas per hari" className="mt-5 grid grid-cols-7 items-end gap-1.5 sm:gap-3">
            {metrics.dailyPaid.map(({ label, count }) => (
              <li key={label} className="flex min-w-0 flex-col items-center gap-2 text-center text-xs">
                <span className={`font-semibold ${numeric}`}>{numbers.format(count)}</span>
                <div aria-hidden="true" className="relative h-25 w-full rounded-sm bg-secondary sm:h-28">
                  <div className="absolute inset-x-0 bottom-0 rounded-t-sm bg-primary transition-[height] motion-reduce:transition-none" style={{ height: `${(count / maxDay) * 100}%` }} />
                </div>
                <span className="text-xs text-secondary-foreground">{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="distribution-heading" className={`${panel} p-4 sm:p-6`}>
          <h3 id="distribution-heading" className="font-display text-base font-bold">Distribusi tim lunas</h3>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            {metrics.paid > 0 ? (
              <div aria-hidden="true" className="grid size-28 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${segments.join(', ')})` }}>
                <span className={`grid size-20 place-items-center rounded-full bg-card text-2xl font-bold ${numeric}`}>
                  {numbers.format(metrics.paid)}
                </span>
              </div>
            ) : (
              <p className="w-full text-sm font-medium">Belum ada tim lunas untuk distribusi kategori.</p>
            )}
            <ul aria-label="Tim lunas per kategori" className="min-w-0 flex-1 space-y-2 text-sm">
              {metrics.quotas.map(({ id, name, paid }, index) => (
                <li key={id} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: chartColors[index] }} />
                    {name}
                  </span>
                  <span className={`shrink-0 font-semibold ${numeric}`}>{numbers.format(paid)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section aria-labelledby="revenue-heading" className={`${panel} p-4 sm:p-6`}>
        <h3 id="revenue-heading" className="font-display text-base font-bold">Pembayaran lunas per kategori</h3>
        <p className="mt-1 text-sm text-secondary-foreground">Nominal biaya pendaftaran sebelum biaya layanan.</p>
        <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.quotas.map(({ id, name, revenue }) => (
            <div key={id} className="border-t border-border pt-3">
              <dt className="text-sm text-secondary-foreground">{name}</dt>
              <dd className={`mt-1 text-base font-semibold ${numeric}`}>{rupiah.format(revenue)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </section>
  );
}

export function DashboardPreview({ categories, scenarios }: {
  categories: readonly DashboardCategory[];
  scenarios: Record<ScenarioName, DashboardSnapshot>;
}) {
  const [batch, setBatch] = useState<BatchFilter>('all');
  const [scenario, setScenario] = useState<ScenarioName>('normal');
  const snapshot = scenarios[scenario];
  const metrics = getDashboardMetrics(snapshot, categories, batch, DATA_FREEZE_AT);
  const kpis = [
    { label: 'Tim terdaftar lunas', value: numbers.format(metrics.paid), icon: Users },
    { label: 'Pembayaran lunas', value: rupiah.format(metrics.revenue), icon: Wallet },
    { label: 'Berkas menunggu verifikasi', value: numbers.format(metrics.pending), icon: ClipboardCheck },
    { label: 'Slot tersisa', value: numbers.format(metrics.remaining), icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <a href="#ringkasan" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Lewati ke ringkasan
      </a>
      <aside className="border-b border-border bg-background lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
        <div className="px-4 pt-4 pb-2 lg:px-6 lg:pt-7 lg:pb-6">
          <p className="font-display text-lg font-bold text-primary">MRC XI 2027</p>
          <p className="text-sm text-secondary-foreground">Portal panitia</p>
        </div>
        <nav aria-label="Seksi dashboard" className="flex flex-wrap gap-1 px-4 pb-3 lg:flex-col lg:px-4">
          {navigation.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary hover:bg-primary-soft lg:px-3">
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {label}
            </a>
          ))}
        </nav>
      </aside>

      <main id="ringkasan" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">Preview · Data simulasi</p>
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Dashboard Panitia</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Waktu simulasi <time dateTime={snapshot.asOf}>{previewTime.format(new Date(snapshot.asOf))} WIB</time>
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium sm:flex-none">
              Batch
              <select value={batch} onChange={(event) => setBatch(event.target.value as BatchFilter)} className="min-h-10 min-w-0 rounded-md border border-border-strong bg-card px-2 sm:px-3">
                <option value="all">{batchOptions.all}</option>
                <option value="1">{batchOptions['1']}</option>
                <option value="2">{batchOptions['2']}</option>
              </select>
            </label>
            <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium sm:flex-none">
              Skenario
              <select value={scenario} onChange={(event) => setScenario(event.target.value as ScenarioName)} className="min-h-10 min-w-0 rounded-md border border-border-strong bg-card px-2 sm:px-3">
                {Object.entries(scenarioOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </header>

        <div aria-live="polite" className="space-y-3">
          {metrics.overbooked.length > 0 && (
            <div className="flex gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <div>
                <h2 className="font-bold">Kuota melebihi alokasi</h2>
                <ul className="mt-1 space-y-1">
                  {metrics.overbooked.map(({ name, batch, excess }) => (
                    <li key={`${name}-${batch}`}>{name}, Batch {batch} — melebihi alokasi sebanyak {numbers.format(excess)} slot.</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <div className={`flex gap-3 rounded-md border p-4 text-sm ${metrics.frozen ? 'border-red-200 bg-red-50 text-red-900' : 'border-amber-200 bg-accent-soft text-amber-950'}`}>
            <LockKeyhole aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div>
              <h2 className="font-bold">{metrics.frozen ? 'Pembekuan data H-14 berlaku' : 'Batas pembekuan data H-14'}</h2>
              <p className="mt-1">
                <time dateTime={DATA_FREEZE_AT}>{DATA_FREEZE_LABEL}</time>
                {metrics.frozen && ' · Data pendaftar berstatus hanya-baca.'}
              </p>
            </div>
          </div>
        </div>

        <dl aria-label="Metrik pendaftaran" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {kpis.map(({ label, value, icon: Icon }) => (
            <div key={label} className={`${panel} flex flex-col gap-2 p-3 sm:p-5`}>
              <dt className="flex items-start gap-2 text-sm font-medium text-secondary-foreground">
                <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                {label}
              </dt>
              <dd className={`break-words text-lg font-bold tracking-tight sm:text-2xl ${numeric}`}>{value}</dd>
            </div>
          ))}
        </dl>

        <QuotaTable quotas={metrics.quotas} />
        <Analytics metrics={metrics} />

        <section id="aksi" aria-labelledby="actions-heading" className={`${panel} p-4 sm:p-6`}>
          <h2 id="actions-heading" className="font-display text-xl font-bold">Aksi cepat</h2>
          <p className="mt-1 text-sm text-secondary-foreground">Tindakan tersedia setelah dashboard terhubung ke sistem produksi.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map(({ label, icon: Icon }) => (
              <button key={label} type="button" disabled className="inline-flex min-h-10 items-center gap-2 rounded-md border border-border bg-muted px-3 text-sm font-medium text-secondary-foreground">
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
