import type { Registrant } from '@/lib/admin-registrants';

const junior = 'Line Follower Junior';
const umum = 'Line Follower Umum';
const sumo = 'Robot Sumo';
const soccer = 'Robot Soccer';

type Team = Omit<Registrant, 'order' | 'batch'>;
type SampleOrder = {
  number: number;
  method: string;
  status: Registrant['order']['status'];
  teams: Team[];
};

const sampleOrders: SampleOrder[] = [
  { number: 12, method: 'QRIS', status: 'PAID', teams: [
    { code: 'LFJ-012', name: 'Garis Khatulistiwa', institution: 'SMA Contoh Andalas', category: junior, fee: 175000, documentStatus: 'VERIFIED' },
    { code: 'RS-008', name: 'Pendorong Barat', institution: 'SMA Contoh Andalas', category: sumo, fee: 225000, documentStatus: 'SUBMITTED' },
  ] },
  { number: 11, method: 'BNI Virtual Account', status: 'PENDING', teams: [
    { code: 'SC-009', name: 'Lintas Gawang', institution: 'SMK Contoh Bukit', category: soccer, fee: 225000, documentStatus: 'DRAFT_BERKAS' },
  ] },
  { number: 10, method: 'QRIS', status: 'PAID', teams: [
    { code: 'LFU-015', name: 'Sirkuit Ranah', institution: 'Politeknik Contoh Minang', category: umum, fee: 200000, documentStatus: 'REVISION_REQUIRED', revisionNote: 'Mohon unggah ulang foto tim dengan pencahayaan yang lebih jelas.' },
  ] },
  { number: 9, method: 'BRI Virtual Account', status: 'EXPIRED', teams: [
    { code: 'RS-007', name: 'Poros Selatan', institution: 'Komunitas Contoh Selatan', category: sumo, fee: 225000, documentStatus: 'DRAFT_BERKAS' },
  ] },
  { number: 8, method: 'QRIS', status: 'PAID', teams: [
    { code: 'LFJ-011', name: 'Sensor Pagi', institution: 'SMP Contoh Harapan', category: junior, fee: 175000, documentStatus: 'SUBMITTED' },
  ] },
  { number: 7, method: 'Mandiri Bill Payment', status: 'PAID', teams: [
    { code: 'SC-008', name: 'Umpan Presisi', institution: 'Politeknik Contoh Pesisir', category: soccer, fee: 225000, documentStatus: 'VERIFIED' },
  ] },
  { number: 6, method: 'QRIS', status: 'PAID', teams: [
    { code: 'LFU-014', name: 'Jejak Datar', institution: 'Universitas Contoh Lembah', category: umum, fee: 180000, documentStatus: 'SUBMITTED' },
  ] },
  { number: 5, method: 'BNI Virtual Account', status: 'CANCELLED', teams: [
    { code: 'LFJ-010', name: 'Titik Balik', institution: 'SMA Contoh Rimba', category: junior, fee: 150000, documentStatus: 'DRAFT_BERKAS' },
  ] },
  { number: 4, method: 'QRIS', status: 'PAID', teams: [
    { code: 'RS-006', name: 'Tumpuan Baja', institution: 'Universitas Contoh Lembah', category: sumo, fee: 200000, documentStatus: 'VERIFIED' },
  ] },
  { number: 3, method: 'BRI Virtual Account', status: 'PAID', teams: [
    { code: 'SC-007', name: 'Gawang Arus', institution: 'SMK Contoh Utara', category: soccer, fee: 200000, documentStatus: 'DISQUALIFIED' },
  ] },
  { number: 2, method: 'QRIS', status: 'PAID', teams: [
    { code: 'LFJ-009', name: 'Garis Muda', institution: 'SMP Contoh Harapan', category: junior, fee: 150000, documentStatus: 'VERIFIED' },
  ] },
  { number: 1, method: 'QRIS', status: 'EXPIRED', teams: [
    { code: 'LFU-013', name: 'Navigasi Tiga', institution: 'Politeknik Contoh Minang', category: umum, fee: 180000, documentStatus: 'DRAFT_BERKAS' },
  ] },
];

export const registrantsPreview: Registrant[] = sampleOrders.flatMap((sample) => {
  const day = String(sample.number + 6).padStart(2, '0');
  const createdAt = `2027-02-${day}T09:00:00+07:00`;
  const events: Registrant['order']['events'] = [{ at: createdAt, status: 'PENDING' }];
  if (sample.status !== 'PENDING') {
    events.push({ at: `2027-02-${day}T${sample.status === 'EXPIRED' ? '10:00' : '09:12'}:00+07:00`, status: sample.status });
  }
  const subtotal = sample.teams.reduce((sum, team) => sum + team.fee, 0);
  const serviceFee = sample.method === 'QRIS' ? Math.ceil(subtotal / 0.993) - subtotal : 4500;
  const order: Registrant['order'] = {
    code: `MRC-2027-${String(sample.number).padStart(4, '0')}`, createdAt, method: sample.method,
    status: sample.status, serviceFee,
    transactionId: `SIM-MID-${sample.number}`, events,
    consents: ['Rulebook', 'Syarat dan Ketentuan', 'Kebijakan Privasi',
      ...(sample.teams.some((team) => team.category === junior) ? ['Jaminan Izin Orang Tua atau Wali'] : []),
    ].map((document, index) => ({ document, version: '1.0', at: createdAt, reference: `SIM-CNS-${sample.number}-${index + 1}` })),
  };
  return sample.teams.map((team) => ({ ...team, batch: sample.number >= 7 ? 2 : 1, order }));
});
