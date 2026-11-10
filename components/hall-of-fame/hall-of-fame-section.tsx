'use client';

import React, { useState } from 'react';
import { Trophy, Users, School, MapPin, Filter, Sparkles } from 'lucide-react';
import { EditionHallOfFame, CompetitionCategorySlug } from '@/types/hall-of-fame';
import { ChampionCard } from './champion-card';

interface HallOfFameSectionProps {
  data: EditionHallOfFame;
}

export const HallOfFameSection: React.FC<HallOfFameSectionProps> = ({ data }) => {
  const [selectedCategory, setSelectedCategory] = useState<CompetitionCategorySlug | 'all'>('all');

  // Filter juara berdasarkan kategori tab
  const filteredChampions = selectedCategory === 'all'
    ? data.champions
    : data.champions.filter((c) => c.categorySlug === selectedCategory);

  const categories = [
    { slug: 'all', label: 'Semua Kategori' },
    { slug: 'line-follower-junior', label: 'LF Junior (<=19)' },
    { slug: 'line-follower-umum', label: 'LF Umum' },
    { slug: 'robot-soccer', label: 'Robot Soccer' },
    { slug: 'robot-sumo', label: 'Sumo 3kg' },
  ];

  return (
    <section id="hall-of-fame" className="py-16 md:py-24 bg-surface border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Seksi Editorial & Prestisius */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-accent-soft text-accent-strong border border-amber-200 mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Arsip Prestasi & Rekam Jejak Juara</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            Hall of Fame — {data.edition}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-text-secondary">
            Merekam jejak keunggulan rekayasa teknologi dan sportivitas delegasi sekolah serta perguruan tinggi terbaik dari seluruh Indonesia pada edisi sebelumnya.
          </p>

          {/* Kartu Statistik Ringkas Terverifikasi */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8">
            <div className="p-3.5 rounded-lg bg-card border border-border text-center shadow-xs">
              <span className="block text-2xl font-bold font-mono tabular-nums text-primary">
                {data.stats.totalTeamsRegistered}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5 block">Total Tim Bertanding</span>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-border text-center shadow-xs">
              <span className="block text-2xl font-bold font-mono tabular-nums text-primary">
                {data.stats.totalInstitutions}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5 block">Sekolah & Kampus</span>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-border text-center shadow-xs">
              <span className="block text-2xl font-bold font-mono tabular-nums text-primary">
                {data.stats.totalParticipants}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5 block">Peserta Terdaftar</span>
            </div>
            <div className="p-3.5 rounded-lg bg-card border border-border text-center shadow-xs">
              <span className="block text-2xl font-bold font-mono tabular-nums text-primary">
                {data.stats.provincesRepresented.length}
              </span>
              <span className="text-xs text-muted-foreground mt-0.5 block">Provinsi Terwakili</span>
            </div>
          </div>
        </div>

        {/* Filter Tab Kategori Lomba */}
        <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setSelectedCategory(cat.slug as any)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-white shadow-xs'
                  : 'bg-card border border-border text-text-secondary hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid Kartu Juara */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredChampions.map((champion) => (
            <ChampionCard key={champion.id} champion={champion} />
          ))}
        </div>

        {/* Footer Seksi: Catatan Validasi Arsip Juara */}
        <div className="mt-12 text-center">
          <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
            * Seluruh data pemenang telah melalui validasi sidang dewan juri resmi MRC X dan diterbitkan di bawah pengawasan UKM Robotik Politeknik Negeri Padang.
          </p>
        </div>
      </div>
    </section>
  );
};
