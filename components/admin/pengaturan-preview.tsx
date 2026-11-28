'use client';

import { useState, type FormEvent } from 'react';
import {
  ArrowRightLeft, CircleCheck, Info, Pencil, Plus, ShieldCheck, X,
} from 'lucide-react';
import {
  adminRoles, batchConfigsPreview, batchWindowsPreview, committeePreview,
  pengaturanCategoriesPreview, pengaturanDefaultsPreview,
  type AdminRole, type BatchConfig, type CommitteeMember,
} from '@/data/admin-pengaturan-preview';
import { DATA_FREEZE_LABEL } from '@/data/event-schedule';

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const numbers = new Intl.NumberFormat('id-ID');
const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
});
const shortDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta',
});

const numeric = 'font-mono tabular-nums';
const chip = 'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold';
const fieldLabel = 'grid min-w-0 gap-1 text-xs font-medium text-secondary-foreground';
const input = 'min-h-10 w-full min-w-0 rounded-md border border-border-strong bg-background px-2.5 text-sm text-foreground caret-primary placeholder:text-muted-foreground';
const buttonOutline = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border-strong bg-background px-3 text-sm font-semibold text-primary hover:bg-primary-soft';
const buttonPrimary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover';

const quotaStyles = {
  available: { label: 'Tersedia', text: 'text-[#15803d]', bar: 'bg-primary' },
  low: { label: 'Sisa sedikit', text: 'text-[#b45309]', bar: 'bg-accent-brand' },
  full: { label: 'Penuh', text: 'text-[#b91c1c]', bar: 'bg-destructive' },
};
type QuotaKey = keyof typeof quotaStyles;

const roleStyles: Record<AdminRole, string> = {
  SUPER_ADMIN: 'border-primary/20 bg-primary-soft text-primary',
  VERIFICATOR: 'border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]',
  CHECKIN_DESK: 'border-[#cbd5e1] bg-[#f1f5f9] text-[#475569]',
};

function toDate(iso: string) {
  return new Date(`${iso}T00:00:00+07:00`);
}

function quotaStatus(config: BatchConfig) {
  const used = config.quotaReserved + config.quotaPaid;
  const remaining = Math.max(0, config.quotaAllocated - used);
  const filled = config.quotaAllocated === 0 ? 0 : Math.min(100, (used / config.quotaAllocated) * 100);
  let key: QuotaKey = 'available';
  if (remaining === 0) key = 'full';
  else if (remaining * 5 <= config.quotaAllocated) key = 'low';
  return { key, used, remaining, filled };
}

function Field({ term, value, mono = false }: { term: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={`mt-0.5 font-medium text-foreground ${mono ? numeric : ''}`}>{value}</dd>
    </div>
  );
}

function Stat({ term, value }: { term: string; value: string }) {
  return (
    <div className="bg-card px-4 py-3">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={`mt-1 text-base font-semibold ${numeric}`}>{value}</dd>
    </div>
  );
}

function BatchRow({ config }: { config: BatchConfig }) {
  const batchWindow = batchWindowsPreview[config.batch - 1];
  const { key, used, remaining, filled } = quotaStatus(config);
  const quota = quotaStyles[key];

  return (
    <div className="border-t border-border pt-3 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
        <p className="text-sm font-semibold text-foreground">Batch {config.batch}</p>
        <p className={`text-xs text-muted-foreground ${numeric}`}>
          {shortDate.format(toDate(batchWindow.startDate))} – {shortDate.format(toDate(batchWindow.endDate))}
        </p>
      </div>
      <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-sm sm:grid-cols-4">
        <Field term="Harga" value={rupiah.format(config.price)} mono />
        <Field term="Kuota" value={`${numbers.format(config.quotaAllocated)} tim`} mono />
        <Field term="Terisi" value={`${numbers.format(used)} tim`} mono />
        <div>
          <dt className="text-xs text-muted-foreground">Sisa</dt>
          <dd className={`mt-0.5 font-semibold ${numeric} ${quota.text}`}>{numbers.format(remaining)}</dd>
        </div>
      </dl>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div aria-hidden="true" className={`h-full rounded-full ${quota.bar}`} style={{ width: `${filled}%` }} />
      </div>
      <p className={`mt-1.5 text-xs text-muted-foreground ${numeric}`}>
        {numbers.format(config.quotaReserved)} direservasi · {numbers.format(config.quotaPaid)} lunas
      </p>
    </div>
  );
}

