'use server';

import { revalidatePath } from 'next/cache';
import { agendaSections } from '@/lib/event-agenda';
import { checkEditionAdmin } from '@/lib/supabase/edition-admin';

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

const successMessages: Record<string, string> = {
  save: 'Agenda tersimpan.',
  publish: 'Agenda ditandai Tayang.',
  unpublish: 'Agenda dikembalikan ke draf.',
  delete: 'Agenda diarsipkan.',
};

export async function updateAgenda(form: FormData) {
  const admin = await checkEditionAdmin();
  if (admin.status !== 'authorized') return { ok: false, message: 'Sesi Super Admin diperlukan.' };

  const operation = field(form, 'operation');
  if (!['save', 'publish', 'unpublish', 'delete'].includes(operation)) {
    return { ok: false, message: 'Aksi agenda tidak dikenali.' };
  }
  if (operation === 'delete' && field(form, 'confirm') !== 'on') {
    return { ok: false, message: 'Konfirmasi penghapusan agenda.' };
  }

  const entry = field(form, 'entry') || null;
  const start = field(form, 'start');
  const end = field(form, 'end');
  const section = field(form, 'section');
  const title = field(form, 'title');
  if (operation === 'save' && (
    !title || !agendaSections.some((value) => value.id === section) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(start) || (end && (!/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start))
  )) {
    return { ok: false, message: 'Periksa judul, bagian agenda, dan rentang tanggal.' };
  }

  const { error } = await admin.supabase.rpc('manage_event_agenda', {
    p_edition: field(form, 'edition'),
    p_entry: entry,
    p_operation: operation,
    p_fields: operation === 'save' ? {
      title,
      section,
      start_date: start,
      end_date: end || null,
      clock: field(form, 'clock'),
      location: field(form, 'location'),
      note: field(form, 'note'),
    } : {},
  });
  if (error) return { ok: false, message: 'Agenda gagal diperbarui. Periksa data dan coba lagi.' };

  revalidatePath('/admin/timeline');
  revalidatePath('/');
  return { ok: true, message: successMessages[operation] };
}
