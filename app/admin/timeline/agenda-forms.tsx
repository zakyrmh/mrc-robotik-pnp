'use client';

import type { ReactNode } from 'react';
import { useActionState, useRef } from 'react';
import { toast } from 'sonner';
import { agendaSections, type AgendaEntry } from '@/lib/event-agenda';
import { updateAgenda } from './actions';

const input = 'min-h-10 w-full rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const field = 'grid min-w-0 gap-1.5 text-sm font-medium';

function AgendaForm({ edition, entry, operation, label, children }: {
  edition: string;
  entry?: string;
  operation: 'save' | 'publish' | 'unpublish' | 'delete';
  label: string;
  children?: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [, submit, pending] = useActionState<null, FormData>(async (_, data) => {
    try {
      const result = await updateAgenda(data);
      if (result.ok) {
        toast.success(result.message);
        formRef.current?.closest('details')?.removeAttribute('open');
      } else {
        toast.error(result.message, { duration: 8000 });
      }
    } catch {
      toast.error('Hasil perubahan agenda belum dapat dikonfirmasi. Muat ulang halaman.', { duration: 8000 });
    }
    return null;
  }, null);

  return (
    <form ref={formRef} action={submit} className="grid gap-3">
      <input type="hidden" name="edition" value={edition} />
      <input type="hidden" name="entry" value={entry ?? ''} />
      <input type="hidden" name="operation" value={operation} />
      {children}
      <button type="submit" disabled={pending} className={`min-h-10 justify-self-start rounded-md px-3 text-sm font-semibold disabled:opacity-60 ${operation === 'save' ? 'bg-primary text-primary-foreground hover:bg-primary-hover' : 'border border-border-strong bg-background text-foreground hover:bg-muted'}`}>
        {pending ? 'Menyimpan…' : label}
      </button>
    </form>
  );
}

export function AgendaEditor({ edition, entry }: { edition: string; entry?: AgendaEntry }) {
  return (
    <AgendaForm edition={edition} entry={entry?.id} operation="save" label={entry ? 'Simpan perubahan' : 'Simpan draf'}>
      <label className={field}>Judul agenda
        <input className={input} name="title" defaultValue={entry?.title} maxLength={120} required />
      </label>
      <label className={field}>Bagian
        <select className={input} name="section" defaultValue={entry?.section ?? 'pendaftaran'}>
          {agendaSections.map((section) => <option key={section.id} value={section.id}>{section.label}</option>)}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={field}>Tanggal mulai
          <input className={input} name="start" type="date" defaultValue={entry?.start_date} required />
        </label>
        <label className={field}>Tanggal selesai (opsional)
          <input className={input} name="end" type="date" defaultValue={entry?.end_date ?? ''} />
        </label>
        <label className={field}>Jam atau keterangan waktu
          <input className={input} name="clock" defaultValue={entry?.clock} maxLength={80} placeholder="08.00–15.00 WIB" />
        </label>
        <label className={field}>Lokasi
          <input className={input} name="location" defaultValue={entry?.location} maxLength={160} />
        </label>
      </div>
      <label className={field}>Catatan acara
        <textarea className={`${input} min-h-20 resize-y py-2`} name="note" defaultValue={entry?.note} maxLength={1000} />
      </label>
    </AgendaForm>
  );
}

export function AgendaVisibility({ edition, entry }: { edition: string; entry: AgendaEntry }) {
  return <AgendaForm edition={edition} entry={entry.id} operation={entry.is_published ? 'unpublish' : 'publish'} label={entry.is_published ? 'Jadikan draf' : 'Tayangkan'} />;
}

export function AgendaDelete({ edition, entry }: { edition: string; entry: AgendaEntry }) {
  return (
    <AgendaForm edition={edition} entry={entry.id} operation="delete" label="Arsipkan agenda">
      <label className="flex items-start gap-2 text-sm">
        <input className="mt-0.5 size-4" name="confirm" type="checkbox" required />
        Hapus agenda dari jadwal. Riwayat perubahan tetap tercatat.
      </label>
    </AgendaForm>
  );
}
