'use client';

import { useState, type FormEvent } from 'react';
import {
  CircleCheck, Info, Pencil, Plus, ShieldCheck, X,
} from 'lucide-react';
import {
  kategoriDays, type KategoriDay, type KategoriLomba,
} from '@/data/admin-kategori-preview';

const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const numbers = new Intl.NumberFormat('id-ID');
const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
});

const numeric = 'font-mono tabular-nums';
const chip = 'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold';
const fieldLabel = 'grid min-w-0 gap-1 text-xs font-medium text-secondary-foreground';
const input = 'min-h-10 w-full min-w-0 rounded-md border border-border-strong bg-background px-2.5 text-sm text-foreground caret-primary placeholder:text-muted-foreground';
const buttonOutline = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border-strong bg-background px-3 text-sm font-semibold text-primary hover:bg-primary-soft';
const buttonPrimary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-primary bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover';

const quotaStyles = {
  available: { label: 'Tersedia', chip: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]', bar: 'bg-primary' },
  low: { label: 'Sisa sedikit', chip: 'border-[#fde68a] bg-[#fef3c7] text-[#b45309]', bar: 'bg-accent-brand' },
  full: { label: 'Penuh', chip: 'border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]', bar: 'bg-destructive' },
};
type QuotaKey = keyof typeof quotaStyles;

function quotaStatus(kategori: KategoriLomba) {
  const remaining = Math.max(0, kategori.quota - kategori.reserved - kategori.paid);
  const filled = kategori.quota === 0 ? 0 : Math.min(100, ((kategori.reserved + kategori.paid) / kategori.quota) * 100);
  let key: QuotaKey = 'available';
  if (remaining === 0) key = 'full';
  else if (remaining * 5 <= kategori.quota) key = 'low';
  return { key, remaining, filled };
}

function Field({ term, value, mono = false }: { term: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={`mt-0.5 font-medium text-foreground ${mono ? numeric : ''}`}>{value}</dd>
    </div>
  );
}

