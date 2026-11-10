import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Award, BookOpen, Calendar, HelpCircle, ArrowRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo institusi dan MRC */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex items-center gap-2">
              <Image
                src="/images/logo-politeknik-negeri-padang.webp"
                alt="Logo Politeknik Negeri Padang"
                width={36}
                height={36}
                className="h-9 w-auto object-contain" style={{ width: 'auto' }}
                priority
              />
              <div className="h-6 w-px bg-border" />
              <Image
                src="/images/logo-ukm-robotik-pnp.webp"
                alt="Logo UKM Robotik PNP"
                width={36}
                height={36}
                className="h-9 w-auto object-contain" style={{ width: 'auto' }}
                priority
              />
              <div className="h-6 w-px bg-border" />
              <Image
                src="/images/logo-mrc.webp"
                alt="Logo Minangkabau Robot Contest"
                width={36}
                height={36}
                className="h-9 w-auto object-contain"
                style={{ width: 'auto' }}
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-foreground group-hover:text-primary transition-colors">
                MRC XI 2027
              </span>
              <span className="text-[10px] text-muted-foreground leading-none font-medium">
                UKM Robotik PNP
              </span>
            </div>
          </Link>

          {/* Navigasi Utama */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-text-secondary">
            <Link href="#kategori" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <span>Cabang Lomba</span>
            </Link>
            <Link href="#hall-of-fame" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Hall of Fame</span>
            </Link>
            <Link href="#regulasi" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Regulasi</span>
            </Link>
            <Link href="#jadwal" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Jadwal</span>
            </Link>
            <Link href="#faq" className="hover:text-primary transition-colors flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FAQ</span>
            </Link>
          </nav>

          {/* CTA Header */}
          <div className="flex items-center gap-2.5">
            <Link
              href="#kategori"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-primary text-white hover:bg-primary-hover shadow-xs transition-colors"
            >
              <span>Daftar Tim</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};
