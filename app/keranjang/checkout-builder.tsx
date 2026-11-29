'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ClipboardCheck, Plus, Trash2 } from 'lucide-react';
import { kategoriPreview } from '@/data/admin-kategori-preview';
import { paymentChannelsPreview } from '@/data/admin-pembayaran-preview';
import { DATA_FREEZE_LABEL } from '@/data/event-schedule';

const categories = kategoriPreview.filter((category) => category.active);
const channels = paymentChannelsPreview.filter((channel) => channel.enabled);
const currency = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const field = 'mt-1.5 block min-h-11 w-full min-w-0 rounded-md border border-border-strong bg-background px-3 py-2 text-base text-foreground focus:border-primary';
const panel = 'rounded-xl border border-border bg-card p-4 sm:p-6';
const title = 'font-display text-lg font-bold tracking-tight';
const amount = 'font-mono tabular-nums';
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-55';

const consents = [
  { id: 'terms', label: 'Saya menyetujui syarat dan ketentuan pendaftaran.' },
  { id: 'privacy', label: 'Saya menyetujui kebijakan privasi.' },
  { id: 'rules', label: 'Saya menyetujui rulebook kategori yang dipilih.' },
  { id: 'guardian', label: 'Saya menyatakan telah memperoleh izin tertulis orang tua atau wali untuk setiap anggota berusia di bawah 19 tahun, jika ada.' },
];

type Team = { id: string; categoryId: string; name: string; institution: string; reuseInstitution: boolean };

function emptyTeam(id: string): Team {
  return { id, categoryId: '', name: '', institution: '', reuseInstitution: true };
}

function remaining(category: (typeof categories)[number]) {
  return Math.max(0, category.quota - category.reserved - category.paid);
}

function paymentFee(subtotal: number, channelId: string) {
  if (!subtotal || !channelId) return 0;
  switch (channelId) {
    case 'qris': return Math.ceil(subtotal * 1000 / 993) - subtotal;
    case 'gopay': return Math.ceil(subtotal * 100 / 98) - subtotal;
    case 'mandiri-bill': return 4000;
    default: return 4500;
  }
}

