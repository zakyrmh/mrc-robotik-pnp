'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertTriangle, CircleCheck, Clock, Eye, EyeOff, Info, KeyRound, RefreshCw, Save, ShieldCheck, Wallet, Webhook,
} from 'lucide-react';
import {
  paymentChannelsPreview, paymentDefaultsPreview, paymentOrdersPreview,
  type PaymentChannel, type PaymentEnvironment, type PaymentOrder,
} from '@/data/admin-pembayaran-preview';

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const numbers = new Intl.NumberFormat('id-ID');

const numeric = 'font-mono tabular-nums';
const chip = 'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold';
const fieldLabel = 'grid min-w-0 gap-1 text-xs font-medium text-secondary-foreground';
const input = 'min-h-10 w-full min-w-0 rounded-md border border-border-strong bg-background px-2.5 text-sm text-foreground caret-primary placeholder:text-muted-foreground';
const buttonOutline = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border-strong bg-background px-3 text-sm font-semibold text-primary hover:bg-primary-soft';
const buttonPrimary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover';

const statusStyles = {
  PAID: { label: 'Lunas', chip: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]' },
  PENDING: { label: 'Menunggu bayar', chip: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]' },
  EXPIRED: { label: 'Kedaluwarsa', chip: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]' },
} satisfies Record<PaymentOrder['status'], { label: string; chip: string }>;

function Stat({ term, value }: { term: string; value: string }) {
  return (
    <div className="bg-card px-4 py-3">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={`mt-1 text-base font-semibold ${numeric}`}>{value}</dd>
    </div>
  );
}

function ChannelRow({ channel, onToggle }: { channel: PaymentChannel; onToggle: () => void }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-xs">
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-semibold text-foreground">{channel.name}</span>
          <span className="text-xs text-muted-foreground">{channel.kind}</span>
        </p>
        <p className="mt-0.5 text-xs text-secondary-foreground">{channel.provider}</p>
        <p className={`mt-1 text-xs text-muted-foreground ${numeric}`}>Biaya layanan {channel.fee}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={channel.enabled}
        aria-label={`Status kanal ${channel.name}`}
        onClick={onToggle}
        className="inline-flex shrink-0 items-center gap-2 rounded-md text-xs font-semibold text-secondary-foreground"
      >
        <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${channel.enabled ? 'bg-primary' : 'bg-border-strong'}`}>
          <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${channel.enabled ? 'left-[1.125rem]' : 'left-0.5'}`} />
        </span>
        {channel.enabled ? 'Aktif' : 'Nonaktif'}
      </button>
    </li>
  );
}