function BatchCard({ name, day, categoryId, configs, editing, onEdit, onCancel, onSave }: {
  name: string;
  day: string;
  categoryId: string;
  configs: BatchConfig[];
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [first, second] = configs;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-lg border border-border bg-card shadow-xs">
      <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="min-w-0">
          <p className={`text-xs text-muted-foreground ${numeric}`}>{day} · {categoryId}</p>
          <h3 className="mt-0.5 font-display text-base font-bold tracking-tight sm:text-lg">{name}</h3>
        </div>
        <span className={`${chip} border-primary/20 bg-primary-soft text-primary`}>2 batch</span>
      </div>

      {editing ? (
        <form onSubmit={onSave} className="flex flex-1 flex-col gap-3 px-4 py-4 sm:px-5">
          <div className="grid grid-cols-2 gap-3">
            <label className={fieldLabel}>
              Harga Batch 1 (Rp)
              <input name="price1" type="number" min={0} step={1000} required defaultValue={first.price} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Harga Batch 2 (Rp)
              <input name="price2" type="number" min={0} step={1000} required defaultValue={second.price} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Kuota Batch 1 (tim)
              <input name="quota1" type="number" min={0} required defaultValue={first.quotaAllocated} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Kuota Batch 2 (tim)
              <input name="quota2" type="number" min={0} required defaultValue={second.quotaAllocated} className={`${input} ${numeric}`} />
            </label>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Kuota tidak dapat diturunkan di bawah slot yang sudah direservasi atau lunas.
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            <button type="submit" className={buttonPrimary}>
              <CircleCheck aria-hidden="true" className="size-4" />
              Simpan perubahan
            </button>
            <button type="button" className={buttonOutline} onClick={onCancel}>
              <X aria-hidden="true" className="size-4" />
              Batal
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="space-y-3 px-4 py-4 sm:px-5">
            {configs.map((config) => <BatchRow key={config.id} config={config} />)}
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
            <span className="text-xs text-muted-foreground">Perubahan dicatat di audit log (produksi).</span>
            <button type="button" className={buttonOutline} onClick={onEdit}>
              <Pencil aria-hidden="true" className="size-4" />
              Ubah
            </button>
          </div>
        </>
      )}
    </article>
  );
}

let draftSeq = 0;