function KategoriCard({ kategori, editing, onEdit, onCancel, onSave, onToggle }: {
  kategori: KategoriLomba;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onToggle: () => void;
}) {
  const { key, remaining, filled } = quotaStatus(kategori);
  const quota = quotaStyles[key];
  const name = kategori.name || 'Kategori baru';

  return (
    <article className="flex h-full min-w-0 flex-col rounded-lg border border-border bg-card shadow-xs">
      <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="min-w-0">
          <p className={`text-xs text-muted-foreground ${numeric}`}>{kategori.id}</p>
          <h3 className="mt-0.5 font-display text-base font-bold tracking-tight sm:text-lg">{name}</h3>
          <p className="mt-0.5 text-sm text-secondary-foreground">{kategori.audience}</p>
        </div>
        <span className={`${chip} ${quota.chip}`}>{quota.label}</span>
      </div>

      {editing ? (
        <form onSubmit={onSave} className="flex flex-1 flex-col gap-3 px-4 py-4 sm:px-5">
          <label className={fieldLabel}>
            Nama kategori
            <input name="name" required defaultValue={kategori.name} placeholder="Mis. Robot Sumo Battle 3 kg" className={input} />
          </label>
          <label className={fieldLabel}>
            Deskripsi
            <textarea name="description" defaultValue={kategori.description} rows={2} className={`${input} min-h-20 resize-y py-2`} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={fieldLabel}>
              Biaya Batch 1 (Rp)
              <input name="price1" type="number" min={0} required defaultValue={kategori.priceBatch1} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Biaya Batch 2 (Rp)
              <input name="price2" type="number" min={0} required defaultValue={kategori.priceBatch2} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Target kuota (tim)
              <input name="quota" type="number" min={0} required defaultValue={kategori.quota} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Maks. anggota / tim
              <input name="members" type="number" min={1} required defaultValue={kategori.maxMembers} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Hari pelaksanaan
              <select name="day" defaultValue={kategori.day} className={input}>
                {kategoriDays.map((day) => <option key={day.id} value={day.id}>{day.label}</option>)}
              </select>
            </label>
            <label className={fieldLabel}>
              Batas usia
              <select name="maxAge" defaultValue={kategori.maxAge ?? ''} className={input}>
                <option value="">Tanpa batas</option>
                <option value="18">Di bawah 19 tahun (Junior)</option>
              </select>
            </label>
          </div>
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
          <div className="px-4 py-4 sm:px-5">
            <p className="max-w-prose text-sm leading-relaxed text-secondary-foreground">
              {kategori.description || 'Belum ada deskripsi. Klik Ubah untuk melengkapinya.'}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
              <Field term="Biaya Batch 1" value={rupiah.format(kategori.priceBatch1)} mono />
              <Field term="Biaya Batch 2" value={rupiah.format(kategori.priceBatch2)} mono />
              <Field term="Target kuota" value={`${numbers.format(kategori.quota)} tim`} mono />
              <Field term="Maks. anggota" value={`${numbers.format(kategori.maxMembers)} orang`} mono />
              <Field term="Batas usia" value={kategori.maxAge === null ? 'Tanpa batas' : `< ${kategori.maxAge + 1} tahun`} />
              <Field term="Jenjang" value={kategori.audience} />
            </dl>
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-secondary-foreground">Kuota terisi</span>
                <span className={`font-semibold ${numeric}`}>
                  {numbers.format(kategori.reserved + kategori.paid)} / {numbers.format(kategori.quota)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div aria-hidden="true" className={`h-full rounded-full ${quota.bar}`} style={{ width: `${filled}%` }} />
              </div>
              <p className={`mt-2 text-xs text-secondary-foreground ${numeric}`}>
                {numbers.format(remaining)} slot tersisa · {numbers.format(kategori.reserved)} direservasi
              </p>
            </div>
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
            <button
              type="button"
              role="switch"
              aria-checked={kategori.active}
              aria-label={`Status aktif ${name}`}
              onClick={onToggle}
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-foreground"
            >
              <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${kategori.active ? 'bg-primary' : 'bg-border-strong'}`}>
                <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${kategori.active ? 'left-[1.125rem]' : 'left-0.5'}`} />
              </span>
              {kategori.active ? 'Aktif' : 'Nonaktif'}
            </button>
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

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `kategori-${draftSeq}`;
}

export function KategoriPreview({ categories }: { categories: readonly KategoriLomba[] }) {
  const [items, setItems] = useState<KategoriLomba[]>(() => categories.map((category) => ({ ...category })));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const totals = items.reduce((sum, category) => ({
    quota: sum.quota + category.quota,
    used: sum.used + category.reserved + category.paid,
    active: sum.active + (category.active ? 1 : 0),
  }), { quota: 0, used: 0, active: 0 });
  const stats = [
    { term: 'Kategori', value: numbers.format(items.length) },
    { term: 'Aktif / Nonaktif', value: `${numbers.format(totals.active)} / ${numbers.format(items.length - totals.active)}` },
    { term: 'Total kuota', value: `${numbers.format(totals.quota)} tim` },
    { term: 'Slot tersisa', value: numbers.format(Math.max(0, totals.quota - totals.used)) },
  ];

  function toggleActive(id: string) {
    setItems((previous) => previous.map((category) => category.id === id ? { ...category, active: !category.active } : category));
    const category = items.find((entry) => entry.id === id);
    setNotice(`${category?.name || 'Kategori'} ${category?.active ? 'dinonaktifkan' : 'diaktifkan'} (simulasi lokal).`);
  }

  function addCategory() {
    const id = `kategori-baru-${++draftSeq}`;
    const draft: KategoriLomba = {
      id, name: '', audience: 'Pelajar, mahasiswa, dan umum', description: '', day: 'hari-1',
      priceBatch1: 150_000, priceBatch2: 175_000, quota: 0, reserved: 0, paid: 0,
      maxMembers: 3, maxAge: null, active: true,
    };
    setItems((previous) => [...previous, draft]);
    setEditingId(id);
    setNotice('Kategori baru ditambahkan. Lengkapi lalu simpan (simulasi lokal).');
  }

  function cancelEdit(id: string) {
    if (id.startsWith('kategori-baru-')) {
      setItems((previous) => previous.filter((category) => category.id !== id));
      setNotice('Penambahan kategori dibatalkan.');
    }
    setEditingId(null);
  }

  function saveCategory(id: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    if (!name) return;

    let nextId = id;
    if (id.startsWith('kategori-baru-')) {
      const base = slugify(name);
      nextId = base;
      for (let suffix = 2; items.some((category) => category.id === nextId); suffix += 1) nextId = `${base}-${suffix}`;
    }
    const maxAge = String(data.get('maxAge') ?? '');
    const patch: Partial<KategoriLomba> = {
      id: nextId,
      name,
      description: String(data.get('description') ?? '').trim(),
      day: String(data.get('day') ?? 'hari-1') as KategoriDay,
      priceBatch1: Math.max(0, Number(data.get('price1')) || 0),
      priceBatch2: Math.max(0, Number(data.get('price2')) || 0),
      quota: Math.max(0, Number(data.get('quota')) || 0),
      maxMembers: Math.max(1, Number(data.get('members')) || 1),
      maxAge: maxAge === '' ? null : Number(maxAge),
    };
    setItems((previous) => previous.map((category) => category.id === id ? { ...category, ...patch } : category));
    setEditingId(null);
    setNotice(`Perubahan pada ${name} disimpan (simulasi lokal).`);
  }

  return (
    <main
      id="kategori"
      tabIndex={-1}
      className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 selection:bg-primary-soft selection:text-primary sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Kategori Lomba</h1>
          <p className="mt-1.5 max-w-prose text-sm text-secondary-foreground">
            Master kategori, biaya pendaftaran, dan kuota MRC XI 2027. Empat cabang lomba dalam dua hari pelaksanaan.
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
        <button type="button" className={buttonPrimary} onClick={addCategory}>
          <Plus aria-hidden="true" className="size-4" />
          Tambah kategori
        </button>
      </header>

      <p role="status" className="min-h-5 text-sm font-medium text-[#15803d]">{notice}</p>

      <dl aria-label="Ringkasan kategori" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {stats.map(({ term, value }) => (
          <div key={term} className="bg-card px-4 py-3">
            <dt className="text-xs text-muted-foreground">{term}</dt>
            <dd className={`mt-1 text-base font-semibold ${numeric}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label="Bagian kategori" className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-primary">
        {kategoriDays.map((day) => (
          <a key={day.id} href={`#${day.id}`} className="rounded-sm py-1 underline-offset-4 hover:underline">{day.label}</a>
        ))}
      </nav>

      {kategoriDays.map((day) => {
        const list = items.filter((category) => category.day === day.id);
        const dayQuota = list.reduce((sum, category) => sum + category.quota, 0);
        return (
          <section key={day.id} id={day.id} aria-labelledby={`${day.id}-heading`} className="scroll-mt-16 space-y-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
              <h2 id={`${day.id}-heading`} className="font-display text-xl font-bold">{day.label}</h2>
              <time dateTime={day.date} className="text-sm text-secondary-foreground">
                {longDate.format(new Date(`${day.date}T00:00:00+07:00`))}
              </time>
              <span className="text-sm text-secondary-foreground">· {day.summary}</span>
              <span className={`ml-auto text-xs text-muted-foreground ${numeric}`}>
                {numbers.format(list.length)} kategori · {numbers.format(dayQuota)} slot
              </span>
            </div>
            {list.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong bg-card px-4 py-8 text-center text-sm text-secondary-foreground">
                Belum ada kategori pada hari ini. Tambah kategori lalu pilih hari ini pada kolom Hari pelaksanaan.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
                {list.map((category) => (
                  <KategoriCard
                    key={category.id}
                    kategori={category}
                    editing={editingId === category.id}
                    onEdit={() => { setEditingId(category.id); setNotice(''); }}
                    onCancel={() => cancelEdit(category.id)}
                    onSave={(event) => saveCategory(category.id, event)}
                    onToggle={() => toggleActive(category.id)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        Pratinjau lokal. Produksi menyimpan perubahan ke tabel kategori dan konfigurasi batch dengan RLS, SSO super_admin,
        pencatatan audit log, serta penguncian data H-14. Kategori dinonaktifkan alih-alih dihapus agar riwayat tim tetap utuh.
      </p>
    </main>
  );
}
