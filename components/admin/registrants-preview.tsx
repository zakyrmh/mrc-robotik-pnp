'use client';

import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Search, X } from 'lucide-react';
import {
  documentStatuses, emptyRegistrantFilters, filterRegistrants, formatRegistrationCsv,
  getRegistrationReport, paymentStatuses, type Registrant,
} from '@/lib/admin-registrants';

const pageSize = 8;
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
const control = 'min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const button = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const statusColors = {
  DRAFT_BERKAS: 'border-[#cbd5e1] bg-muted text-[#475569]',
  SUBMITTED: 'border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]',
  VERIFIED: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
  REVISION_REQUIRED: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]',
  DISQUALIFIED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
  PENDING: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]',
  PAID: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
  EXPIRED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
  CANCELLED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
};
const statusLabels = { ...documentStatuses, ...paymentStatuses };

function Status({ status }: { status: keyof typeof statusColors }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusColors[status]}`}>{statusLabels[status]}</span>;
}

function Filter({ label, value, onChange, options, className = '' }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
  className?: string;
}) {
  return (
    <label className={`grid min-w-0 gap-1.5 text-sm font-semibold ${className}`}>
      {label}
      <select className={`${control} font-medium`} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Semua</option>
        {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select>
    </label>
  );
}

function RegistrationDetail({ row, teams }: { row: Registrant; teams: Registrant[] }) {
  const { order } = row;
  const subtotal = teams.reduce((sum, team) => sum + team.fee, 0);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <section aria-labelledby="registrant-summary">
        <h3 id="registrant-summary" className="font-display font-bold">Status pendaftaran</h3>
        <p className="mt-1 text-sm text-secondary-foreground">{row.institution} · {row.category} · Batch {row.batch}</p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="mb-1 font-medium">Berkas</dt><dd><Status status={row.documentStatus} /></dd></div>
          <div><dt className="mb-1 font-medium">Pembayaran</dt><dd><Status status={order.status} /></dd></div>
        </dl>
        {row.revisionNote && <p className="mt-3 rounded-md bg-accent-soft p-3 text-sm text-accent-strong">{row.revisionNote}</p>}
      </section>

      <section aria-labelledby="registrant-invoice" className="border-t border-border pt-5">
        <h3 id="registrant-invoice" className="font-display font-bold">Tagihan Midtrans</h3>
        <p className="mt-1 wrap-anywhere text-sm text-secondary-foreground">{order.method} · <span className="font-mono">{order.transactionId}</span></p>
        <dl className="mt-3 space-y-2 rounded-md bg-surface p-3 text-sm">
          {teams.map((team) => (
            <div key={team.code} className="flex justify-between gap-3">
              <dt>{team.name}</dt><dd className="shrink-0 font-mono tabular-nums">{currency.format(team.fee)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t border-border pt-2"><dt>Subtotal</dt><dd className="font-mono tabular-nums">{currency.format(subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt>Biaya layanan</dt><dd className="font-mono tabular-nums">{currency.format(order.serviceFee)}</dd></div>
          <div className="flex justify-between gap-3 border-t border-border pt-2 font-bold"><dt>Total tagihan</dt><dd className="font-mono tabular-nums">{currency.format(subtotal + order.serviceFee)}</dd></div>
        </dl>
        <h4 className="mt-4 text-sm font-semibold">Riwayat tagihan</h4>
        <ol className="mt-2 divide-y divide-border text-sm">
          {order.events.map((event) => (
            <li key={event.at} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <Status status={event.status} /><time dateTime={event.at} className="text-secondary-foreground">{dateTime.format(new Date(event.at))} WIB</time>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="registrant-consents" className="border-t border-border pt-5">
        <h3 id="registrant-consents" className="font-display font-bold">Log persetujuan</h3>
        {order.consents.length ? (
          <ul className="mt-2 divide-y divide-border text-sm">
            {order.consents.map((entry) => (
              <li key={entry.reference} className="py-2.5">
                <p className="font-semibold">{entry.document} <span className="font-normal text-secondary-foreground">v{entry.version}</span></p>
                <p className="mt-0.5 text-secondary-foreground"><time dateTime={entry.at}>{dateTime.format(new Date(entry.at))} WIB</time> · <span className="font-mono">{entry.reference}</span></p>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-secondary-foreground">Belum ada persetujuan tercatat.</p>}
      </section>
    </div>
  );
}

export function RegistrantsPreview({ registrants }: { registrants: Registrant[] }) {
  const [filters, setFilters] = useState(emptyRegistrantFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Registrant>();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const categories = [...new Set(registrants.map(({ category }) => category))].sort((left, right) => left.localeCompare(right, 'id-ID'));
  const matches = filterRegistrants(registrants, filters);
  const start = (page - 1) * pageSize;
  const visible = matches.slice(start, start + pageSize);
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const filtered = Object.values(filters).some(Boolean);

  function updateFilter(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(emptyRegistrantFilters);
    setPage(1);
  }

  async function exportReport(format: 'xlsx' | 'csv') {
    setExportError(false);
    setExporting(true);
    try {
      const rows = getRegistrationReport(registrants);
      if (format === 'xlsx') {
        const { default: writeXlsx } = await import('write-excel-file/browser');
        await writeXlsx(rows).toFile('mrc-xi-pendaftar-simulasi.xlsx');
      } else {
        const url = URL.createObjectURL(new Blob([formatRegistrationCsv(rows)], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mrc-xi-pendaftar-simulasi.csv';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      setExportError(true);
    } finally {
      setExporting(false);
    }
  }

  return (
    <main id="pendaftar" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Pendaftar</h1>
          <p className="mt-1 max-w-prose text-sm text-secondary-foreground">Tinjau pendaftaran tim, status berkas, dan pembayaran MRC XI. Data pada halaman ini adalah simulasi.</p>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-secondary-foreground">Ekspor seluruh data LPJ</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={exporting || !registrants.length} onClick={() => void exportReport('csv')}><Download aria-hidden="true" className="size-4" /> Unduh CSV</button>
            <button type="button" className={`${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`} disabled={exporting || !registrants.length} onClick={() => void exportReport('xlsx')}><Download aria-hidden="true" className="size-4" /> Unduh Excel</button>
          </div>
        </div>
      </header>
      {exporting && <p role="status" className="text-sm text-secondary-foreground">Menyiapkan unduhan…</p>}
      {exportError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">Laporan gagal dibuat. Coba unduh kembali.</p>}

      <section aria-labelledby="registrant-list" className="rounded-lg border border-border bg-card">
        <div className="space-y-4 p-4 sm:p-5">
          <h2 id="registrant-list" className="font-display text-lg font-bold">Daftar tim</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(14rem,1.6fr)_repeat(3,minmax(0,1fr))]">
            <label className="col-span-2 grid min-w-0 gap-1.5 text-sm font-semibold sm:col-span-1">
              Cari pendaftar
              <span className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="search" className={`${control} pl-9 font-medium placeholder:text-muted-foreground`} placeholder="Nama tim, instansi, atau kode" value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} />
              </span>
            </label>
            <Filter label="Kategori" className="col-span-2 sm:col-span-1" value={filters.category} onChange={(value) => updateFilter('category', value)} options={categories.map((category) => [category, category])} />
            <Filter label="Status berkas" value={filters.documents} onChange={(value) => updateFilter('documents', value)} options={Object.entries(documentStatuses)} />
            <Filter label="Status bayar" value={filters.payment} onChange={(value) => updateFilter('payment', value)} options={Object.entries(paymentStatuses)} />
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 text-sm">
            <p role="status" className="text-secondary-foreground">{matches.length ? `Menampilkan ${start + 1}–${start + visible.length} dari ${matches.length} tim` : 'Tidak ada tim yang ditemukan'}</p>
            {filtered && <button type="button" className="rounded-md px-2 py-1.5 font-semibold text-primary hover:bg-primary-soft" onClick={clearFilters}>Atur ulang filter</button>}
          </div>
        </div>

        {visible.length ? (
          <div role="region" aria-label="Tabel pendaftar" tabIndex={0} className="overflow-x-auto border-t border-border focus-visible:-outline-offset-4">
            <table className="w-full min-w-[48rem] text-left text-sm">
              <thead className="bg-muted text-secondary-foreground">
                <tr>{['Tim dan instansi', 'Kategori', 'Status berkas', 'Status bayar', 'Pesanan'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-semibold sm:px-5">{label}</th>)}</tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.code} className="border-t border-border even:bg-surface hover:bg-primary-soft/50">
                    <th scope="row" className="px-4 py-3 font-normal sm:px-5">
                      <button type="button" aria-haspopup="dialog" aria-label={`Lihat detail ${row.name}`} className="inline-flex items-center gap-1.5 rounded-sm text-left font-semibold text-primary underline-offset-4 hover:underline" onClick={() => {
                        setSelected(row);
                        dialog.current?.showModal();
                      }}>
                        {row.name}<ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                      </button>
                      <p className="mt-0.5 text-xs text-secondary-foreground">{row.institution}</p>
                    </th>
                    <td className="px-4 py-3 sm:px-5">{row.category}<span className="mt-0.5 block text-xs text-secondary-foreground">Batch {row.batch}</span></td>
                    <td className="px-4 py-3 sm:px-5"><Status status={row.documentStatus} /></td>
                    <td className="px-4 py-3 sm:px-5"><Status status={row.order.status} /></td>
                    <td className="px-4 py-3 whitespace-nowrap sm:px-5"><span className="font-mono text-xs tabular-nums">{row.order.code}</span><time className="mt-0.5 block text-xs text-secondary-foreground" dateTime={row.order.createdAt}>{day.format(new Date(row.order.createdAt))}</time></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="border-t border-border p-6 text-center text-sm text-secondary-foreground">
            {filtered ? 'Coba kata kunci lain atau atur ulang filter.' : 'Belum ada pendaftaran tercatat.'}
          </p>
        )}

        {pageCount > 1 && (
          <nav aria-label="Halaman daftar tim" className="flex flex-wrap items-center justify-end gap-2 border-t border-border p-3 text-sm sm:px-5">
            <span className="mr-auto text-secondary-foreground">Halaman {page} dari {pageCount}</span>
            <button type="button" aria-label="Halaman sebelumnya" className={button} disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden="true" className="size-4" /></button>
            <button type="button" aria-label="Halaman berikutnya" className={button} disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight aria-hidden="true" className="size-4" /></button>
          </nav>
        )}
      </section>

      <dialog ref={dialog} aria-labelledby="registrant-detail-title" onClose={() => setSelected(undefined)} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-xl border border-border bg-card text-foreground shadow-floating backdrop:bg-foreground/40">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:px-6">
          <div>
            <h2 id="registrant-detail-title" className="font-display text-xl font-bold">{selected?.name ?? 'Detail pendaftaran'}</h2>
            {selected && <p className="mt-1 font-mono text-xs text-secondary-foreground">{selected.code} · {selected.order.code}</p>}
          </div>
          <button type="button" aria-label="Tutup detail" className={`${button} size-11 px-0`} onClick={() => dialog.current?.close()}><X aria-hidden="true" className="size-5" /></button>
        </div>
        {selected && <RegistrationDetail row={selected} teams={registrants.filter(({ order }) => order.code === selected.order.code)} />}
      </dialog>
    </main>
  );
}
