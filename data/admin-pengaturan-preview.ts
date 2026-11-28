/** Peran panitia mengikuti enum `mrc.admin_role` (ERD §3.4). */
export type AdminRole = 'SUPER_ADMIN' | 'VERIFICATOR' | 'CHECKIN_DESK';

export const adminRoles = [
  { id: 'SUPER_ADMIN', label: 'Super Admin', scope: 'Seluruh modul & konfigurasi' },
  { id: 'VERIFICATOR', label: 'Verifikator', scope: 'Pemeriksaan berkas & revisi' },
  { id: 'CHECKIN_DESK', label: 'Check-in Desk', scope: 'Presensi hari-H & kokarde' },
] as const satisfies readonly { id: AdminRole; label: string; scope: string }[];

export interface BatchWindow {
  number: 1 | 2;
  /** ISO 'YYYY-MM-DD'. */
  startDate: string;
  /** ISO 'YYYY-MM-DD'. */
  endDate: string;
}

/** Simulasi; selaras `data/admin-timeline-preview.ts` (PRD §4.6). Rentang waktu dikelola di `/admin/timeline`. */
export const batchWindowsPreview: BatchWindow[] = [
  { number: 1, startDate: '2027-02-01', endDate: '2027-02-14' },
  { number: 2, startDate: '2027-02-15', endDate: '2027-02-28' },
];

export type BatchDay = 'Hari 1' | 'Hari 2';

export interface BatchConfig {
  id: string;
  categoryId: string;
  category: string;
  day: BatchDay;
  batch: 1 | 2;
  price: number;
  quotaAllocated: number;
  quotaReserved: number;
  quotaPaid: number;
}

/** Urutan kategori dipakai untuk mengelompokkan kartu (DESIGN §5). */
export const pengaturanCategoriesPreview = [
  { id: 'lf-junior', name: 'Line Follower Digital Junior', day: 'Hari 1' },
  { id: 'robot-sumo', name: 'Robot Sumo Battle 3 kg', day: 'Hari 1' },
  { id: 'lf-umum', name: 'Line Follower Digital Umum', day: 'Hari 2' },
  { id: 'robot-soccer', name: 'Robot Soccer', day: 'Hari 2' },
] as const satisfies readonly { id: string; name: string; day: BatchDay }[];

/**
 * Simulasi `mrc.batch_configs` (ERD §3.2). Harga dan total kuota per kategori selaras
 * `data/admin-kategori-preview.ts`; reserved/paid dibagi ke dua gelombang.
 * Baris Batch 1 selalu mendahului Batch 2 untuk setiap kategori.
 */
export const batchConfigsPreview: BatchConfig[] = [
  { id: 'lf-junior-b1', categoryId: 'lf-junior', category: 'Line Follower Digital Junior', day: 'Hari 1', batch: 1, price: 150_000, quotaAllocated: 14, quotaReserved: 1, quotaPaid: 12 },
  { id: 'lf-junior-b2', categoryId: 'lf-junior', category: 'Line Follower Digital Junior', day: 'Hari 1', batch: 2, price: 175_000, quotaAllocated: 10, quotaReserved: 1, quotaPaid: 2 },
  { id: 'robot-sumo-b1', categoryId: 'robot-sumo', category: 'Robot Sumo Battle 3 kg', day: 'Hari 1', batch: 1, price: 200_000, quotaAllocated: 18, quotaReserved: 1, quotaPaid: 17 },
  { id: 'robot-sumo-b2', categoryId: 'robot-sumo', category: 'Robot Sumo Battle 3 kg', day: 'Hari 1', batch: 2, price: 225_000, quotaAllocated: 12, quotaReserved: 2, quotaPaid: 10 },
  { id: 'lf-umum-b1', categoryId: 'lf-umum', category: 'Line Follower Digital Umum', day: 'Hari 2', batch: 1, price: 180_000, quotaAllocated: 20, quotaReserved: 2, quotaPaid: 18 },
  { id: 'lf-umum-b2', categoryId: 'lf-umum', category: 'Line Follower Digital Umum', day: 'Hari 2', batch: 2, price: 200_000, quotaAllocated: 16, quotaReserved: 2, quotaPaid: 8 },
  { id: 'robot-soccer-b1', categoryId: 'robot-soccer', category: 'Robot Soccer', day: 'Hari 2', batch: 1, price: 200_000, quotaAllocated: 16, quotaReserved: 1, quotaPaid: 9 },
  { id: 'robot-soccer-b2', categoryId: 'robot-soccer', category: 'Robot Soccer', day: 'Hari 2', batch: 2, price: 225_000, quotaAllocated: 14, quotaReserved: 1, quotaPaid: 2 },
];

export interface CommitteeMember {
  id: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
  /** Stempel waktu tampilan; produksi memakai `mrc.admin_profiles.created_at`. */
  createdAt: string;
}

/** Simulasi `mrc.admin_profiles`; akun produksi terikat Supabase Auth lewat SSO. */
export const committeePreview: CommitteeMember[] = [
  { id: 'panitia-1', fullName: 'Rizki Ananda, S.Kom.', role: 'SUPER_ADMIN', isActive: true, createdAt: '12 Jan 2026' },
  { id: 'panitia-2', fullName: 'Dra. Yetti Marlina, M.Pd.', role: 'VERIFICATOR', isActive: true, createdAt: '15 Jan 2026' },
  { id: 'panitia-3', fullName: 'Ahmad Fauzi, S.Pd.', role: 'VERIFICATOR', isActive: true, createdAt: '18 Jan 2026' },
  { id: 'panitia-4', fullName: 'Nabila Putri', role: 'CHECKIN_DESK', isActive: true, createdAt: '02 Feb 2026' },
  { id: 'panitia-5', fullName: 'Suci Ramadhani', role: 'VERIFICATOR', isActive: true, createdAt: '22 Feb 2026' },
  { id: 'panitia-6', fullName: 'Fadhli Rahman', role: 'CHECKIN_DESK', isActive: false, createdAt: '10 Feb 2026' },
];

export const pengaturanDefaultsPreview = {
  /** Syarat & Ketentuan §1: sisa kuota Batch 1 dialihkan ke Batch 2. */
  rolloverEnabled: true,
};
