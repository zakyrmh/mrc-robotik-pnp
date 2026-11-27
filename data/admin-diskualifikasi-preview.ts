import type { BeritaAcaraCase, DisqualificationTeam } from '@/lib/admin-diskualifikasi';

const junior = 'Line Follower Junior';
const umum = 'Line Follower Umum';
const sumo = 'Robot Sumo';
const soccer = 'Robot Soccer';

function stamp(day: 1 | 2, clock: string) {
  return `2027-03-0${day + 5}T${clock}:00+07:00`;
}

/** Kode/status tim yang tumpang tindih sengaja dijaga konsisten dengan data/admin-checkin-preview.ts. */
export const diskualifikasiPreview: DisqualificationTeam[] = [
  { code: 'LFJ-012', name: 'Garis Khatulistiwa', institution: 'SMA Contoh Andalas', category: junior, leader: 'Budi Santoso', status: 'VERIFIED' },
  { code: 'RS-008', name: 'Pendorong Barat', institution: 'SMA Contoh Andalas', category: sumo, leader: 'Dimas Ardiansyah', status: 'VERIFIED' },
  { code: 'LFJ-009', name: 'Garis Muda', institution: 'SMP Contoh Harapan', category: junior, leader: 'Fajar Ramadhan', status: 'VERIFIED' },
  { code: 'RS-006', name: 'Tumpuan Baja', institution: 'Universitas Contoh Lembah', category: sumo, leader: 'Tegar Munandar', status: 'VERIFIED' },
  { code: 'LFU-015', name: 'Sirkuit Ranah', institution: 'Politeknik Contoh Minang', category: umum, leader: 'Roni Saputra', status: 'VERIFIED' },
  { code: 'SC-008', name: 'Umpan Presisi', institution: 'Politeknik Contoh Pesisir', category: soccer, leader: 'Andre Kurnia', status: 'VERIFIED' },
  { code: 'LFU-014', name: 'Jejak Datar', institution: 'Universitas Contoh Lembah', category: umum, leader: 'Reza Ananda', status: 'VERIFIED' },
  { code: 'LFJ-010', name: 'Titik Balik', institution: 'SMA Contoh Rimba', category: junior, leader: 'Ilham Maulana', status: 'DRAFT_BERKAS' },
  { code: 'SC-003', name: 'Arus Timur', institution: 'SMK Contoh Pesisir', category: soccer, leader: 'Bagas Pratama', status: 'SUBMITTED' },
  { code: 'LFU-011', name: 'Rel Tunggal', institution: 'SMA Contoh Utara', category: umum, leader: 'Nadia Safitri', status: 'REVISION_REQUIRED' },
  // Dua kasus arsip di bawah: status tim sudah DISQUALIFIED.
  { code: 'SC-007', name: 'Gawang Arus', institution: 'SMK Contoh Utara', category: soccer, leader: 'Dedi Kurniawan', status: 'DISQUALIFIED' },
  { code: 'RS-002', name: 'Baja Lengkung', institution: 'SMK Contoh Selatan', category: sumo, leader: 'Gilang Ramadhan', status: 'DISQUALIFIED' },
];

export const beritaAcaraCases: BeritaAcaraCase[] = [
  {
    number: 'MRCXI/BA/2027/001', teamCode: 'RS-002', teamName: 'Baja Lengkung',
    category: sumo, institution: 'SMK Contoh Selatan', leader: 'Gilang Ramadhan',
    tier: 'TEKNIS_BERAT',
    reason: 'Robot memakai modul penguat arus di luar spesifikasi rulebook. Inspektur menemukan komponen tambahan saat pemeriksaan pit-stop dan perwakilan tim membenarkan pemasangannya.',
    documentName: 'BA-MRCXI-RS-002.pdf', decidedBy: 'Dewan Juri · Super Admin',
    committee: ['Ketua Pelaksana', 'Penanggung Jawab Lomba', 'Koordinator Wasit', 'Divisi Keamanan'],
    clarification: true, conflict: 'none', conflictNote: '', createdAt: stamp(1, '09:41'),
  },
  {
    number: 'MRCXI/BA/2027/002', teamCode: 'SC-007', teamName: 'Gawang Arus',
    category: soccer, institution: 'SMK Contoh Utara', leader: 'Dedi Kurniawan',
    tier: 'INTEGRITAS_FRAUD',
    reason: 'Terbukti memainkan personil joki yang tidak terdaftar pada babak perempat final. Rekaman wasit dan catatan serah terima kokarde mengonfirmasi ketidaksesuaian identitas fisik.',
    documentName: 'BA-MRCXI-SC-007.pdf', decidedBy: 'Dewan Juri · Super Admin',
    committee: ['Ketua Pelaksana', 'Penanggung Jawab Lomba', 'Koordinator Wasit'],
    clarification: true, conflict: 'recused',
    conflictNote: 'Salah satu wasit berasal dari sekolah yang sama; yang bersangkutan mengundurkan diri dari musyawarah.',
    createdAt: stamp(2, '13:26'),
  },
];
