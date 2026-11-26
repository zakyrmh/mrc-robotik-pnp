import { paymentStatuses, type Registrant } from './admin-registrants';

// DESIGN.md §13: pesanan PENDING dikunci 60 menit, lalu otomatis dibatalkan.
export const PAYMENT_WINDOW_MINUTES = 60;
// Waktu simulasi rekonsiliasi; seluruh order contoh dibuat sebelum 18 Februari 2027.
export const RECONCILED_AT = '2027-02-19T09:00:00+07:00';

export type PaymentStatus = keyof typeof paymentStatuses;

export interface Transaction {
  code: string;
  createdAt: string;
  method: string;
  status: PaymentStatus;
  serviceFee: number;
  transactionId: string;
  events: Registrant['order']['events'];
  consents: Registrant['order']['consents'];
  teams: Registrant[];
  subtotal: number;
  total: number;
  needsReconciliation: boolean;
}

// Status PENDING lewat jendela bayar tanpa event terminal = dugaan webhook tertahan.
export function isPastDue(status: PaymentStatus, createdAt: string, asOf: string) {
  return status === 'PENDING' &&
    new Date(asOf).getTime() - new Date(createdAt).getTime() > PAYMENT_WINDOW_MINUTES * 60_000;
}

export function toTransactions(registrants: readonly Registrant[], asOf = RECONCILED_AT): Transaction[] {
  const byOrder = new Map<string, Registrant[]>();
  for (const row of registrants) {
    const group = byOrder.get(row.order.code) ?? [];
    group.push(row);
    byOrder.set(row.order.code, group);
  }
  return [...byOrder].map(([code, teams]) => {
    const { order } = teams[0];
    const subtotal = teams.reduce((sum, team) => sum + team.fee, 0);
    return {
      code, createdAt: order.createdAt, method: order.method, status: order.status,
      serviceFee: order.serviceFee, transactionId: order.transactionId,
      events: order.events, consents: order.consents, teams, subtotal,
      total: subtotal + order.serviceFee,
      needsReconciliation: isPastDue(order.status, order.createdAt, asOf),
    };
  });
}

export const emptyTransactionFilters = { query: '', status: '', method: '' };
type TransactionFilters = typeof emptyTransactionFilters;

export function filterTransactions(transactions: readonly Transaction[], filters: TransactionFilters) {
  const terms = filters.query.trim().toLocaleLowerCase('id-ID').split(/\s+/).filter(Boolean);
  return transactions.filter((row) => {
    const text = `${row.code} ${row.transactionId} ${row.teams.map((team) => `${team.name} ${team.institution} ${team.code}`).join(' ')}`.toLocaleLowerCase('id-ID');
    return terms.every((term) => text.includes(term)) &&
      (!filters.status || row.status === filters.status) &&
      (!filters.method || row.method === filters.method);
  });
}

// assert-based self-check: ambang rekonsiliasi 60 menit hanya berlaku untuk PENDING.
if (process.env.NODE_ENV !== 'production' && (
  isPastDue('PENDING', '2027-02-18T09:00:00+07:00', '2027-02-18T10:00:00+07:00') !== false ||
  isPastDue('PENDING', '2027-02-18T09:00:00+07:00', '2027-02-18T10:00:01+07:00') !== true ||
  isPastDue('PAID', '2027-02-18T09:00:00+07:00', '2027-03-01T00:00:00+07:00') !== false
)) throw new Error('Ambang rekonsiliasi pembayaran MRC XI tidak sesuai.');
