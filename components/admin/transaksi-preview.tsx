'use client';

import { useRef, useState } from 'react';
import {
  AlertTriangle, ArrowUpRight, ChevronLeft, ChevronRight, Clock3, Download,
  FileSpreadsheet, Receipt, Search, Wallet, X,
} from 'lucide-react';
import {
  formatRegistrationCsv, getRegistrationReport, paymentStatuses, type Registrant,
} from '@/lib/admin-registrants';
import {
  emptyTransactionFilters, filterTransactions, PAYMENT_WINDOW_MINUTES, RECONCILED_AT,
  toTransactions, type PaymentStatus, type Transaction,
} from '@/lib/admin-transaksi';

const pageSize = 8;
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' });
const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
const reconciliationTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
const control = 'min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const buttonBase = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-background disabled:text-muted-foreground';
const button = `${buttonBase} border-border-strong bg-background text-primary enabled:hover:bg-primary-soft`;
const statusColors = {
  PENDING: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]',
  PAID: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]',
  EXPIRED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
  CANCELLED: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
} as const;

function Status({ status }: { status: PaymentStatus }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${statusColors[status]}`}>{paymentStatuses[status]}</span>;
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

function TransactionDetail({ transaction }: { transaction: Transaction }) {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <section aria-labelledby="transaction-status">
        <h3 id="transaction-status" className="font-display font-bold">Status &amp; rekonsiliasi</h3>
        <p className="mt-1 wrap-anywhere text-sm text-secondary-foreground">
          {transaction.method} · <span className="font-mono">{transaction.transactionId}</span>
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="mb-1 font-medium">Status lokal</dt><dd><Status status={transaction.status} /></dd></div>
          <div><dt className="mb-1 font-medium">Jumlah tim</dt><dd className="font-mono tabular-nums">{transaction.teams.length}</dd></div>
        </dl>
        {transaction.needsReconciliation ? (
          <p role="alert" className="mt-3 flex items-start gap-2 rounded-md border border-[#fecaca] bg-[#fee2e2] p-3 text-sm text-[#b91c1c]">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            Status PENDING telah melewati jendela {PAYMENT_WINDOW_MINUTES} menit tanpa konfirmasi terminal. Periksa status di Midtrans karena ada dugaan webhook tertahan.
          </p>
        ) : (
          <p className="mt-3 rounded-md bg-surface p-3 text-sm text-secondary-foreground">Status lokal dan riwayat tagihan Midtrans sesuai; tidak ada selisih untuk direkonsiliasi.</p>
        )}
      </section>

      <section aria-labelledby="transaction-invoice" className="border-t border-border pt-5">
        <h3 id="transaction-invoice" className="font-display font-bold">Rincian biaya</h3>
        <dl className="mt-3 space-y-2 rounded-md bg-surface p-3 text-sm">
          {transaction.teams.map((team) => (
            <div key={team.code} className="flex justify-between gap-3">
              <dt>{team.name}</dt><dd className="shrink-0 font-mono tabular-nums">{currency.format(team.fee)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t border-border pt-2"><dt>Subtotal</dt><dd className="font-mono tabular-nums">{currency.format(transaction.subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt>Biaya layanan Midtrans</dt><dd className="font-mono tabular-nums">{currency.format(transaction.serviceFee)}</dd></div>
          <div className="flex justify-between gap-3 border-t border-border pt-2 font-bold"><dt>Total tagihan</dt><dd className="font-mono tabular-nums">{currency.format(transaction.total)}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="transaction-events" className="border-t border-border pt-5">
        <h3 id="transaction-events" className="font-display font-bold">Log tagihan Midtrans</h3>
        <ol className="mt-2 divide-y divide-border text-sm">
          {transaction.events.map((event) => (
            <li key={event.at} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <Status status={event.status} /><time dateTime={event.at} className="text-secondary-foreground">{dateTime.format(new Date(event.at))} WIB</time>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="transaction-consents" className="border-t border-border pt-5">
        <h3 id="transaction-consents" className="font-display font-bold">Log persetujuan</h3>
        {transaction.consents.length ? (
          <ul className="mt-2 divide-y divide-border text-sm">
            {transaction.consents.map((entry) => (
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

export function TransaksiPreview({ registrants }: { registrants: Registrant[] }) {
  const [filters, setFilters] = useState(emptyTransactionFilters);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Transaction>();
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const transactions = toTransactions(registrants);
  const methods = [...new Set(transactions.map(({ method }) => method))].sort((left, right) => left.localeCompare(right, 'id-ID'));
  const anomalies = transactions.filter(({ needsReconciliation }) => needsReconciliation);
  const matches = filterTransactions(transactions, filters);
  const start = (page - 1) * pageSize;
  const visible = matches.slice(start, start + pageSize);
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const filtered = Object.values(filters).some(Boolean);
  const kpis = [
    { label: 'Total pesanan', value: String(transactions.length), icon: Receipt },
    { label: 'Pembayaran lunas', value: currency.format(transactions.reduce((sum, row) => sum + (row.status === 'PAID' ? row.total : 0), 0)), icon: Wallet },
    { label: 'Menunggu bayar', value: String(transactions.filter(({ status }) => status === 'PENDING').length), icon: Clock3 },
    { label: 'Perlu rekonsiliasi', value: String(anomalies.length), icon: AlertTriangle },
  ];

  function updateFilter(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(emptyTransactionFilters);
    setPage(1);
  }

  async function exportReport(format: 'xlsx' | 'csv') {
    setExportError(false);
    setExporting(true);
    try {
      const rows = getRegistrationReport(registrants);
      if (format === 'xlsx') {
        const { default: writeXlsx } = await import('write-excel-file/browser');
        await writeXlsx(rows).toFile('mrc-xi-transaksi-simulasi.xlsx');
      } else {
        const url = URL.createObjectURL(new Blob([formatRegistrationCsv(rows)], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mrc-xi-transaksi-simulasi.csv';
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
    <main id="transaksi" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="mb-2 text-sm font-semibold text-primary">Preview · Data simulasi</p>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Transaksi</h1>
          <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
            Rekonsiliasi pesanan Midtrans dan ekspor LPJ keuangan MRC XI. Waktu rekonsiliasi <time dateTime={RECONCILED_AT}>{reconciliationTime.format(new Date(RECONCILED_AT))} WIB</time>. Data pada halaman ini adalah simulasi.
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-secondary-foreground">Ekspor seluruh data LPJ</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={exporting || !registrants.length} onClick={() => void exportReport('csv')}><Download aria-hidden="true" className="size-4" /> Unduh CSV</button>
            <button type="button" className={`${buttonBase} border-primary bg-primary text-primary-foreground enabled:hover:bg-primary-hover`} disabled={exporting || !registrants.length} onClick={() => void exportReport('xlsx')}><FileSpreadsheet aria-hidden="true" className="size-4" /> Unduh Excel</button>
          </div>
        </div>
      </header>
      {exporting && <p role="status" className="text-sm text-secondary-foreground">Menyiapkan unduhan…</p>}
      {exportError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">Laporan gagal dibuat. Coba unduh kembali.</p>}

      {anomalies.length > 0 && (
        <div role="status" className="flex gap-3 rounded-md border border-[#fde68a] bg-[#fef3c7] p-4 text-sm text-[#b45309]">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div>
            <h2 className="font-bold">{anomalies.length} pesanan perlu direkonsiliasi</h2>
            <p className="mt-1">Status PENDING telah melewati jendela {PAYMENT_WINDOW_MINUTES} menit tanpa konfirmasi terminal dari Midtrans. Periksa kemungkinan webhook tertahan.</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
              {anomalies.map((row) => <li key={row.code}>{row.code}</li>)}
            </ul>
          </div>
        </div>
      )}

      <dl aria-label="Ringkasan transaksi" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-3 shadow-xs sm:p-5">
            <dt className="flex items-start gap-2 text-sm font-medium text-secondary-foreground"><Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{label}</dt>
            <dd className="break-words font-mono text-lg font-bold tracking-tight tabular-nums sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="transaction-list" className="rounded-lg border border-border bg-card">
        <div className="space-y-4 p-4 sm:p-5">
          <h2 id="transaction-list" className="font-display text-lg font-bold">Daftar pesanan</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(14rem,1.6fr)_repeat(2,minmax(0,1fr))]">
            <label className="col-span-2 grid min-w-0 gap-1.5 text-sm font-semibold sm:col-span-1">
              Cari pesanan
              <span className="relative">
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="search" className={`${control} pl-9 font-medium placeholder:text-muted-foreground`} placeholder="Kode order, referensi Midtrans, atau tim" value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} />
              </span>
            </label>
            <Filter label="Status bayar" className="col-span-2 sm:col-span-1" value={filters.status} onChange={(value) => updateFilter('status', value)} options={Object.entries(paymentStatuses)} />
            <Filter label="Metode bayar" value={filters.method} onChange={(value) => updateFilter('method', value)} options={methods.map((method) => [method, method])} />
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 text-sm">
            <p role="status" className="text-secondary-foreground">{matches.length ? `Menampilkan ${start + 1}–${start + visible.length} dari ${matches.length} pesanan` : 'Tidak ada pesanan yang ditemukan'}</p>
            {filtered && <button type="button" className="rounded-md px-2 py-1.5 font-semibold text-primary hover:bg-primary-soft" onClick={clearFilters}>Atur ulang filter</button>}
          </div>
        </div>

        {visible.length ? (
          <div role="region" aria-label="Tabel transaksi" tabIndex={0} className="overflow-x-auto border-t border-border focus-visible:-outline-offset-4">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="bg-muted text-secondary-foreground">
                <tr>{['Kode pesanan', 'Metode', 'Tim', 'Total tagihan', 'Status', 'Rekonsiliasi'].map((label) => <th key={label} scope="col" className="px-4 py-3 font-semibold sm:px-5">{label}</th>)}</tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.code} className="border-t border-border even:bg-surface hover:bg-primary-soft/50">
                    <th scope="row" className="px-4 py-3 font-normal sm:px-5">
                      <button type="button" aria-haspopup="dialog" aria-label={`Lihat detail ${row.code}`} className="inline-flex items-center gap-1.5 rounded-sm text-left font-semibold text-primary underline-offset-4 hover:underline" onClick={() => {
                        setSelected(row);
                        dialog.current?.showModal();
                      }}>
                        <span className="font-mono tabular-nums">{row.code}</span><ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                      </button>
                      <p className="mt-0.5 text-xs text-secondary-foreground"><time dateTime={row.createdAt}>{day.format(new Date(row.createdAt))}</time> · <span className="font-mono">{row.transactionId}</span></p>
                    </th>
                    <td className="px-4 py-3 sm:px-5">{row.method}</td>
                    <td className="px-4 py-3 font-mono tabular-nums sm:px-5">{row.teams.length}</td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono tabular-nums sm:px-5">{currency.format(row.total)}</td>
                    <td className="px-4 py-3 sm:px-5"><Status status={row.status} /></td>
                    <td className="px-4 py-3 sm:px-5">
                      {row.needsReconciliation
                        ? <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#b45309]"><AlertTriangle aria-hidden="true" className="size-3.5" />Perlu dicek</span>
                        : <span className="whitespace-nowrap text-xs font-medium text-[#15803d]">Sesuai</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="border-t border-border p-6 text-center text-sm text-secondary-foreground">
            {filtered ? 'Coba kata kunci lain atau atur ulang filter.' : 'Belum ada pesanan tercatat.'}
          </p>
        )}

        {pageCount > 1 && (
          <nav aria-label="Halaman daftar pesanan" className="flex flex-wrap items-center justify-end gap-2 border-t border-border p-3 text-sm sm:px-5">
            <span className="mr-auto text-secondary-foreground">Halaman {page} dari {pageCount}</span>
            <button type="button" aria-label="Halaman sebelumnya" className={button} disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden="true" className="size-4" /></button>
            <button type="button" aria-label="Halaman berikutnya" className={button} disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight aria-hidden="true" className="size-4" /></button>
          </nav>
        )}
      </section>

      <dialog ref={dialog} aria-labelledby="transaction-detail-title" onClose={() => setSelected(undefined)} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-xl border border-border bg-card text-foreground shadow-floating backdrop:bg-foreground/40">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:px-6">
          <div>
            <h2 id="transaction-detail-title" className="font-display text-xl font-bold">Detail pesanan</h2>
            {selected && <p className="mt-1 font-mono text-xs tabular-nums text-secondary-foreground">{selected.code}</p>}
          </div>
          <button type="button" aria-label="Tutup detail" className={`${button} size-11 px-0`} onClick={() => dialog.current?.close()}><X aria-hidden="true" className="size-5" /></button>
        </div>
        {selected && <TransactionDetail transaction={selected} />}
      </dialog>
    </main>
  );
}
