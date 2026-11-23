import React from 'react';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { HeroSection } from '@/components/home/hero-section';
import { CategoriesSection } from '@/components/home/categories-section';
import { StatsSection } from '@/components/home/stats-section';
import { RulesSection } from '@/components/home/rules-section';
import { TimelineSection } from '@/components/home/timeline-section';
import { FaqSection } from '@/components/home/faq-section';
import { ContactSection } from '@/components/home/contact-section';
import { HallOfFameSection } from '@/components/hall-of-fame/hall-of-fame-section';
import { mrcXHallOfFameData } from '@/data/hall-of-fame-data';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground antialiased selection:bg-primary-soft selection:text-primary">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Lewati ke konten utama
      </a>
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* 1. Hero section and static countdown to the H-14 data freeze */}
        <HeroSection />

        {/* 2. Katalog 4 Cabang Lomba Resmi & Detail Teknis Robot */}
        <CategoriesSection />

        {/* 3. Rekap statistik arsip MRC X */}
        <StatsSection stats={mrcXHallOfFameData.stats} />

        {/* 4. Hall of Fame MRC X (Arsip Juara Terverifikasi) */}
        <HallOfFameSection data={mrcXHallOfFameData} />

        {/* 5. Regulasi & Berkas Lapangan (Rulebook PDF Resmi & Gambar Denah Track) */}
        <RulesSection />

        {/* 6. Timeline Kegiatan & Penegasan Pembekuan Data H-14 */}
        <TimelineSection />

        {/* 7. Tanya Jawab Resmi (FAQ Accordion) */}
        <FaqSection />

        {/* 8. Narahubung Panitia & Alamat Sekretariat Kampus */}
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
