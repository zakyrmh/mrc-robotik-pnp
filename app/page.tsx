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
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section Editorial & Live Countdown Pembukaan Registrasi */}
        <HeroSection />

        {/* 2. Katalog 4 Cabang Lomba Resmi & Detail Teknis Robot */}
        <CategoriesSection />

        {/* 3. Statistik Agregat Partisipasi Publik & Rekam Top Delegasi */}
        <StatsSection />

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
