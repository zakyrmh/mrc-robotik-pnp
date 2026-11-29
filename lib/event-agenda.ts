export const agendaSections = [
  { id: 'pendaftaran', label: 'Tahapan & Pendaftaran' },
  { id: 'hari-1', label: 'Hari 1' },
  { id: 'hari-2', label: 'Hari 2' },
] as const;

export type AgendaEntry = {
  id: string;
  section: (typeof agendaSections)[number]['id'];
  title: string;
  start_date: string;
  end_date: string | null;
  clock: string;
  location: string;
  note: string;
  is_published: boolean;
};

export const agendaColumns = 'id, section, title, start_date, end_date, clock, location, note, is_published';

export const formatJakartaDateTime = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta',
});

const dateOnly = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });

export function formatAgendaDate(start: string, end: string | null) {
  const first = new Date(`${start}T00:00:00Z`);
  if (!end || start === end) return dateOnly.format(first);
  return dateOnly.formatRange(first, new Date(`${end}T00:00:00Z`));
}
