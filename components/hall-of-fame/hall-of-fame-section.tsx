'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { EditionHallOfFame, CompetitionCategorySlug } from '@/types/hall-of-fame';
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

  const categories: { slug: CompetitionCategorySlug | 'all'; label: string }[] = [
    { slug: 'all', label: 'Semua Kategori' },
    { slug: 'line-follower-junior', label: 'LF Junior' },
    { slug: 'line-follower-umum', label: 'LF Umum' },
    { slug: 'robot-soccer', label: 'Robot Soccer' },
    { slug: 'robot-sumo', label: 'Sumobot' },
    { slug: 'penghargaan-khusus', label: 'Penghargaan Khusus' },
  ];

  return (
    <section id="hall-of-fame" className="border-y border-border bg-background py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Seksi Editorial & Prestisius */}
        <div className="mx-auto mb-10 max-w-3xl sm:mb-12">
          <div className="mb-3 inline-flex items-center gap-2 rounded-md border border-accent-brand/40 bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-strong">
            <Sparkles aria-hidden="true" className="size-4" />
            <span>Arsip prestasi dan rekam jejak juara</span>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Juara {data.edition}
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            Lihat tim peraih juara pada setiap cabang di {data.edition}.
          </p>
        </div>

        {/* Filter Tab Kategori Lomba */}
        <div role="group" aria-label="Filter kategori juara" className="mb-4 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'border border-border bg-card text-secondary-foreground hover:border-primary/40 hover:text-primary'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Grid Kartu Juara */}
        <p role="status" aria-live="polite" className="mb-4 text-sm text-muted-foreground">
          {filteredChampions.length} tim ditampilkan
        </p>
        <div id="champion-results" className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredChampions.map((champion) => (
            <ChampionCard key={champion.id} champion={champion} />
          ))}
        </div>

        {/* Footer Seksi: Catatan Validasi Arsip Juara */}
        <div className="mt-10">
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            Dokumentasi foto pemenang akan ditambahkan setelah arsip resmi tersedia.
          </p>
        </div>
      </div>
    </section>
  );
};
