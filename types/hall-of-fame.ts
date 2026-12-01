/**
 * Tipe Data & Skema Kontrak Hall of Fame (Arsip Juara & Dokumentasi Historis)
 * Minangkabau Robot Contest (MRC)
 */

export type CompetitionCategorySlug =
  | 'line-follower-junior'
  | 'line-follower-umum'
  | 'robot-soccer'
  | 'robot-sumo'
  | 'penghargaan-khusus';

export type AwardRank =
  | 'JUARA_1'
  | 'JUARA_2'
  | 'JUARA_3'
  | 'JUARA_HARAPAN'
  | 'BEST_SUPPORTER'
  | 'BEST_DESIGN'
  | 'BEST_STRATEGY'
  | 'BEST_SPIRIT';

export interface ChampionMember {
  name: string;
  role: 'LEADER' | 'MEMBER';
}

export interface ChampionRecord {
  id: string;                               // e.g. "mrc-x-lfj-juara-1"
  edition: string;                          // "MRC X 2026"
  year: number;                             // 2026
  categorySlug: CompetitionCategorySlug;
  categoryName: string;                     // "Line Follower Digital Junior"
  rank: AwardRank;
  rankTitle: string;                        // "Juara 1", "Best Design"
  teamName: string;
  institutionName?: string;                 // e.g. "SMAN 1 Padang"
  originCity?: string;                      // e.g. "Kota Padang, Sumatera Barat"
  advisorName?: string;                     // e.g. "Ahmad Fauzi, S.Pd."
  members?: ChampionMember[];
  podiumPhotoUrl?: string;                  // Foto di atas podium / panggung penyerahan piala
  robotPhotoUrl?: string;                   // Foto unit robot juara
  certificateVerificationCode?: string;     // Kode cek keaslian piagam (opsional untuk kurasi)
  notes?: string;                           // e.g. "Catatan waktu terbaik: 14.28 detik"
}

export interface EditionArchiveStats {
  edition: string;                          // "MRC X 2026"
  year: number;
  totalTeamsRegistered: number;             // e.g. 125 tim
  totalInstitutions: number;                // e.g. 37 sekolah/kampus
  totalParticipants: number;                // e.g. 246 peserta
  provincesRepresented: string[];           // e.g. ["Sumatera Barat", "Riau"]
  totalCitiesRepresented: number;           // e.g. 11 kabupaten/kota
  venue: string;                            // "Gedung PKM Politeknik Negeri Padang"
  highlightVideoUrl?: string;               // URL YouTube Aftermovie resmi
  galleryPhotos: Array<{
    id: string;
    caption: string;
    imageUrl: string;
    category?: CompetitionCategorySlug;
  }>;
}

export interface EditionHallOfFame {
  edition: string;
  year: number;
  theme: string;
  stats: EditionArchiveStats;
  champions: ChampionRecord[];
}
