import { documentStatuses } from './admin-registrants';

export type TeamStatus = keyof typeof documentStatuses;
export const teamStatuses = documentStatuses;

/** POL-ENF-MRCXI-2027-001 §5 — klasifikasi pelanggaran dan tindakan yang menyertainya. */
export type ViolationTier = 'ADMINISTRATIF' | 'TEKNIS_RINGAN' | 'TEKNIS_BERAT' | 'PERILAKU' | 'INTEGRITAS_FRAUD';

export const violationTiers: Record<ViolationTier, { label: string; examples: string; sanction: string }> = {
  ADMINISTRATIF: {
    label: 'Administratif',
    examples: 'Berkas foto/identitas blur, melewati tenggat perbaikan berkas',
    sanction: 'Peringatan via portal, penundaan verifikasi berkas',
  },
  TEKNIS_RINGAN: {
    label: 'Teknis ringan',
    examples: 'Dimensi robot sedikit melebihi batas yang dapat disesuaikan di tempat',
    sanction: 'Peringatan teknis, kewajiban perbaikan sebelum running',
  },
  TEKNIS_BERAT: {
    label: 'Teknis berat',
    examples: 'Robot membahayakan, modul ilegal, atau manipulasi spesifikasi',
    sanction: 'Penalti poin/ronde, larangan bertanding sementara, diskualifikasi kategori',
  },
  PERILAKU: {
    label: 'Perilaku',
    examples: 'Keributan di venue, merusak fasilitas Gedung PKM, mengganggu jalannya laga',
    sanction: 'Teguran keras, pencabutan kokarde/akses venue, penanganan divisi keamanan',
  },
  INTEGRITAS_FRAUD: {
    label: 'Integritas / fraud',
    examples: 'Pemalsuan identitas/usia, joki, sabotase robot lawan, suap juri/wasit',
    sanction: 'Diskualifikasi total tim, pencabutan gelar/hadiah, pengusiran dari venue',
  },
};

/** BR-07 / POL-ENF §6.2 — putusan sanksi berat di tangan gabungan Dewan Juri & Panitia Inti. */
export const committeeRoles = [
  'Ketua Pelaksana',
  'Penanggung Jawab Lomba',
  'Koordinator Wasit',
  'Divisi Keamanan',
] as const;
export const MIN_COMMITTEE = 3;

/** POL-ENF §6 — prosedur diskualifikasi, urutannya mengikat. */
export const dueProcessSteps = [
  'Inspektur pertandingan/juri mencatat laporan insiden secara tertulis dilengkapi bukti foto/video.',
  'Penanganan diputuskan oleh Juri dan Panitia Terkait (Ketua Pelaksana, PJ Lomba, Koordinator Wasit, Divisi Keamanan).',
  'Pihak terlapor diberikan hak menyampaikan klarifikasi sebelum putusan final, kecuali darurat keselamatan.',
  'Berita Acara diunggah, status tim dikunci DISQUALIFIED permanen, dan hak refund gugur.',
] as const;

/** POL-ENF §7 / S&K §6 — jendela keberatan hari-H; masih berstatus DRAF di dokumen. */
export const PROTEST_WINDOW = '[DRAF — 60 MENIT]';

export type ConflictDeclaration = '' | 'none' | 'recused';

export interface DisqualificationTeam {
  code: string;
  name: string;
  institution: string;
  category: string;
  leader: string;
  status: TeamStatus;
}

/** Padanan baris mrc.disqualifications ditambah konteks due-process untuk arsip pratinjau. */
export interface BeritaAcaraCase {
  number: string;
  teamCode: string;
  teamName: string;
  category: string;
  institution: string;
  leader: string;
  tier: ViolationTier;
  reason: string;
  documentName: string;
  decidedBy: string;
  committee: string[];
  clarification: boolean;
  conflict: ConflictDeclaration;
  conflictNote: string;
  createdAt: string;
}

export interface BaDraft {
  tier: ViolationTier | '';
  reason: string;
  documentName: string;
  committee: string[];
  clarification: boolean;
  conflict: ConflictDeclaration;
  conflictNote: string;
  acknowledged: boolean;
}

export const emptyBaDraft: BaDraft = {
  tier: '', reason: '', documentName: '', committee: [],
  clarification: false, conflict: '', conflictNote: '', acknowledged: false,
};

export const MIN_REASON = 20;

export function findTeam(teams: readonly DisqualificationTeam[], raw: string) {
  const query = raw.trim().toLocaleLowerCase('id-ID');
  if (!query) return undefined;
  return teams.find((team) => team.code.toLocaleLowerCase('id-ID') === query)
    ?? teams.find((team) => `${team.code} ${team.name} ${team.institution}`.toLocaleLowerCase('id-ID').includes(query));
}

/** Gerbang due-process: status permanen hanya boleh dikunci bila seluruh syarat sah terpenuhi. */
export function baGates(draft: BaDraft) {
  return [
    { key: 'tier', label: 'Klasifikasi pelanggaran dipilih', met: draft.tier !== '' },
    { key: 'reason', label: `Pertimbangan & alasan juri diisi (min. ${MIN_REASON} karakter)`, met: draft.reason.trim().length >= MIN_REASON },
    { key: 'document', label: 'Berkas Berita Acara terlampir', met: draft.documentName !== '' },
    { key: 'committee', label: `Komite sanksi minimal ${MIN_COMMITTEE} orang`, met: draft.committee.length >= MIN_COMMITTEE },
    { key: 'clarification', label: 'Hak klarifikasi diberikan', met: draft.clarification },
    {
      key: 'conflict', label: 'Konflik kepentingan dinyatakan & dicatat',
      met: draft.conflict !== '' && (draft.conflict !== 'recused' || draft.conflictNote.trim().length > 0),
    },
    { key: 'acknowledged', label: 'Permanen & tanpa refund dipahami', met: draft.acknowledged },
  ];
}

export function canLock(draft: BaDraft) {
  return baGates(draft).every((gate) => gate.met);
}

export function nextBaNumber(index: number) {
  return `MRCXI/BA/2027/${String(index).padStart(3, '0')}`;
}

// assert-based self-check: gerbang menolak draf kosong, komite < 3, dan konflik tanpa catatan.
const ready: BaDraft = {
  tier: 'INTEGRITAS_FRAUD', reason: 'Terbukti memasang modul ilegal pada robot lawan saat babak penyisihan.',
  documentName: 'BA-MRCXI.pdf', committee: [...committeeRoles.slice(0, 3)],
  clarification: true, conflict: 'none', conflictNote: '', acknowledged: true,
};
if (process.env.NODE_ENV !== 'production' && (
  canLock(emptyBaDraft) ||
  !canLock(ready) ||
  canLock({ ...ready, acknowledged: false }) ||
  canLock({ ...ready, committee: ['Ketua Pelaksana'] }) ||
  canLock({ ...ready, conflict: 'recused' }) ||
  !canLock({ ...ready, conflict: 'recused', conflictNote: 'Wasit masih satu sekolah dengan tim.' }) ||
  baGates(ready).length !== 7 ||
  findTeam([{ code: 'LFJ-012', name: 'Garis Khatulistiwa', institution: 'SMA Contoh Andalas', category: 'x', leader: 'x', status: 'VERIFIED' }], 'andalas')?.code !== 'LFJ-012'
)) throw new Error('Logika Berita Acara diskualifikasi MRC XI tidak sesuai.');
