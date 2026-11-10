import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Mail, Phone, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-slate-50 text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Identitas Organisasi */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo-politeknik-negeri-padang.webp"
                alt="Logo Politeknik Negeri Padang"
                width={36}
                height={36}
                className="h-9 w-auto object-contain" style={{ width: 'auto' }}
              />
              <div className="h-6 w-px bg-border" />
              <Image
                src="/images/logo-ukm-robotik-pnp.webp"
                alt="Logo UKM Robotik PNP"
                width={36}
                height={36}
                className="h-9 w-auto object-contain" style={{ width: 'auto' }}
              />
              <div className="h-6 w-px bg-border" />
              <Image
                src="/images/logo-mrc.webp"
                alt="Logo Minangkabau Robot Contest"
                width={36}
                height={36}
                className="h-9 w-auto object-contain"
                style={{ width: 'auto' }}
              />
            </div>
            <p className="text-sm font-semibold text-foreground">
              Minangkabau Robot Contest XI (MRC XI 2027)
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-md">
              Kompetisi robotika nasional tahunan yang diselenggarakan oleh Unit Kegiatan Mahasiswa (UKM) Robotik Politeknik Negeri Padang untuk memupuk rekayasa teknologi dan sportivitas generasi muda Indonesia.
            </p>
            <div className="pt-2 text-xs text-muted-foreground space-y-1.5">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-primary shrink-0" />
                <span>Gedung P Lantai 2, Kampus Politeknik Negeri Padang, Limau Manis, Padang, Sumatera Barat.</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>infokomrobotikpnp2024@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Tautan Cepat */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">
              Navigasi Cepat
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="#kategori" className="hover:text-primary transition-colors">
                  Katalog Cabang Lomba
                </Link>
              </li>
              <li>
                <Link href="#hall-of-fame" className="hover:text-primary transition-colors">
                  Hall of Fame MRC X
                </Link>
              </li>
              <li>
                <Link href="#regulasi" className="hover:text-primary transition-colors">
                  Regulasi & Rulebook PDF
                </Link>
              </li>
              <li>
                <Link href="#jadwal" className="hover:text-primary transition-colors">
                  Jadwal & Agenda Lomba
                </Link>
              </li>
              <li>
                <Link href="#faq" className="hover:text-primary transition-colors">
                  Pertanyaan Sering Diajukan (FAQ)
                </Link>
              </li>
            </ul>
          </div>

          {/* Akreditasi & Tata Kelola */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">
              Tata Kelola Kompetisi
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed mb-3">
              Diselenggarakan secara independen dan akuntabel oleh UKM Robotik PNP dengan regulasi terbuka, penjurian yang dapat dipertanggungjawabkan, dan tata kelola data peserta yang terukur.
            </p>
            <div className="p-3 rounded-lg bg-white border border-border text-[11px] text-muted-foreground space-y-1">
              <span className="font-semibold text-foreground block">Aturan Batas Data H-14:</span>
              <p>Seluruh data delegasi, pembina, dan anggota tim dibekukan tepat H-14 sebelum hari pelaksanaan kompetisi.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-muted-foreground">
          <p>© 2026-2027 UKM Robotik Politeknik Negeri Padang. Hak cipta dilindungi.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-foreground">Sistem Kompetisi Resmi MRC XI</span>
            <span>•</span>
            <span className="hover:text-foreground">Light-Mode Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
