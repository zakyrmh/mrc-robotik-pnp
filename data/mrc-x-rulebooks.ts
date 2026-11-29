interface RuleDoc {
  title: string;
  category: string;
  fileName: string;
  version?: string;
  description: string;
}

export const RULE_DOCS: RuleDoc[] = [
  {
    title: 'Rule Line Follower Digital — Junior',
    category: 'Line Follower Junior · usia 19 tahun ke bawah',
    fileName: 'Rule Line Follower Digital JUNIOR MRC X 2026v1.1.pdf',
    version: 'v1.1',
    description: 'Arsip aturan peserta Junior: dimensi robot maksimal 25 × 25 cm, kendali otonom, serta batas tegangan baterai 12 V (±6%).',
  },
  {
    title: 'Rule Line Follower Digital — Umum',
    category: 'Line Follower Umum (Semua Kalangan)',
    fileName: 'Rule Line Follower Digital UMUM MRC X 2026v1.1.pdf',
    version: 'v1.1',
    description: 'Arsip aturan kategori Umum: dimensi robot maksimal 25 × 25 cm, kendali otonom, dan rintangan box pada lintasan.',
  },
  {
    title: 'Rule Robot Soccer (2 vs 2)',
    category: 'Robot Soccer',
    fileName: 'Rule Robot Soccer MRC X 2026.pdf',
    description: 'Arsip aturan Robot Soccer 2 lawan 2: maksimal 1 kg per robot, kendali nirkabel, dan tegangan baterai 12 V (±6%).',
  },
  {
    title: 'Rule Robot Sumo Battle 3kg',
    category: 'Robot Sumo',
    fileName: 'Rule Robot Sumo MRC X 2026.pdf',
    description: 'Arsip aturan Robot Sumo: berat maksimal 3 kg, dimensi 20 × 20 cm dengan tinggi bebas, dan kendali nirkabel.',
  },
];
