export const documentStatuses = {
  DRAFT_BERKAS: 'Draf berkas', SUBMITTED: 'Menunggu verifikasi', VERIFIED: 'Terverifikasi',
  REVISION_REQUIRED: 'Perlu revisi', DISQUALIFIED: 'Diskualifikasi',
} as const;

export const paymentStatuses = {
  PENDING: 'Menunggu bayar', PAID: 'Lunas', EXPIRED: 'Kedaluwarsa', CANCELLED: 'Dibatalkan',
} as const;

export interface Registrant {
  code: string;
  name: string;
  institution: string;
  category: string;
  batch: 1 | 2;
  fee: number;
  documentStatus: keyof typeof documentStatuses;
  revisionNote?: string;
  order: {
    code: string;
    createdAt: string;
    method: string;
    status: keyof typeof paymentStatuses;
    serviceFee: number;
    transactionId: string;
    events: { at: string; status: keyof typeof paymentStatuses }[];
    consents: { document: string; version: string; at: string; reference: string }[];
  };
}

export const emptyRegistrantFilters = { query: '', category: '', documents: '', payment: '' };
type RegistrantFilters = typeof emptyRegistrantFilters;

export function filterRegistrants(registrants: readonly Registrant[], filters: RegistrantFilters) {
  const terms = filters.query.trim().toLocaleLowerCase('id-ID').split(/\s+/).filter(Boolean);
  return registrants.filter((row) => {
    const text = `${row.name} ${row.institution} ${row.code} ${row.order.code}`.toLocaleLowerCase('id-ID');
    return terms.every((term) => text.includes(term)) &&
      (!filters.category || row.category === filters.category) &&
      (!filters.documents || row.documentStatus === filters.documents) &&
      (!filters.payment || row.order.status === filters.payment);
  });
}

export function getRegistrationReport(registrants: readonly Registrant[]) {
  return [
    ['Kode tim', 'Nama tim', 'Instansi', 'Kategori', 'Batch', 'Status berkas', 'Kode pesanan', 'Status bayar', 'Metode bayar', 'Biaya tim (IDR)', 'Tanggal pesanan (ISO)', 'Waktu lunas (ISO)', 'Referensi Midtrans'],
    ...registrants.map((row) => [
      row.code, row.name, row.institution, row.category, row.batch, documentStatuses[row.documentStatus],
      row.order.code, paymentStatuses[row.order.status], row.order.method, row.fee, row.order.createdAt,
      row.order.events.find((event) => event.status === 'PAID')?.at ?? '', row.order.transactionId,
    ]),
  ];
}

export function formatRegistrationCsv(rows: (string | number)[][]) {
  return '\uFEFF' + rows.map((row) => row.map((value) => {
    if (typeof value === 'number') return String(value);
    const safeText = /^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(value) ? `'${value}` : value;
    return `"${safeText.replaceAll('"', '""')}"`;
  }).join(',')).join('\r\n') + '\r\n';
}