export function CheckoutBuilder() {
  const [teams, setTeams] = useState([emptyTeam('first')]);
  const [contact, setContact] = useState({ name: '', degree: '', email: '', phone: '', institution: '' });
  const [method, setMethod] = useState('');
  const [accepted, setAccepted] = useState<string[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const nextTeamId = useRef(2);

  const used = (categoryId: string) => teams.filter((team) => team.categoryId === categoryId).length;
  const selectedTeams = teams.flatMap((team, index) => {
    const category = categories.find(({ id }) => id === team.categoryId);
    return category ? [{ ...team, index, category }] : [];
  });
  const subtotal = selectedTeams.reduce((total, { category }) => total + category.priceBatch1, 0);
  const selectedMethod = channels.find(({ id }) => id === method);
  const canAdd = teams.every(({ categoryId }) => categoryId)
    && categories.some((category) => used(category.id) < remaining(category));
  const contactReady = Boolean(
    contact.name.trim() && contact.institution.trim()
    && /^[^\s@]+@[^\s@]+$/.test(contact.email.trim())
    && /^\+?[0-9]{8,15}$/.test(contact.phone),
  );
  const teamsReady = contactReady && teams.every((team) =>
    team.categoryId && team.name.trim() && (team.reuseInstitution || team.institution.trim()),
  );
  const paymentReady = teamsReady && accepted.length === consents.length;
  const ready = paymentReady && Boolean(selectedMethod);
  const fee = paymentFee(subtotal, paymentReady ? method : '');

  function updateTeam(id: string, change: Partial<Team>) {
    setTeams((current) => current.map((team) => team.id === id ? { ...team, ...change } : team));
    if ('categoryId' in change) setAccepted((current) => current.filter((id) => id !== 'rules'));
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ready) dialog.current?.showModal();
  }

  return (
    <form onSubmit={review} className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.56fr)] lg:gap-8">
      <div className="space-y-5">
        <section aria-labelledby="contact-title" className={panel}>
          <h2 id="contact-title" className={title}>1. Data penanggung jawab</h2>
          <p className="mt-1 text-sm text-muted-foreground">Satu pembina untuk seluruh tim dalam pesanan ini.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { id: 'name', label: 'Nama lengkap', autoComplete: 'name' },
              { id: 'degree', label: 'Gelar (opsional)', autoComplete: 'off' },
              { id: 'email', label: 'Email aktif', type: 'email', autoComplete: 'email' },
              { id: 'phone', label: 'Nomor WhatsApp', type: 'tel', autoComplete: 'tel', pattern: '[+]?[0-9]{8,15}' },
              { id: 'institution', label: 'Sekolah atau instansi', autoComplete: 'organization' },
            ].map(({ id, label, type, autoComplete, pattern }) => {
              const key = id as keyof typeof contact;
              return (
                <label key={id} className="text-sm font-medium">
                  {label}
                  <input className={field} type={type ?? 'text'} autoComplete={autoComplete}
                    required={id !== 'degree'} pattern={pattern ?? (type || id === 'degree' ? undefined : '.*\\S.*')}
                    maxLength={id === 'phone' ? 16 : 160}
                    aria-describedby={id === 'phone' ? 'phone-hint' : undefined}
                    value={contact[key]} onChange={(event) => setContact({ ...contact, [key]: event.target.value })} />
                  {id === 'phone' && <span id="phone-hint" className="mt-1 block text-xs font-normal text-muted-foreground">Contoh format 081234567890</span>}
                </label>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="teams-title" className={panel}>
          <h2 id="teams-title" className={title}>2. Daftar tim lomba</h2>
          <p className="mt-1 text-sm text-muted-foreground">Pilih kategori untuk setiap tim. Harga simulasi mengikuti Batch 1.</p>
          {!contactReady && <p className="mt-2 text-sm text-primary">Lengkapi data penanggung jawab untuk mengisi daftar tim.</p>}
          <fieldset disabled={!contactReady} aria-labelledby="teams-title" className="min-w-0 disabled:opacity-60">
            {teams.map((team, index) => (
              <fieldset key={team.id} className="mt-5 min-w-0 border-t border-border pt-3">
                <legend className="pr-3 text-sm font-bold text-primary">Tim {index + 1}</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium sm:col-span-2">
                    Kategori lomba
                    <select className={field} required value={team.categoryId} onChange={(event) => updateTeam(team.id, { categoryId: event.target.value })}>
                      <option value="" disabled>Pilih kategori</option>
                      {categories.map((category) => {
                        const slots = remaining(category) - used(category.id);
                        return (
                          <option key={category.id} value={category.id} disabled={slots <= 0 && category.id !== team.categoryId}>
                            {category.name} — {remaining(category) === 0 ? 'Kuota habis' : currency.format(category.priceBatch1)}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  {team.categoryId && <p className="-mt-2 text-xs text-muted-foreground sm:col-span-2">
                    Sisa kuota simulasi setelah pilihan di keranjang: {remaining(categories.find(({ id }) => id === team.categoryId)!) - used(team.categoryId)} tim.
                  </p>}
                  <label className="text-sm font-medium">
                    Nama tim
                    <input className={field} required pattern=".*\S.*" maxLength={100} value={team.name}
                      onChange={(event) => updateTeam(team.id, { name: event.target.value })} />
                  </label>
                  <label className="text-sm font-medium">
                    Asal instansi tim
                    <input className={field + ' read-only:bg-secondary'} required={!team.reuseInstitution} pattern=".*\S.*"
                      readOnly={team.reuseInstitution} maxLength={160}
                      value={team.reuseInstitution ? contact.institution : team.institution}
                      onChange={(event) => updateTeam(team.id, { institution: event.target.value })} />
                  </label>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2">
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" className="size-4 accent-primary" checked={team.reuseInstitution}
                      onChange={(event) => updateTeam(team.id, { reuseInstitution: event.target.checked })} />
                    Gunakan instansi pembina
                  </label>
                  {teams.length > 1 && (
                    <button type="button" aria-label={`Hapus tim ${index + 1}`} className="flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-destructive hover:underline"
                      onClick={() => setTeams(teams.filter(({ id }) => id !== team.id))}>
                      <Trash2 aria-hidden="true" className="size-4" /> Hapus
                    </button>
                  )}
                </div>
              </fieldset>
            ))}
            <button type="button" disabled={!canAdd} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-primary px-3 text-sm font-semibold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-55"
              onClick={() => setTeams([...teams, emptyTeam(String(nextTeamId.current++))])}>
              <Plus aria-hidden="true" className="size-4" /> Tambah tim
            </button>
            {!canAdd && <p className="mt-2 text-xs text-muted-foreground">
              {teams.some(({ categoryId }) => !categoryId) ? 'Pilih kategori tim sebelumnya untuk menambah tim.' : 'Seluruh kuota simulasi sudah terpakai.'}
            </p>}
          </fieldset>
        </section>

        <section aria-labelledby="consent-title" className={panel}>
          <h2 id="consent-title" className={title}>3. Persetujuan pendaftaran</h2>
          <p className="mt-1 text-sm text-muted-foreground">Baca dokumen berikut sebelum mencentang persetujuan simulasi. Tautan terbuka di tab baru.</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 text-sm font-semibold text-primary">
            {[
              { href: '/syarat-dan-ketentuan', label: 'Syarat dan Ketentuan' },
              { href: '/kebijakan-privasi', label: 'Kebijakan Privasi' },
              { href: '/pengembalian-dana', label: 'Pengembalian Dana' },
              { href: '/arsip-rulebook-mrc-x', label: 'Arsip Rulebook MRC X' },
            ].map(({ href, label }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-2">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          {!teamsReady && <p className="mt-2 text-sm text-primary">Lengkapi daftar tim sebelum memberi persetujuan.</p>}
          <fieldset disabled={!teamsReady} aria-labelledby="consent-title" className="mt-3 min-w-0 divide-y divide-border disabled:opacity-60">
            {consents.map(({ id, label }) => (
              <label key={id} className="flex min-h-11 items-start gap-3 py-3 text-sm">
                <input type="checkbox" required className="mt-0.5 size-4 shrink-0 accent-primary" checked={accepted.includes(id)}
                  onChange={(event) => setAccepted(event.target.checked ? [...accepted, id] : accepted.filter((entry) => entry !== id))} />
                {label}
              </label>
            ))}
          </fieldset>
        </section>
      </div>

      <aside aria-labelledby="summary-title" className={panel + ' lg:sticky lg:top-6'}>
        <h2 id="summary-title" className={title}>Ringkasan pesanan</h2>
        <div className="mt-3 border-b border-border pb-4">
          {selectedTeams.length ? (
            <ul className="space-y-3">
              {selectedTeams.map(({ id, name, index, category }) => (
                <li key={id} className="flex items-start justify-between gap-3 text-sm">
                  <span className="min-w-0 wrap-break-word">
                    <strong>{name.trim() || `Tim ${index + 1}`}</strong>
                    <span className="block text-xs text-muted-foreground">{category.name}</span>
                  </span>
                  <span className={amount + ' shrink-0'}>{currency.format(category.priceBatch1)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">Tim muncul di sini setelah kategorinya dipilih.</p>}
        </div>

        <div className="mt-4">
          <label htmlFor="payment-method" className="block text-sm font-semibold">4. Metode pembayaran</label>
          <select id="payment-method" className={field + ' disabled:opacity-60'} required disabled={!paymentReady}
            aria-describedby={!paymentReady ? 'payment-hint' : undefined}
            value={paymentReady ? method : ''} onChange={(event) => setMethod(event.target.value)}>
            <option value="" disabled>Pilih metode pembayaran</option>
            {channels.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          {!paymentReady && <p id="payment-hint" className="mt-2 text-sm text-muted-foreground">Lengkapi data tim dan persetujuan untuk memilih metode bayar.</p>}
        </div>

        <dl aria-live="polite" className="mt-5 space-y-2 text-sm">
          <div className="flex justify-between gap-2"><dt>Subtotal pendaftaran</dt><dd className={amount}>{currency.format(subtotal)}</dd></div>
          <div className="flex justify-between gap-2">
            <dt>Biaya layanan{paymentReady && method === 'qris' ? ' (QRIS 0,7%)' : paymentReady && method === 'gopay' ? ' (GoPay 2%)' : ''}</dt>
            <dd className={amount}>{currency.format(fee)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-3 text-primary">
            <dt className="font-bold">Total bayar</dt>
            <dd className={amount + ' text-xl font-bold'}>{currency.format(subtotal + fee)}</dd>
          </div>
        </dl>
        <button type="submit" disabled={!ready} className={primary + ' mt-5 w-full'}>
          Tinjau checkout <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </aside>

      <dialog ref={dialog} aria-labelledby="review-title" className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-xl border border-border bg-card p-5 text-foreground backdrop:bg-foreground/40 sm:p-6">
        <div className="flex items-center gap-2">
          <ClipboardCheck aria-hidden="true" className="size-5 text-primary" />
          <h2 id="review-title" className={title}>Tinjauan checkout simulasi</h2>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Periksa ejaan untuk sertifikat dan kokarde. Batas perubahan data adalah {DATA_FREEZE_LABEL}.</p>
        <div className="mt-4 border-y border-border py-3 text-sm wrap-break-word">
          <p className="font-semibold">{[contact.name.trim(), contact.degree.trim()].filter(Boolean).join(', ')}</p>
          <p>{contact.institution.trim()}</p>
          <p>{contact.email.trim()} · {contact.phone}</p>
        </div>
        <ul className="divide-y divide-border text-sm">
          {selectedTeams.map(({ id, name, category, reuseInstitution, institution }) => (
            <li key={id} className="py-3 wrap-break-word">
              <strong>{name.trim()}</strong>
              <p className="text-muted-foreground">{category.name} · {(reuseInstitution ? contact.institution : institution).trim()}</p>
            </li>
          ))}
        </ul>
        <p className="border-t border-border pt-3 text-sm font-semibold">{selectedMethod?.name} · <span className={amount}>{currency.format(subtotal + fee)}</span></p>
        <p className="mt-3 text-sm text-muted-foreground">Simulasi berakhir di sini. Pesanan dan pembayaran belum dibuat.</p>
        <button type="button" className={primary + ' mt-5 w-full'} onClick={() => dialog.current?.close()}>Kembali ke keranjang</button>
      </dialog>
    </form>
  );
}
