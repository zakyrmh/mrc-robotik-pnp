export type KategoriDay = 'hari-1' | 'hari-2';

export interface KategoriLomba {
  id: string;
  name: string;
  audience: string;
  description: string;
  day: KategoriDay;
  priceBatch1: number;
  priceBatch2: number;
  quota: number;
  reserved: number;
  paid: number;
  maxMembers: number;
  maxAge: number | null;
  active: boolean;
}

/** Simulasi; angka kuota/harga selaras BRD §3 dan data/admin-dashboard-preview.ts. */
export const kategoriPreview: KategoriLomba[] = [
  {
    id: 'lf-junior',
    name: 'Line Follower Digital Junior',
    audience: 'Peserta berusia di bawah 19 tahun',
    description: 'Robot otonom mengikuti garis dan menyelesaikan rintangan lintasan. Peserta Junior wajib menggunakan robot buatan sendiri.',
    day: 'hari-1',
    priceBatch1: 150_000,
    priceBatch2: 175_000,
    quota: 24,
    reserved: 2,
    paid: 14,
    maxMembers: 3,
    maxAge: 18,
    active: true,
  },
  {
    id: 'robot-sumo',
    name: 'Robot Sumo Battle 3 kg',
    audience: 'Pelajar, mahasiswa, dan umum',
    description: 'Robot kendali nirkabel beradu strategi untuk mendorong lawan keluar dari arena dohyo.',
    day: 'hari-1',
    priceBatch1: 200_000,
    priceBatch2: 225_000,
    quota: 30,
    reserved: 3,
    paid: 27,
    maxMembers: 3,
    maxAge: null,
    active: true,
  },
  {
    id: 'lf-umum',
    name: 'Line Follower Digital Umum',
    audience: 'Pelajar, mahasiswa, dan umum',
    description: 'Robot otonom mengikuti garis dan menggeser rintangan box hingga mencapai garis akhir.',
    day: 'hari-2',
    priceBatch1: 180_000,
    priceBatch2: 200_000,
    quota: 36,
    reserved: 4,
    paid: 26,
    maxMembers: 3,
    maxAge: null,
    active: true,
  },
  {
    id: 'robot-soccer',
    name: 'Robot Soccer',
    audience: 'Pelajar, mahasiswa, dan umum',
    description: 'Dua robot per tim bertanding dengan kendali nirkabel untuk mencetak gol ke gawang lawan.',
    day: 'hari-2',
    priceBatch1: 200_000,
    priceBatch2: 225_000,
    quota: 30,
    reserved: 2,
    paid: 11,
    maxMembers: 3,
    maxAge: null,
    active: false,
  },
];
