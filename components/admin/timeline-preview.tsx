'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertTriangle, CircleCheck, Info, Pencil, Plus, ShieldAlert, ShieldCheck, X,
} from 'lucide-react';
import {
  timelineGroups, type TimelineGroupId, type TimelineItem,
} from '@/data/admin-timeline-preview';
import { DATA_FREEZE_LABEL } from '@/data/event-schedule';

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

const visibility = {
  published: { label: 'Tayang', chip: 'border-[#bbf7d0] bg-[#dcfce7] text-[#15803d]' },
  draft: { label: 'Draf', chip: 'border-[#cbd5e1] bg-[#f1f5f9] text-[#475569]' },
};

function toDate(iso: string) {
  return new Date(`${iso}T00:00:00+07:00`);
}

function dateRange(item: TimelineItem) {
  if (!item.startDate) return '—';
  if (!item.endDate || item.endDate === item.startDate) return longDate.format(toDate(item.startDate));
  return `${shortDate.format(toDate(item.startDate))} – ${longDate.format(toDate(item.endDate))}`;
}

function Field({ term, value, mono = false }: { term: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className={`mt-0.5 font-medium text-foreground ${mono ? numeric : ''}`}>{value}</dd>
    </div>
  );
}

function TimelineCard({ item, editing, onEdit, onCancel, onSave, onToggle }: {
  item: TimelineItem;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onToggle: () => void;
}) {
  const state = item.visible ? visibility.published : visibility.draft;
  const title = item.title || 'Agenda baru';

  return (
    <article className="flex h-full min-w-0 flex-col rounded-lg border border-border bg-card shadow-xs">
      <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="min-w-0">
          <p className={`text-xs text-muted-foreground ${numeric}`}>{dateRange(item)}</p>
          <h3 className="mt-0.5 font-display text-base font-bold tracking-tight sm:text-lg">{title}</h3>
          <p className={`mt-0.5 text-sm text-secondary-foreground ${numeric}`}>
            {item.clock || 'Sepanjang hari'}{item.location ? ` · ${item.location}` : ''}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className={`${chip} ${state.chip}`}>{state.label}</span>
          {item.critical && (
            <span className={`${chip} border-[#fde68a] bg-[#fef3c7] text-[#b45309]`}>
              <AlertTriangle aria-hidden="true" className="size-3.5" />
              H-14 · Kritis
            </span>
          )}
        </div>
      </div>

      {editing ? (
        <form onSubmit={onSave} className="flex flex-1 flex-col gap-3 px-4 py-4 sm:px-5">
          <label className={fieldLabel}>
            Judul agenda
            <input name="title" required defaultValue={item.title} placeholder="Mis. Technical Meeting" className={input} />
          </label>
          <label className={fieldLabel}>
            Bagian agenda
            <select name="group" defaultValue={item.group} className={input}>
              {timelineGroups.map((group) => <option key={group.id} value={group.id}>{group.label}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={fieldLabel}>
              Tanggal buka / mulai
              <input name="startDate" type="date" required defaultValue={item.startDate} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Tanggal tutup / selesai
              <input name="endDate" type="date" defaultValue={item.endDate} className={`${input} ${numeric}`} />
            </label>
            <label className={fieldLabel}>
              Jam / keterangan waktu
              <input name="clock" defaultValue={item.clock} placeholder="Mis. 08.00–15.00 WIB" className={input} />
            </label>
            <label className={fieldLabel}>
              Lokasi
              <input name="location" defaultValue={item.location} placeholder="Mis. Gedung PKM PNP" className={input} />
            </label>
          </div>
          <label className={fieldLabel}>
            Catatan
            <textarea name="note" defaultValue={item.note} rows={2} className={`${input} min-h-20 resize-y py-2`} />
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-secondary-foreground">
            <input name="critical" type="checkbox" defaultChecked={item.critical} className="size-4" />
            Tandai sebagai tahap kritis (pembekuan data H-14)
          </label>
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
              {item.note || 'Belum ada catatan. Klik Ubah untuk melengkapinya.'}
            </p>
            {item.critical && (
              <p className={`mt-3 inline-flex items-center gap-2 rounded-md bg-[#fef3c7] px-2.5 py-1.5 text-xs font-semibold text-[#b45309]`}>
                <AlertTriangle aria-hidden="true" className="size-3.5" />
                Data menjadi hanya-baca setelah batas ini · {DATA_FREEZE_LABEL}
              </p>
            )}
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
              <Field term="Tanggal buka" value={item.startDate ? longDate.format(toDate(item.startDate)) : '—'} />
              <Field term="Tanggal tutup" value={item.endDate ? longDate.format(toDate(item.endDate)) : 'Satu hari'} />
              <Field term="Waktu" value={item.clock || 'Sepanjang hari'} />
              <Field term="Lokasi" value={item.location || '—'} />
            </dl>
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
            <button
              type="button"
              role="switch"
              aria-checked={item.visible}
              aria-label={`Status tayang ${title}`}
              onClick={onToggle}
              className="inline-flex items-center gap-2 text-sm font-medium text-secondary-foreground"
            >
              <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${item.visible ? 'bg-primary' : 'bg-border-strong'}`}>
                <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${item.visible ? 'left-[1.125rem]' : 'left-0.5'}`} />
              </span>
              {item.visible ? 'Tayang' : 'Draf'}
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
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `agenda-${draftSeq}`;
}

export function TimelinePreview({ items }: { items: readonly TimelineItem[] }) {
  const [list, setList] = useState<TimelineItem[]>(() => items.map((item) => ({ ...item })));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [overrideOn, setOverrideOn] = useState(false);

  const count = (group: TimelineGroupId) => list.filter((item) => item.group === group).length;
  const stats = [
    { term: 'Agenda', value: numbers.format(list.length) },
    { term: 'Tayang / Draf', value: `${numbers.format(list.filter((item) => item.visible).length)} / ${numbers.format(list.filter((item) => !item.visible).length)}` },
    { term: 'Hari 1 / Hari 2', value: `${numbers.format(count('hari-1'))} / ${numbers.format(count('hari-2'))}` },
    { term: 'Tahap kritis', value: numbers.format(list.filter((item) => item.critical).length) },
  ];

  function toggleVisible(id: string) {
    setList((previous) => previous.map((item) => item.id === id ? { ...item, visible: !item.visible } : item));
    const item = list.find((entry) => entry.id === id);
    setNotice(`${item?.title || 'Agenda'} ${item?.visible ? 'dijadikan draf' : 'ditayangkan'} (simulasi lokal).`);
  }

  function toggleOverride() {
    setOverrideOn((previous) => !previous);
    setNotice(overrideOn
      ? 'Override pembekuan data dinonaktifkan (simulasi lokal).'
      : 'Override pembekuan data diaktifkan — perubahan darurat dicatat di mrc.audit_logs (simulasi lokal).');
  }

  function addItem() {
    const id = `agenda-baru-${++draftSeq}`;
    const draft: TimelineItem = {
      id, title: '', group: 'pendaftaran', startDate: '', endDate: '',
      clock: '', location: '', note: '', visible: false, critical: false,
    };
    setList((previous) => [...previous, draft]);
    setEditingId(id);
    setNotice('Agenda baru ditambahkan. Lengkapi lalu simpan (simulasi lokal).');
  }

  function cancelEdit(id: string) {
    if (id.startsWith('agenda-baru-')) {
      setList((previous) => previous.filter((item) => item.id !== id));
      setNotice('Penambahan agenda dibatalkan.');
    }
    setEditingId(null);
  }

  function saveItem(id: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') ?? '').trim();
    if (!title) return;

    let nextId = id;
    if (id.startsWith('agenda-baru-')) {
      const base = slugify(title);
      nextId = base;
      for (let suffix = 2; list.some((item) => item.id === nextId); suffix += 1) nextId = `${base}-${suffix}`;
    }
    const patch: Partial<TimelineItem> = {
      id: nextId,
      title,
      group: String(data.get('group') ?? 'pendaftaran') as TimelineGroupId,
      startDate: String(data.get('startDate') ?? ''),
      endDate: String(data.get('endDate') ?? ''),
      clock: String(data.get('clock') ?? '').trim(),
      location: String(data.get('location') ?? '').trim(),
      note: String(data.get('note') ?? '').trim(),
      critical: data.get('critical') !== null,
    };
    setList((previous) => previous.map((item) => item.id === id ? { ...item, ...patch } : item));
    setEditingId(null);
    setNotice(`Perubahan pada ${title} disimpan (simulasi lokal).`);
  }

  return (
    <main
      id="timeline"
      tabIndex={-1}
      className="mx-auto w-full min-w-0 max-w-[1440px] scroll-mt-16 space-y-5 px-4 py-6 selection:bg-primary-soft selection:text-primary sm:px-6 lg:px-8 lg:py-8 xl:scroll-mt-0"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Jadwal Acara</h1>
          <p className="mt-1.5 max-w-prose text-sm text-secondary-foreground">
            Master rentang waktu dan rundown MRC XI 2027. Tahapan pendaftaran dan dua hari pelaksanaan di Gedung PKM PNP.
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
        <button type="button" className={buttonPrimary} onClick={addItem}>
          <Plus aria-hidden="true" className="size-4" />
          Tambah agenda
        </button>
      </header>

      <p role="status" className="min-h-5 text-sm font-medium text-[#15803d]">{notice}</p>

      <dl aria-label="Ringkasan jadwal" className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {stats.map(({ term, value }) => (
          <div key={term} className="bg-card px-4 py-3">
            <dt className="text-xs text-muted-foreground">{term}</dt>
            <dd className={`mt-1 text-base font-semibold ${numeric}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="override-heading" className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card px-4 py-4 shadow-xs sm:px-5">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#fef3c7] text-[#b45309]">
          <ShieldAlert className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="override-heading" className="font-display text-base font-bold">Override pembekuan data (Emergency Change Request)</h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            Batas beku berlaku {DATA_FREEZE_LABEL}. Sakelar darurat hanya untuk perubahan data tim setelah H-14; setiap penggunaan dicatat otomatis di <code className={numeric}>mrc.audit_logs</code> (<code className={numeric}>EMERGENCY_OVERRIDE_H14</code>).
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={overrideOn}
          aria-label="Override pembekuan data"
          onClick={toggleOverride}
          className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-background px-3 py-2 text-sm font-semibold text-secondary-foreground"
        >
          <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${overrideOn ? 'bg-[#b45309]' : 'bg-border-strong'}`}>
            <span className={`absolute top-0.5 size-4 rounded-full bg-background shadow-xs transition-all ${overrideOn ? 'left-[1.125rem]' : 'left-0.5'}`} />
          </span>
          {overrideOn ? 'Aktif' : 'Nonaktif'}
        </button>
      </section>

      <nav aria-label="Bagian agenda" className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-primary">
        {timelineGroups.map((group) => (
          <a key={group.id} href={`#${group.id}`} className="rounded-sm py-1 underline-offset-4 hover:underline">{group.label}</a>
        ))}
      </nav>

      {timelineGroups.map((group) => {
        const agenda = list.filter((item) => item.group === group.id);
        return (
          <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="scroll-mt-16 space-y-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
              <h2 id={`${group.id}-heading`} className="font-display text-xl font-bold">{group.label}</h2>
              {group.date ? (
                <time dateTime={group.date} className={`text-sm text-secondary-foreground ${numeric}`}>
                  {longDate.format(toDate(group.date))}
                </time>
              ) : (
                <span className={`text-sm text-secondary-foreground ${numeric}`}>{group.meta}</span>
              )}
              <span className="text-sm text-secondary-foreground">· {group.summary}</span>
              <span className={`ml-auto text-xs text-muted-foreground ${numeric}`}>
                {numbers.format(agenda.length)} agenda
              </span>
            </div>
            {agenda.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border-strong bg-card px-4 py-8 text-center text-sm text-secondary-foreground">
                Belum ada agenda pada bagian ini. Tambah agenda lalu pilih bagian ini pada kolom Bagian agenda.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
                {agenda.map((item) => (
                  <TimelineCard
                    key={item.id}
                    item={item}
                    editing={editingId === item.id}
                    onEdit={() => { setEditingId(item.id); setNotice(''); }}
                    onCancel={() => cancelEdit(item.id)}
                    onSave={(event) => saveItem(item.id, event)}
                    onToggle={() => toggleVisible(item.id)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
        Pratinjau lokal. Produksi menyimpan rentang waktu ke <code className={numeric}>mrc.batch_configs</code> (start_date/end_date) dan konfigurasi edisi dengan RLS, SSO super_admin, serta pencatatan audit log; override darurat memicu <code className={numeric}>EMERGENCY_OVERRIDE_H14</code>. Status Tayang/Draf mengendalikan tampilan agenda di beranda.
      </p>
    </main>
  );
}
