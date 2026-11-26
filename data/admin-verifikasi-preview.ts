import type { VerificationMember, VerificationTeam } from '@/lib/admin-verifikasi';
import { registrantsPreview } from './admin-registrants-preview';

const memberSamples: Record<string, VerificationMember[]> = {
  'LFJ-011': [
    { name: 'Rina Marlina', role: 'PEMBINA' },
    { name: 'Dimas Pratama', role: 'KETUA', birthDate: '2011-04-18', identityDoc: 'Kartu Pelajar' },
    { name: 'Fajar Nugraha', role: 'ANGGOTA', birthDate: '2008-02-14', identityDoc: 'Kartu Pelajar' },
  ],
  'LFJ-012': [
    { name: 'Sari Wulandari', role: 'PEMBINA' },
    { name: 'Andi Pratama', role: 'KETUA', birthDate: '2010-01-12', identityDoc: 'Kartu Pelajar' },
    { name: 'Nabila Putri', role: 'ANGGOTA', birthDate: '2009-11-30', identityDoc: 'Kartu Pelajar' },
  ],
  'LFU-014': [
    { name: 'Dedi Hartono', role: 'PEMBINA' },
    { name: 'Rangga Mahendra', role: 'KETUA' },
    { name: 'Putri Aulia', role: 'ANGGOTA' },
  ],
  'LFU-015': [
    { name: 'Yusuf Effendi', role: 'PEMBINA' },
    { name: 'Nadira Salsabila', role: 'KETUA' },
  ],
  'RS-008': [
    { name: 'Ahmad Fauzi', role: 'PEMBINA' },
    { name: 'Budi Santoso', role: 'KETUA' },
    { name: 'Rian Saputra', role: 'ANGGOTA' },
  ],
  'SC-008': [
    { name: 'Maya Anggraini', role: 'PEMBINA' },
    { name: 'Ilham Ramadhan', role: 'KETUA' },
  ],
  'RS-006': [
    { name: 'Hendra Wijaya', role: 'PEMBINA' },
    { name: 'Bagas Prakoso', role: 'KETUA' },
  ],
};

const queueOrder = ['LFJ-011', 'LFU-014', 'RS-008', 'LFU-015', 'LFJ-012', 'SC-008', 'RS-006'];

export const verifikasiPreview: VerificationTeam[] = queueOrder.flatMap((code) => {
  const row = registrantsPreview.find((team) => team.code === code);
  if (!row) return [];
  if (row.documentStatus !== 'SUBMITTED' && row.documentStatus !== 'REVISION_REQUIRED' && row.documentStatus !== 'VERIFIED') return [];
  return [{
    code: row.code,
    name: row.name,
    institution: row.institution,
    category: row.category,
    batch: row.batch,
    status: row.documentStatus,
    submittedAt: `${row.order.createdAt.slice(0, 10)}T15:30:00+07:00`,
    revisionNote: row.revisionNote,
    members: memberSamples[code] ?? [],
  }];
});