export function PengaturanPreview() {
  const [configs, setConfigs] = useState<BatchConfig[]>(() => batchConfigsPreview.map((config) => ({ ...config })));
  const [committee, setCommittee] = useState<CommitteeMember[]>(() => committeePreview.map((member) => ({ ...member })));
  const [rollover, setRollover] = useState(pengaturanDefaultsPreview.rolloverEnabled);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const totalQuota = configs.reduce((sum, config) => sum + config.quotaAllocated, 0);
  const used = configs.reduce((sum, config) => sum + config.quotaReserved + config.quotaPaid, 0);
  const activeCount = committee.filter((member) => member.isActive).length;
  const stats = [
    { term: 'Gelombang', value: '2' },
    { term: 'Total kuota', value: `${numbers.format(totalQuota)} tim` },
    { term: 'Slot tersisa', value: numbers.format(Math.max(0, totalQuota - used)) },
    { term: 'Panitia aktif', value: `${numbers.format(activeCount)} / ${numbers.format(committee.length)}` },
  ];

  function toggleRollover() {
    setRollover((previous) => !previous);
    setNotice(rollover
      ? 'Pengalihan sisa kuota otomatis dinonaktifkan (simulasi lokal).'
      : 'Pengalihan sisa kuota Batch 1 ke Batch 2 diaktifkan (simulasi lokal).');
  }

  function saveConfigs(categoryId: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setConfigs((previous) => previous.map((config) => {
      if (config.categoryId !== categoryId) return config;
      const price = Number(data.get(`price${config.batch}`)) || 0;
      const requested = Number(data.get(`quota${config.batch}`)) || 0;
      const floor = config.quotaReserved + config.quotaPaid;
      return {
        ...config,
        price: Math.max(0, price),
        quotaAllocated: Math.max(floor, requested),
      };
    }));
    setEditingCategory(null);
    const name = pengaturanCategoriesPreview.find((category) => category.id === categoryId)?.name ?? 'Kategori';
    setNotice(`Harga dan kuota ${name} disimpan (simulasi lokal).`);
  }

  function toggleMember(id: string) {
    const member = committee.find((entry) => entry.id === id);
    if (!member) return;
    const activeSuperAdmins = committee.filter((entry) => entry.isActive && entry.role === 'SUPER_ADMIN').length;
    if (member.isActive && member.role === 'SUPER_ADMIN' && activeSuperAdmins === 1) {
      setNotice('Minimal satu Super Admin harus tetap aktif (simulasi lokal).');
      return;
    }
    setCommittee((previous) => previous.map((entry) => entry.id === id ? { ...entry, isActive: !entry.isActive } : entry));
    setNotice(`${member.fullName || 'Panitia'} ${member.isActive ? 'dinonaktifkan' : 'diaktifkan'} (simulasi lokal).`);
  }

  function addMember() {
    const id = `panitia-baru-${++draftSeq}`;
    setCommittee((previous) => [...previous, { id, fullName: '', role: 'VERIFICATOR', isActive: true, createdAt: 'Hari ini' }]);
    setEditingMember(id);
    setNotice('Panitia baru ditambahkan. Lengkapi lalu simpan (simulasi lokal).');
  }

  function cancelMember(id: string) {
    if (id.startsWith('panitia-baru-')) {
      setCommittee((previous) => previous.filter((member) => member.id !== id));
      setNotice('Penambahan panitia dibatalkan.');
    }
    setEditingMember(null);
  }

  function saveMember(id: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fullName = String(data.get('fullName') ?? '').trim();
    if (!fullName) return;
    const role = String(data.get('role') ?? 'VERIFICATOR') as AdminRole;
    setCommittee((previous) => previous.map((member) => member.id === id ? { ...member, fullName, role } : member));
    setEditingMember(null);
    setNotice(`Data ${fullName} disimpan (simulasi lokal).`);
  }

  return (
    <main
      id="pengaturan"
      tabIndex={-1}
      className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 selection:bg-primary-soft selection:text-primary sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Pengaturan</h1>
          <p className="mt-1.5 max-w-prose text-sm text-secondary-foreground">
            Master gelombang, harga, kuota, dan manajemen panitia MRC XI 2027. Konfigurasi bersifat lintas kategori dan memengaruhi seluruh alur pendaftaran.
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
        <button type="button" className={buttonPrimary} onClick={addMember}>
          <Plus aria-hidden="true" className="size-4" />
          Tambah panitia
        </button>
      </header>

      <p role="status" className="min-h-5 text-sm font-medium text-[#15803d]">{notice}</p>

      <dl aria-label="Ringkasan pengaturan" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {stats.map(({ term, value }) => <Stat key={term} term={term} value={value} />)}
      </dl>

      <nav aria-label="Bagian pengaturan" className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-primary">
        <a href="#gelombang" className="rounded-sm py-1 underline-offset-4 hover:underline">Gelombang</a>
        <a href="#harga-kuota" className="rounded-sm py-1 underline-offset-4 hover:underline">Harga & kuota</a>
        <a href="#panitia" className="rounded-sm py-1 underline-offset-4 hover:underline">Panitia</a>
      </nav>

      <section id="gelombang" aria-labelledby="gelombang-heading" className="scroll-mt-16 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
          <h2 id="gelombang-heading" className="font-display text-xl font-bold">Gelombang pendaftaran</h2>
          <span className="text-sm text-secondary-foreground">· Dua batch dengan alokasi kuota per kategori</span>
          <span className={`ml-auto text-xs text-muted-foreground ${numeric}`}>Batas beku {DATA_FREEZE_LABEL}</span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {batchWindowsPreview.map((batchWindow) => {
            const rows = configs.filter((config) => config.batch === batchWindow.number);
            const allocated = rows.reduce((sum, config) => sum + config.quotaAllocated, 0);
            const filled = rows.reduce((sum, config) => sum + config.quotaReserved + config.quotaPaid, 0);
            return (
              <article key={batchWindow.number} className="rounded-lg border border-border bg-card px-4 py-4 shadow-xs sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold">Batch {batchWindow.number}</h3>
                    <p className={`mt-1 text-sm text-secondary-foreground ${numeric}`}>
                      {shortDate.format(toDate(batchWindow.startDate))} – {longDate.format(toDate(batchWindow.endDate))}
                    </p>
                  </div>
                  <span className={`${chip} border-[#bae6fd] bg-[#e0f2fe] text-[#0369a1]`}>Terjadwal</span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
                  <Field term="Kuota dialokasikan" value={`${numbers.format(allocated)} tim`} mono />
                  <Field term="Terisi" value={`${numbers.format(filled)} tim`} mono />
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Rentang buka/tutup dikelola di <a href="/admin/timeline" className="font-medium text-primary underline-offset-4 hover:underline">Jadwal Acara</a>.
                </p>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card px-4 py-4 shadow-xs sm:px-5">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <ArrowRightLeft className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold">Alih sisa kuota otomatis</h3>
            <p className="mt-1 max-w-prose text-sm leading-relaxed text-secondary-foreground">
              Jika kuota Batch 1 tidak terpenuhi hingga batas gelombang, sisa slot dialihkan ke Batch 2 dengan penyesuaian biaya pendaftaran (Syarat &amp; Ketentuan §1).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={rollover}
            aria-label="Alih sisa kuota otomatis"
            onClick={toggleRollover}
            className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-background px-3 py-2 text-sm font-semibold text-secondary-foreground"
          >
            <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${rollover ? 'bg-primary' : 'bg-border-strong'}`}>
              <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${rollover ? 'left-[1.125rem]' : 'left-0.5'}`} />
            </span>
            {rollover ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>
      </section>

      <section id="harga-kuota" aria-labelledby="harga-kuota-heading" className="scroll-mt-16 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
          <h2 id="harga-kuota-heading" className="font-display text-xl font-bold">Master harga &amp; kuota per batch</h2>
          <span className="text-sm text-secondary-foreground">· Empat kategori, dua gelombang</span>
          <span className={`ml-auto text-xs text-muted-foreground ${numeric}`}>{numbers.format(configs.length)} konfigurasi · mrc.batch_configs</span>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {pengaturanCategoriesPreview.map((category) => (
            <BatchCard
              key={category.id}
              name={category.name}
              day={category.day}
              categoryId={category.id}
              configs={configs.filter((config) => config.categoryId === category.id)}
              editing={editingCategory === category.id}
              onEdit={() => { setEditingCategory(category.id); setNotice(''); }}
              onCancel={() => setEditingCategory(null)}
              onSave={(event) => saveConfigs(category.id, event)}
            />
          ))}
        </div>
      </section>

      <section id="panitia" aria-labelledby="panitia-heading" className="scroll-mt-16 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
          <h2 id="panitia-heading" className="font-display text-xl font-bold">Manajemen panitia</h2>
          <span className="text-sm text-secondary-foreground">· Akun terikat SSO robotik-pnp.com</span>
          <span className={`ml-auto text-xs text-muted-foreground ${numeric}`}>{numbers.format(committee.length)} akun · mrc.admin_profiles</span>
        </div>

        <ul className="space-y-3">
          {committee.map((member) => {
            const role = adminRoles.find((entry) => entry.id === member.role) ?? adminRoles[1];
            return (
              <li key={member.id}>
                {editingMember === member.id ? (
                  <form onSubmit={(event) => saveMember(member.id, event)} className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card px-4 py-4 shadow-xs">
                    <label className={`${fieldLabel} min-w-48 flex-1`}>
                      Nama lengkap
                      <input name="fullName" required defaultValue={member.fullName} placeholder="Nama petugas" className={input} />
                    </label>
                    <label className={`${fieldLabel} min-w-40`}>
                      Peran
                      <select name="role" defaultValue={member.role} className={input}>
                        {adminRoles.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
                      </select>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" className={buttonPrimary}>
                        <CircleCheck aria-hidden="true" className="size-4" />
                        Simpan
                      </button>
                      <button type="button" className={buttonOutline} onClick={() => cancelMember(member.id)}>
                        <X aria-hidden="true" className="size-4" />
                        Batal
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 shadow-xs">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{member.fullName || 'Panitia baru'}</p>
                      <p className="mt-0.5 text-xs text-secondary-foreground">{role.scope}</p>
                      <p className={`mt-0.5 text-xs text-muted-foreground ${numeric}`}>Ditambahkan {member.createdAt}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`${chip} ${roleStyles[member.role]}`}>{role.label}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={member.isActive}
                        aria-label={`Status aktif ${member.fullName || 'panitia baru'}`}
                        onClick={() => toggleMember(member.id)}
                        className="inline-flex items-center gap-2 rounded-md px-1 text-xs font-semibold text-secondary-foreground"
                      >
                        <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${member.isActive ? 'bg-primary' : 'bg-border-strong'}`}>
                          <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${member.isActive ? 'left-[1.125rem]' : 'left-0.5'}`} />
                        </span>
                        {member.isActive ? 'Aktif' : 'Nonaktif'}
                      </button>
                      <button type="button" className={buttonOutline} onClick={() => { setEditingMember(member.id); setNotice(''); }}>
                        <Pencil aria-hidden="true" className="size-4" />
                        Ubah
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <p className="max-w-prose border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        Pratinjau lokal. Produksi mengikuti DESIGN.md §14: konfigurasi disimpan ke <code className={numeric}>mrc.batch_configs</code> dan <code className={numeric}>mrc.admin_profiles</code> dengan RLS, SSO <code className={numeric}>super_admin</code>, pencatatan <code className={numeric}>mrc.audit_logs</code>, reservasi kuota atomik, serta penguncian data H-14. Akun panitia dinonaktifkan alih-alih dihapus agar riwayat audit tetap utuh.
      </p>
    </main>
  );
}
