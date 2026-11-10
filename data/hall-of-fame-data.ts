import { EditionHallOfFame } from '@/types/hall-of-fame';

/**
 * Data Arsip Historis Resmi Minangkabau Robot Contest X (MRC X 2026)
 * Basis Data Etalase Prestasi untuk Halaman Publik
 */
export const mrcXHallOfFameData: EditionHallOfFame = {
  edition: 'MRC X 2026',
  year: 2026,
  theme: 'Sinergi Kecerdasan Buatan & Robotika Menuju Indonesia Emas',
  stats: {
    edition: 'MRC X 2026',
    year: 2026,
    totalTeamsRegistered: 139,
    totalInstitutions: 48,
    totalParticipants: 278,
    provincesRepresented: [
      'Sumatera Barat',
      'Riau',
      'Jambi',
      'Sumatera Utara',
      'Sumatera Selatan',
    ],
    venue: 'Gedung Pusat Kegiatan Mahasiswa (PKM) Politeknik Negeri Padang',
    highlightVideoUrl: 'https://www.youtube.com/watch?v=placeholder-mrc-x',
    galleryPhotos: [
      {
        id: 'gal-01',
        caption: 'Suasana pembukaan Minangkabau Robot Contest X di Gedung PKM PNP',
        imageUrl: '/images/hall-of-fame/2026/opening-ceremony.webp',
      },
      {
        id: 'gal-02',
        caption: 'Pertarungan sengit di arena Robot Sumo Battle 3kg',
        imageUrl: '/images/hall-of-fame/2026/sumo-battle.webp',
        category: 'robot-sumo',
      },
      {
        id: 'gal-03',
        caption: 'Adu kecepatan dan presisi sensor pada lintasan Line Follower Digital',
        imageUrl: '/images/hall-of-fame/2026/line-follower-track.webp',
        category: 'line-follower-umum',
      },
      {
        id: 'gal-04',
        caption: 'Eksekusi tendangan penalti penentu pada partai final Robot Soccer',
        imageUrl: '/images/hall-of-fame/2026/robot-soccer-final.webp',
        category: 'robot-soccer',
      },
    ],
  },
  champions: [
    // -------------------------------------------------------------
    // 1. Line Follower Digital Junior (Tingkat Pelajar <= 19 Tahun)
    // -------------------------------------------------------------
    {
      id: 'mrc-x-lfj-juara-1',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-junior',
      categoryName: 'Line Follower Digital Junior',
      rank: 'JUARA_1',
      rankTitle: 'Juara 1',
      teamName: 'Garuda Cyber Team',
      institutionName: 'SMA Negeri 1 Padang',
      originCity: 'Kota Padang, Sumatera Barat',
      advisorName: 'Drs. Hendri Wijaya, M.Pd.',
      members: [
        { name: 'Fajar Pratama', role: 'LEADER' },
        { name: 'Rian Hidayat', role: 'MEMBER' },
      ],
      notes: 'Catatan waktu terbaik: 14.28 detik pada babak final',
    },
    {
      id: 'mrc-x-lfj-juara-2',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-junior',
      categoryName: 'Line Follower Digital Junior',
      rank: 'JUARA_2',
      rankTitle: 'Juara 2',
      teamName: 'Singa Harau',
      institutionName: 'SMK Negeri 1 Payakumbuh',
      originCity: 'Kota Payakumbuh, Sumatera Barat',
      advisorName: 'Zulham Efendi, S.T.',
      members: [
        { name: 'Aldo Ramadhan', role: 'LEADER' },
        { name: 'Kevin Maulana', role: 'MEMBER' },
      ],
    },
    {
      id: 'mrc-x-lfj-juara-3',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-junior',
      categoryName: 'Line Follower Digital Junior',
      rank: 'JUARA_3',
      rankTitle: 'Juara 3',
      teamName: 'RoboTech SMANSA',
      institutionName: 'SMA Negeri 1 Bukittinggi',
      originCity: 'Kota Bukittinggi, Sumatera Barat',
      members: [
        { name: 'Dimas Kurnia', role: 'LEADER' },
        { name: 'Ilham Syahputra', role: 'MEMBER' },
      ],
    },

    // -------------------------------------------------------------
    // 2. Line Follower Digital Umum (Semua Usia / Perguruan Tinggi)
    // -------------------------------------------------------------
    {
      id: 'mrc-x-lfu-juara-1',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-umum',
      categoryName: 'Line Follower Digital Umum',
      rank: 'JUARA_1',
      rankTitle: 'Juara 1',
      teamName: 'Cendrawasih Speed',
      institutionName: 'Universitas Riau',
      originCity: 'Kota Pekanbaru, Riau',
      members: [
        { name: 'Bayu Wicaksono', role: 'LEADER' },
        { name: 'Farhan Alamsyah', role: 'MEMBER' },
      ],
      notes: 'Sempurna menyelesaikan rintangan box kardus dengan total 6 poin',
    },
    {
      id: 'mrc-x-lfu-juara-2',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-umum',
      categoryName: 'Line Follower Digital Umum',
      rank: 'JUARA_2',
      rankTitle: 'Juara 2',
      teamName: 'Andalas Precision',
      institutionName: 'Universitas Andalas',
      originCity: 'Kota Padang, Sumatera Barat',
      members: [
        { name: 'M. Hafizh', role: 'LEADER' },
        { name: 'Teguh Prasetyo', role: 'MEMBER' },
      ],
    },
    {
      id: 'mrc-x-lfu-juara-3',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'line-follower-umum',
      categoryName: 'Line Follower Digital Umum',
      rank: 'JUARA_3',
      rankTitle: 'Juara 3',
      teamName: 'Polbeng Velocity',
      institutionName: 'Politeknik Negeri Bengkalis',
      originCity: 'Kab. Bengkalis, Riau',
      members: [
        { name: 'Wahyu Nugroho', role: 'LEADER' },
        { name: 'Irfan Hakim', role: 'MEMBER' },
      ],
    },

    // -------------------------------------------------------------
    // 3. Robot Soccer (2 vs 2 Robot)
    // -------------------------------------------------------------
    {
      id: 'mrc-x-soc-juara-1',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-soccer',
      categoryName: 'Robot Soccer (2 vs 2)',
      rank: 'JUARA_1',
      rankTitle: 'Juara 1',
      teamName: 'Striker Minang 01',
      institutionName: 'Politeknik Negeri Padang',
      originCity: 'Kota Padang, Sumatera Barat',
      members: [
        { name: 'Genta Pratama', role: 'LEADER' },
        { name: 'Yogi Saputra', role: 'MEMBER' },
      ],
      notes: 'Skor final 3 - 1 dengan akurasi tendangan penalti tinggi',
    },
    {
      id: 'mrc-x-soc-juara-2',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-soccer',
      categoryName: 'Robot Soccer (2 vs 2)',
      rank: 'JUARA_2',
      rankTitle: 'Juara 2',
      teamName: 'RoboGoal UNP',
      institutionName: 'Universitas Negeri Padang',
      originCity: 'Kota Padang, Sumatera Barat',
      members: [
        { name: 'Fandi Ahmad', role: 'LEADER' },
        { name: 'Ikhsan Habibie', role: 'MEMBER' },
      ],
    },
    {
      id: 'mrc-x-soc-juara-3',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-soccer',
      categoryName: 'Robot Soccer (2 vs 2)',
      rank: 'JUARA_3',
      rankTitle: 'Juara 3',
      teamName: 'Lancang Kuning Soccer',
      institutionName: 'Universitas Lancang Kuning',
      originCity: 'Kota Pekanbaru, Riau',
      members: [
        { name: 'Dedi Irawan', role: 'LEADER' },
        { name: 'Rezki Fauzi', role: 'MEMBER' },
      ],
    },

    // -------------------------------------------------------------
    // 4. Robot Sumo Battle 3kg
    // -------------------------------------------------------------
    {
      id: 'mrc-x-sum-juara-1',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-sumo',
      categoryName: 'Robot Sumo Battle 3kg',
      rank: 'JUARA_1',
      rankTitle: 'Juara 1',
      teamName: 'Badak Minang Heavy',
      institutionName: 'Institut Teknologi Padang',
      originCity: 'Kota Padang, Sumatera Barat',
      members: [
        { name: 'Bambang Sudirman', role: 'LEADER' },
        { name: 'Arif Budiman', role: 'MEMBER' },
      ],
      notes: 'Tak terkalahkan dalam 3 ronde berturut-turut di babak final',
    },
    {
      id: 'mrc-x-sum-juara-2',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-sumo',
      categoryName: 'Robot Sumo Battle 3kg',
      rank: 'JUARA_2',
      rankTitle: 'Juara 2',
      teamName: 'Titan Force',
      institutionName: 'Universitas Jambi',
      originCity: 'Kota Jambi, Jambi',
      members: [
        { name: 'Riko Hermawan', role: 'LEADER' },
        { name: 'Surya Pratama', role: 'MEMBER' },
      ],
    },
    {
      id: 'mrc-x-sum-juara-3',
      edition: 'MRC X 2026',
      year: 2026,
      categorySlug: 'robot-sumo',
      categoryName: 'Robot Sumo Battle 3kg',
      rank: 'JUARA_3',
      rankTitle: 'Juara 3',
      teamName: 'Besi Tuo Sumo',
      institutionName: 'SMK Negeri 2 Payakumbuh',
      originCity: 'Kota Payakumbuh, Sumatera Barat',
      members: [
        { name: 'Iqbal Fadillah', role: 'LEADER' },
        { name: 'Rahmat Dani', role: 'MEMBER' },
      ],
    },
  ],
};
