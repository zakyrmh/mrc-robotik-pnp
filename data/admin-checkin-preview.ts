import type { CheckinMember, CheckinTeam } from '@/lib/admin-checkin';

const junior = 'Line Follower Junior';
const umum = 'Line Follower Umum';
const sumo = 'Robot Sumo';
const soccer = 'Robot Soccer';

type Role = CheckinMember['role'];
type Extra = Partial<Pick<CheckinMember, 'promoOptOut' | 'sharedBadgeTeam' | 'attendedAt' | 'badgeDeliveredAt' | 'badgeReceivedBy'>>;

function member(id: string, name: string, role: Role, extra: Extra = {}): CheckinMember {
  return { id, name, role, ...extra };
}

/** Hari 1 = 6 Maret 2027, Hari 2 = 7 Maret 2027 (H-14 jatuh 20 Februari 2027). */
function stamp(day: 1 | 2, clock: string) {
  return `2027-03-0${day + 5}T${clock}:00+07:00`;
}

export const checkinPreview: CheckinTeam[] = [
  {
    code: 'LFJ-012', name: 'Garis Khatulistiwa', institution: 'SMA Contoh Andalas',
    category: junior, day: 1, status: 'VERIFIED',
    members: [
      member('lfj012-1', 'Ahmad Fauzi, S.Pd.', 'PEMBINA', { attendedAt: stamp(1, '08:12'), badgeDeliveredAt: stamp(1, '08:12') }),
      member('lfj012-2', 'Budi Santoso', 'KETUA', { attendedAt: stamp(1, '08:14'), badgeDeliveredAt: stamp(1, '08:14') }),
      // TC-CHK-002: kokarde diambil Ketua, anggota belum hadir; TC-CHK-003 menyusul tanpa kokarde baru.
      member('lfj012-3', 'Siti Rahma', 'ANGGOTA', { promoOptOut: true, badgeDeliveredAt: stamp(1, '08:14'), badgeReceivedBy: 'Budi Santoso (Ketua tim)' }),
      member('lfj012-4', 'Rizky Pratama', 'ANGGOTA'),
    ],
  },
  {
    code: 'RS-008', name: 'Pendorong Barat', institution: 'SMA Contoh Andalas',
    category: sumo, day: 1, status: 'VERIFIED',
    members: [
      // Modul D: pembina kanonik yang sama, kokarde sudah diserahkan pada LFJ-012.
      member('rs008-1', 'Ahmad Fauzi, S.Pd.', 'PEMBINA', { sharedBadgeTeam: 'Garis Khatulistiwa (LFJ-012)' }),
      member('rs008-2', 'Dimas Ardiansyah', 'KETUA'),
      member('rs008-3', 'Nadia Putri', 'ANGGOTA'),
    ],
  },
  {
    code: 'LFJ-009', name: 'Garis Muda', institution: 'SMP Contoh Harapan',
    category: junior, day: 1, status: 'VERIFIED',
    members: [
      member('lfj009-1', 'Yulia Ningsih', 'PEMBINA', { attendedAt: stamp(1, '07:58'), badgeDeliveredAt: stamp(1, '07:58') }),
      member('lfj009-2', 'Fajar Ramadhan', 'KETUA', { attendedAt: stamp(1, '07:58'), badgeDeliveredAt: stamp(1, '07:58') }),
      member('lfj009-3', 'Putri Aulia', 'ANGGOTA', { attendedAt: stamp(1, '07:58'), badgeDeliveredAt: stamp(1, '07:58') }),
    ],
  },
  {
    code: 'RS-006', name: 'Tumpuan Baja', institution: 'Universitas Contoh Lembah',
    category: sumo, day: 1, status: 'VERIFIED',
    members: [
      member('rs006-1', 'Dr. Hendra Wijaya, M.T.', 'PEMBINA'),
      member('rs006-2', 'Tegar Munandar', 'KETUA'),
      member('rs006-3', 'Intan Permata', 'ANGGOTA'),
    ],
  },
  {
    code: 'LFJ-010', name: 'Titik Balik', institution: 'SMA Contoh Rimba',
    category: junior, day: 1, status: 'DRAFT_BERKAS',
    members: [
      member('lfj010-1', 'Ratna Sari', 'PEMBINA'),
      member('lfj010-2', 'Ilham Maulana', 'KETUA'),
      member('lfj010-3', 'Dewi Anggraini', 'ANGGOTA'),
    ],
  },
  {
    code: 'LFU-015', name: 'Sirkuit Ranah', institution: 'Politeknik Contoh Minang',
    category: umum, day: 2, status: 'VERIFIED',
    members: [
      member('lfu015-1', 'Roni Saputra', 'KETUA'),
      member('lfu015-2', 'Mega Lestari', 'ANGGOTA'),
      member('lfu015-3', 'Bagus Setiawan', 'ANGGOTA'),
    ],
  },
  {
    code: 'SC-008', name: 'Umpan Presisi', institution: 'Politeknik Contoh Pesisir',
    category: soccer, day: 2, status: 'VERIFIED',
    members: [
      member('sc008-1', 'Dr. Marwan Efendi', 'PEMBINA'),
      member('sc008-2', 'Andre Kurnia', 'KETUA'),
      member('sc008-3', 'Nabila Zahra', 'ANGGOTA', { promoOptOut: true }),
      member('sc008-4', 'Farhan Akbar', 'ANGGOTA'),
    ],
  },
  {
    code: 'LFU-014', name: 'Jejak Datar', institution: 'Universitas Contoh Lembah',
    category: umum, day: 2, status: 'VERIFIED',
    members: [
      member('lfu014-1', 'Sinta Maharani', 'KETUA'),
      member('lfu014-2', 'Reza Ananda', 'ANGGOTA'),
      member('lfu014-3', 'Gilang Pratama', 'ANGGOTA'),
    ],
  },
  {
    code: 'SC-007', name: 'Gawang Arus', institution: 'SMK Contoh Utara',
    category: soccer, day: 2, status: 'DISQUALIFIED',
    members: [
      member('sc007-1', 'Vera Oktaviani', 'PEMBINA'),
      member('sc007-2', 'Dedi Kurniawan', 'KETUA'),
      member('sc007-3', 'Laras Wulandari', 'ANGGOTA'),
    ],
  },
];
