import React from 'react';
import Link from 'next/link';
import { Cpu, Users, FileText, ArrowUpRight, Scale, ShieldAlert } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  targetAudience: string;
  quota: string;
  specs: {
    dimensions: string;
    weight: string;
    controller: string;
    power: string;
  };
  rulebookPdfUrl: string;
  description: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'line-follower-junior',
    name: 'Line Follower Digital Junior',
    targetAudience: 'Pelajar SD / SMP / SMA / SMK (Maks. 19 Tahun)',
    quota: '32 Tim',
    specs: {
      dimensions: 'Maks. 20 cm × 20 cm × 20 cm',
      weight: 'Bebas (Tanpa Batasan)',
      controller: 'Mikrokontroler Bebas (AVR, STM32, ESP32)',
      power: 'Maks. 13 Volt (Baterai)',
    },
    rulebookPdfUrl: '/documents/mrc_x/rules/Rule Line Follower Digital JUNIOR MRC X 2026v1.1.pdf',
    description: 'Robot pelacak garis otonom digital dengan pembacaan sensor inframerah presisi melintasi rintangan lintasan dan tikungan tajam.',
  },
  {
    id: 'line-follower-umum',
    name: 'Line Follower Digital Umum',
    targetAudience: 'Mahasiswa & Umum (Semua Kalangan)',
    quota: '36 Tim',
    specs: {
      dimensions: 'Maks. 20 cm × 20 cm × 20 cm',
      weight: 'Bebas (Tanpa Batasan)',
      controller: 'Mikrokontroler Bebas (Algoritma PID Otonom)',
      power: 'Maks. 13 Volt (Baterai)',
    },
    rulebookPdfUrl: '/documents/mrc_x/rules/Rule Line Follower Digital UMUM MRC X 2026v1.1.pdf',
    description: 'Kompetisi kecepatan dan kalkulasi lintasan tingkat lanjut melewati rintangan box fisik dan percabangan terprogram.',
  },
  {
    id: 'robot-soccer',
    name: 'Robot Soccer (2 vs 2)',
    targetAudience: 'Pelajar SMA/SMK & Mahasiswa',
    quota: '30 Tim',
    specs: {
      dimensions: 'Maks. 20 cm × 20 cm × 20 cm per unit',
      weight: 'Maks. 2.5 kg per unit',
      controller: 'Wireless Remote (Bluetooth / 2.4 GHz)',
      power: 'Baterai Maks. 12.6V (3S LiPo)',
    },
    rulebookPdfUrl: '/documents/mrc_x/rules/Rule Robot Soccer MRC X 2026.pdf',
    description: 'Pertandingan sepak bola taktis 2 lawan 2 dengan sistem kendali nirkabel, tendangan presisi, dan koordinasi tim dinamis.',
  },
  {
    id: 'robot-sumo',
    name: 'Robot Sumo Battle 3kg',
    targetAudience: 'Umum & Perguruan Tinggi',
    quota: '32 Tim',
    specs: {
      dimensions: 'Maks. 20 cm × 20 cm (Tinggi Bebas)',
      weight: 'Maks. 3.0 kg',
      controller: 'RC Manual / Semi-Otonom',
      power: 'Maks. 24 Volt DC',
    },
    rulebookPdfUrl: '/documents/mrc_x/rules/Rule Robot Sumo MRC X 2026.pdf',
    description: 'Pertarungan kekuatan torsi dan strategi mekanik di atas Dohyo melingkar untuk mendorong robot lawan keluar batas ring.',
  },
];

export const CategoriesSection: React.FC = () => {
  return (
    <section id="kategori" className="py-16 md:py-24 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>Katalog Cabang Kompetisi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            4 Cabang Lomba Resmi Minangkabau Robot Contest
          </h2>
          <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed">
            Setiap cabang dirancang untuk menguji disiplin rekayasa yang spesifik mulai dari pembacaan sensor presisi, kalkulasi algoritma lintasan, taktik tim sepak bola, hingga ketahanan torsi mekanik.
          </p>
        </div>

        {/* Grid 4 Kategori */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs hover:shadow-soft transition-all duration-200"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                      {cat.targetAudience}
                    </span>
                    <h3 className="text-xl font-bold text-foreground mt-1 tracking-tight">
                      {cat.name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                    Kuota: {cat.quota}
                  </span>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-text-secondary leading-relaxed">
                  {cat.description}
                </p>

                {/* Ringkasan Spesifikasi Teknis */}
                <div className="mt-5 p-4 rounded-lg bg-slate-50 border border-border/70 space-y-2 text-xs">
                  <div className="flex justify-between py-0.5 border-b border-border/50">
                    <span className="text-muted-foreground">Dimensi Robot:</span>
                    <span className="font-medium text-foreground">{cat.specs.dimensions}</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-border/50">
                    <span className="text-muted-foreground">Batas Berat:</span>
                    <span className="font-medium text-foreground">{cat.specs.weight}</span>
                  </div>
                  <div className="flex justify-between py-0.5 border-b border-border/50">
                    <span className="text-muted-foreground">Kontroler:</span>
                    <span className="font-medium text-foreground">{cat.specs.controller}</span>
                  </div>
                  <div className="flex justify-between py-0.5">
                    <span className="text-muted-foreground">Tegangan Maks.:</span>
                    <span className="font-medium text-foreground">{cat.specs.power}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-3">
                <a
                  href={cat.rulebookPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Unduh Rulebook PDF</span>
                  <ArrowUpRight className="w-3 h-3" />
                </a>

                <Link
                  href="#jadwal"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-secondary text-foreground hover:bg-slate-200 transition-colors"
                >
                  <span>Info Pendaftaran</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