export function PembayaranPreview() {
  const [environment, setEnvironment] = useState<PaymentEnvironment>(paymentDefaultsPreview.environment);
  const [merchantId, setMerchantId] = useState(paymentDefaultsPreview.merchantId);
  const [clientKey, setClientKey] = useState(paymentDefaultsPreview.clientKey);
  const [serverKey, setServerKey] = useState(paymentDefaultsPreview.serverKey);
  const [revealKey, setRevealKey] = useState(false);
  const [expiryMinutes, setExpiryMinutes] = useState(paymentDefaultsPreview.expiryMinutes);
  const [channels, setChannels] = useState<PaymentChannel[]>(() => paymentChannelsPreview.map((channel) => ({ ...channel })));
  const [notice, setNotice] = useState('');
  const [syncCode, setSyncCode] = useState(paymentOrdersPreview[0].code);
  const [syncResult, setSyncResult] = useState<PaymentOrder | null>(null);
  const [syncError, setSyncError] = useState('');

  const enabledCount = channels.filter((channel) => channel.enabled).length;
  const sandbox = environment === 'sandbox';

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(`Konfigurasi ${sandbox ? 'sandbox' : 'produksi'} disimpan (simulasi lokal). Kunci server tidak pernah dikirim ke browser pada produksi.`);
  }

  function toggleChannel(id: string) {
    setChannels((previous) => previous.map((channel) => channel.id === id ? { ...channel, enabled: !channel.enabled } : channel));
    const channel = channels.find((entry) => entry.id === id);
    setNotice(`Kanal ${channel?.name ?? 'pembayaran'} ${channel?.enabled ? 'dinonaktifkan' : 'diaktifkan'} (simulasi lokal).`);
  }

  function runSync(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = syncCode.trim().toUpperCase();
    const order = paymentOrdersPreview.find((entry) => entry.code === code) ?? null;
    setSyncResult(order);
    setSyncError(order ? '' : `Order ${code || '(kosong)'} tidak ditemukan pada data simulasi.`);
    setNotice('');
  }

  function changeEnvironment(value: PaymentEnvironment) {
    setEnvironment(value);
    setNotice(value === 'production'
      ? 'Lingkungan produksi dipilih. Verifikasi kunci sebelum menyimpan (simulasi lokal).'
      : 'Lingkungan sandbox dipilih (simulasi lokal).');
  }

  return (
    <main
      id="pembayaran"
      tabIndex={-1}
      className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 selection:bg-primary-soft selection:text-primary sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Pembayaran</h1>
          <p className="mt-1.5 max-w-prose text-sm text-secondary-foreground">
            Konfigurasi gateway Midtrans, kanal pembayaran, dan sinkronisasi status transaksi MRC XI 2027.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`${chip} border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]`}>
              <Info aria-hidden="true" className="size-3.5" />
              Preview · Data simulasi
            </span>
            <span className={`${chip} border-primary/20 bg-primary-soft text-primary`}>
              <ShieldCheck aria-hidden="true" className="size-3.5" />
              SUPER_ADMIN
            </span>
            <span className="text-xs text-muted-foreground">Perubahan hanya tersimpan di browser sesi ini.</span>
          </div>
        </div>
        <a href="/admin/transaksi" className={buttonOutline}>
          <Wallet aria-hidden="true" className="size-4" />
          Rekonsiliasi transaksi
        </a>
      </header>

      <p role="status" className="min-h-5 text-sm font-medium text-[#15803d]">{notice}</p>

      <dl aria-label="Ringkasan konfigurasi pembayaran" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        <Stat term="Lingkungan" value={sandbox ? 'Sandbox' : 'Production'} />
        <Stat term="Kanal aktif" value={`${numbers.format(enabledCount)} / ${numbers.format(channels.length)}`} />
        <Stat term="Order uji" value={`${numbers.format(paymentOrdersPreview.length)} order`} />
        <Stat term="Batas bayar" value={`${numbers.format(expiryMinutes)} menit`} />
      </dl>

      <section
        aria-labelledby="environment-banner"
        className={`flex flex-wrap items-center gap-4 rounded-lg border px-4 py-4 sm:px-5 ${sandbox ? 'border-[#bae6fd] bg-[#e0f2fe]' : 'border-[#fde68a] bg-[#fef3c7]'}`}
      >
        <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-md bg-background/70 ${sandbox ? 'text-[#0369a1]' : 'text-[#b45309]'}`}>
          {sandbox ? <Info className="size-5" /> : <AlertTriangle className="size-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="environment-banner" className="font-display text-base font-bold">
            {sandbox ? 'Mode sandbox — tidak ada transaksi nyata' : 'Mode produksi — transaksi nyata'}
          </h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            {sandbox
              ? 'Pratinjau ini tidak memanggil Midtrans. Kode order uji dan hasil sinkronisasi di bawah adalah data simulasi.'
              : 'Kunci produksi hanya disimpan di server (environment variable tersegel). Halaman ini tidak menampilkan nilai kunci penuh.'}
          </p>
        </div>
        <span className={`${chip} ${sandbox ? 'border-[#bae6fd] bg-background text-[#0369a1]' : 'border-[#fde68a] bg-background text-[#b45309]'}`}>
          <Clock aria-hidden="true" className="size-3.5" />
          Kedaluwarsa {numbers.format(expiryMinutes)} menit
        </span>
      </section>

      <section aria-labelledby="credentials-heading" className="rounded-lg border border-border bg-card shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h2 id="credentials-heading" className="font-display text-lg font-bold tracking-tight">Kredensial Midtrans</h2>
            <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
              Snap Server Key, Client Key, dan lingkungan mengikuti PRD §4.7. Kunci sensitif disimpan sebagai secret server.
            </p>
          </div>
          <span className={`${chip} ${sandbox ? 'border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]' : 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]'}`}>
            <KeyRound aria-hidden="true" className="size-3.5" />
            {sandbox ? 'SB-Mid' : 'Mid'}
          </span>
        </div>

        <form onSubmit={saveSettings} className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5">
          <label className={fieldLabel}>
            Merchant ID
            <input name="merchantId" required value={merchantId} onChange={(event) => setMerchantId(event.currentTarget.value)} spellCheck={false} autoComplete="off" className={`${input} ${numeric}`} />
          </label>
          <label className={fieldLabel}>
            Client Key
            <input name="clientKey" required value={clientKey} onChange={(event) => setClientKey(event.currentTarget.value)} spellCheck={false} autoComplete="off" className={`${input} ${numeric}`} />
          </label>
          <div className={fieldLabel}>
            <label htmlFor="midtrans-server-key">Server Key</label>
            <span className="relative">
              <input
                id="midtrans-server-key"
                name="serverKey"
                required
                type={revealKey ? 'text' : 'password'}
                value={serverKey}
                onChange={(event) => setServerKey(event.currentTarget.value)}
                spellCheck={false}
                autoComplete="new-password"
                className={`${input} pr-11 ${numeric}`}
              />
              <button
                type="button"
                aria-label={revealKey ? 'Sembunyikan kunci server' : 'Tampilkan kunci server'}
                aria-pressed={revealKey}
                onClick={() => setRevealKey(!revealKey)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-secondary-foreground hover:text-primary"
              >
                {revealKey ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
              </button>
            </span>
          </div>
          <label className={fieldLabel}>
            Lingkungan
            <select name="environment" value={environment} onChange={(event) => changeEnvironment(event.currentTarget.value as PaymentEnvironment)} className={input}>
              <option value="sandbox">Sandbox</option>
              <option value="production">Production</option>
            </select>
          </label>
          <div className={`${fieldLabel} sm:col-span-2`}>
            <label htmlFor="midtrans-notification-url">URL notifikasi webhook</label>
            <input id="midtrans-notification-url" name="notificationUrl" readOnly value={paymentDefaultsPreview.notificationUrl} className={`${input} text-secondary-foreground ${numeric}`} />
            <span className="font-normal text-muted-foreground">Daftarkan URL ini pada dashboard Midtrans. Endpoint: <code className={numeric}>POST /api/webhooks/midtrans</code>.</span>
          </div>
          <label className={fieldLabel}>
            Batas waktu pembayaran (menit)
            <input name="expiryMinutes" type="number" min={5} max={1440} required value={expiryMinutes} onChange={(event) => setExpiryMinutes(Math.max(5, Number(event.currentTarget.value) || 0))} className={`${input} ${numeric}`} />
          </label>
          <div className="flex flex-wrap items-end gap-2 sm:justify-end">
            <button type="submit" className={buttonPrimary}>
              <Save aria-hidden="true" className="size-4" />
              Simpan konfigurasi
            </button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
            Pratinjau lokal: nilai di atas adalah kunci dummy dan tidak dikirim ke mana pun. Produksi membaca kunci dari secret Cloudflare Workers; nilai penuh tidak pernah dirender ke browser dan setiap perubahan dicatat di <code className={numeric}>mrc.audit_logs</code>.
          </p>
        </form>
      </section>

      <section aria-labelledby="channels-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
          <div>
            <h2 id="channels-heading" className="font-display text-xl font-bold">Kanal pembayaran</h2>
            <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
              Delapan metode Midtrans Core API yang tampil pada halaman pembayaran pendaftar (DESIGN §8.3).
            </p>
          </div>
          <span className={`text-xs text-muted-foreground ${numeric}`}>{numbers.format(channels.length)} kanal · {numbers.format(enabledCount)} aktif</span>
        </div>
        <ul aria-label="Daftar kanal pembayaran" className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {channels.map((channel) => (
            <ChannelRow key={channel.id} channel={channel} onToggle={() => toggleChannel(channel.id)} />
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Biaya layanan ditampilkan transparan di ringkasan checkout: QRIS memakai gross-up 0,7%, Virtual Account dan bill payment memakai tarif flat. Kanal nonaktif tidak muncul pada pemilih metode bayar.
        </p>
      </section>

      <section aria-labelledby="sync-heading" className="rounded-lg border border-border bg-card shadow-xs">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <h2 id="sync-heading" className="font-display text-lg font-bold tracking-tight">Sinkronisasi manual</h2>
          <p className="mt-1 max-w-prose text-sm text-secondary-foreground">
            Panggil status order ke Midtrans bila notifikasi webhook tertunda. Produksi memakai <code className={numeric}>GET /v2/&#123;order_id&#125;/status</code> di server.
          </p>
        </div>
        <div className="space-y-4 px-4 py-4 sm:px-5">
          <form onSubmit={runSync} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className={`${fieldLabel} flex-1`}>
              Kode order
              <input
                name="orderCode"
                required
                list="demo-orders"
                value={syncCode}
                onChange={(event) => setSyncCode(event.currentTarget.value)}
                spellCheck={false}
                autoComplete="off"
                placeholder="MRC11-20270215-XYZ12"
                className={`${input} ${numeric}`}
              />
              <datalist id="demo-orders">
                {paymentOrdersPreview.map((order) => <option key={order.code} value={order.code} />)}
              </datalist>
            </label>
            <button type="submit" className={buttonPrimary}>
              <RefreshCw aria-hidden="true" className="size-4" />
              Sinkronkan status
            </button>
          </form>

          <div aria-live="polite" className="min-h-5">
            {syncError && (
              <p role="alert" className="flex items-start gap-2 text-sm font-medium text-[#b91c1c]">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {syncError}
              </p>
            )}
          </div>

          {syncResult && (
            <div className="rounded-lg border border-border bg-secondary px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-xs text-muted-foreground ${numeric}`}>{syncResult.code}</p>
                  <h3 className="mt-0.5 font-display text-base font-bold">{syncResult.team}</h3>
                  <p className="text-sm text-secondary-foreground">{syncResult.category}</p>
                </div>
                <span className={`${chip} ${statusStyles[syncResult.status].chip}`}>
                  <CircleCheck aria-hidden="true" className="size-3.5" />
                  {syncResult.status} · {statusStyles[syncResult.status].label}
                </span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted-foreground">Nominal</dt>
                  <dd className={`mt-0.5 font-medium ${numeric}`}>{rupiah.format(syncResult.amount)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Metode</dt>
                  <dd className="mt-0.5 font-medium">{syncResult.method}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Sumber</dt>
                  <dd className="mt-0.5 font-medium">Midtrans API</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Disinkronkan</dt>
                  <dd className={`mt-0.5 font-medium ${numeric}`}>{syncResult.syncedAt}</dd>
                </div>
              </dl>
              <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                <Webhook aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                Status ini hanya ditampilkan pada pratinjau. Produksi menulis perubahan ke <code className={numeric}>mrc.orders</code> lewat server dan mencatat audit log.
              </p>
            </div>
          )}
        </div>
      </section>

      <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        Pratinjau lokal. Produksi mengikuti PRD §4.7 dan DESIGN §8.3: kredensial Midtrans sebagai secret server, webhook idempoten untuk status <code className={numeric}>mrc.orders</code>, RLS, SSO super_admin, serta pencatatan audit log. Halaman <a href="/admin/transaksi" className="font-medium text-primary underline-offset-4 hover:underline">Transaksi</a> menangani rekonsiliasi lintas order.
      </p>
    </main>
  );
}
