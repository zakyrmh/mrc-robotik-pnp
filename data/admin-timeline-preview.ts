export type TimelineGroupId = 'pendaftaran' | 'hari-1' | 'hari-2';

export interface TimelineItem {
  id: string;
  title: string;
  group: TimelineGroupId;
  /** ISO 'YYYY-MM-DD' — tanggal buka / mulai. */
  startDate: string;
  /** ISO 'YYYY-MM-DD' atau '' untuk satu hari. */
  endDate: string;
  /** Keterangan jam, mis. '23.59 WIB' atau '08.00–15.00 WIB'. */
  clock: string;
  location: string;
  note: string;
  /** Jadwal tampil di beranda (Tayang) atau masih Draf. */
  visible: boolean;
  /** Penanda tahap kritis pembekuan data H-14. */
  critical: boolean;
}

export const timelineGroups = [
  { id: 'pendaftaran', label: 'Tahapan & Pendaftaran', date: '', meta: 'Pra-kompetisi · Februari 2027', summary: 'Rentang waktu pendaftaran, pembekuan data & technical meeting' },
  { id: 'hari-1', label: 'Hari 1 — Sabtu', date: '2027-03-06', meta: '', summary: 'Line Follower Junior & Sumobot' },
  { id: 'hari-2', label: 'Hari 2 — Minggu', date: '2027-03-07', meta: '', summary: 'Line Follower Umum & SoccerBot' },
] as const satisfies readonly { id: TimelineGroupId; label: string; date: string; meta: string; summary: string }[];

/**
 * Simulasi; tanggal hari-H selaras data/admin-kategori-preview.ts, lib/admin-checkin.ts,
 * dan DATA_FREEZE_LABEL di data/event-schedule.ts (PRD §4.6, BRD §3, DESIGN §5).
 * Tanggal batch/technical meeting belum diumumkan secara resmi sehingga sebagian masih Draf.
 */
export const timelinePreview: TimelineItem[] = [
  {
    id: 'batch-1', title: 'Pendaftaran Batch 1', group: 'pendaftaran',
    startDate: '2027-02-01', endDate: '2027-02-14', clock: '08.00 WIB',
    location: 'Online · Portal MRC XI',
    note: 'Periode pendaftaran gelombang pertama. Informasi biaya dan kuota tersedia sebelum pendaftaran dibuka.',
    visible: false, critical: false,
  },
  {
    id: 'batch-2', title: 'Pendaftaran Batch 2', group: 'pendaftaran',
    startDate: '2027-02-15', endDate: '2027-02-28', clock: '08.00 WIB',
    location: 'Online · Portal MRC XI',
    note: 'Periode pendaftaran gelombang kedua. Kuota mengikuti alokasi dan sisa kuota Batch 1.',
    visible: false, critical: false,
  },
  {
    id: 'freeze-h14', title: 'Batas pembekuan data H-14', group: 'pendaftaran',
    startDate: '2027-02-20', endDate: '', clock: '23.59 WIB',
    location: 'Sistem pendaftaran',
    note: 'Data tim dan anggota dikunci menjadi hanya-baca. Perubahan setelah batas waktu mengikuti proses persetujuan panitia.',
    visible: true, critical: true,
  },
  {
    id: 'tech-meeting', title: 'Technical Meeting', group: 'pendaftaran',
    startDate: '2027-03-05', endDate: '', clock: '19.00 WIB',
    location: 'Gedung PKM PNP & daring',
    note: 'Panitia dan dewan juri menjelaskan teknis pertandingan serta menjawab pertanyaan peserta.',
    visible: false, critical: false,
  },
  {
    id: 'h1-registrasi', title: 'Registrasi ulang & pembukaan', group: 'hari-1',
    startDate: '2027-03-06', endDate: '', clock: '07.00–08.30 WIB',
    location: 'Lobi & panggung utama Gedung PKM PNP',
    note: 'Check-in fisik tim, serah-terima kokarde, dan pembukaan resmi hari pertama.',
    visible: true, critical: false,
  },
  {
    id: 'h1-pertandingan', title: 'Pertandingan LF Junior & Sumobot', group: 'hari-1',
    startDate: '2027-03-06', endDate: '', clock: '08.30–16.00 WIB',
    location: 'Meja 1 & 2 · Gedung PKM PNP',
    note: 'Penyisihan dan final Line Follower Junior serta Sumobot, lalu pengumuman juara Hari 1.',
    visible: true, critical: false,
  },
  {
    id: 'h2-registrasi', title: 'Registrasi ulang', group: 'hari-2',
    startDate: '2027-03-07', endDate: '', clock: '07.00–08.30 WIB',
    location: 'Lobi Gedung PKM PNP',
    note: 'Check-in fisik tim Hari 2 dan konfirmasi kehadiran sebelum pertandingan dimulai.',
    visible: true, critical: false,
  },
  {
    id: 'h2-pertandingan', title: 'Pertandingan LF Umum & SoccerBot', group: 'hari-2',
    startDate: '2027-03-07', endDate: '', clock: '08.30–17.00 WIB',
    location: 'Meja 1 & 2 · Gedung PKM PNP',
    note: 'Penyisihan dan final Line Follower Umum serta SoccerBot, pengumuman juara, dan penutupan MRC XI.',
    visible: true, critical: false,
  },
];
