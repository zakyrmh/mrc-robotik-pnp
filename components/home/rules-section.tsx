import React from 'react';
import Link from 'next/link';
import { FileText, Download, ExternalLink, Route, Cloud, BookOpen } from 'lucide-react';

const GOOGLE_DRIVE_URL = 'https://drive.google.com/drive/folders/171jfnw-J5aiGvSFevZ8O1WhFfsoAL4M2?usp=sharing';

interface RuleDoc {
  title: string;
  category: string;
  fileName: string;
  version?: string;
  description: string;
}

const RULE_DOCS: RuleDoc[] = [
  {
    title: 'Rule Line Follower Digital — Junior',
    category: 'Line Follower Junior (≤ 19 Tahun)',
    fileName: 'Rule Line Follower Digital JUNIOR MRC X 2026v1.1.pdf',
    version: 'v1.1',
    description: 'Spesifikasi dimensi robot (20x20x20 cm), batasan tegangan 13V, aturan lintasan, dan sistem poin rintangan Junior.',
  },
  {
    title: 'Rule Line Follower Digital — Umum',
    category: 'Line Follower Umum (Semua Kalangan)',
    fileName: 'Rule Line Follower Digital UMUM MRC X 2026v1.1.pdf',
    version: 'v1.1',
    description: 'Spesifikasi sistem algoritma PID, toleransi box kardus dan rintangan fisik lapangan, serta kualifikasi babak final.',
  },
  {
    title: 'Rule Robot Soccer (2 vs 2)',
    category: 'Robot Soccer',
    fileName: 'Rule Robot Soccer MRC X 2026.pdf',
    description: 'Dimensi robot (maks. 2.5 kg), batas wireless 2.4 GHz, mekanisme penalti, dan regulasi pertandingan 2 babak @ 5 menit.',
  },
  {
    title: 'Rule Robot Sumo Battle 3kg',
    category: 'Robot Sumo',
    fileName: 'Rule Robot Sumo MRC X 2026.pdf',
    description: 'Batasan berat 3.0 kg, spesifikasi ring dohyo kayu cat hitam & garis putih, aturan magnet/suction, dan sistem poin Yuko.',
  },
];

export const RulesSection: React.FC = () => {
  return (
    <section id="regulasi" className="py-16 md:py-24 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Regulasi & Berkas Lapangan</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
              Pedoman Teknis & Peraturan Lomba
            </h2>
            <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed">
              Seluruh ketentuan teknis, dimensi hardware, dan regulasi arena pertandingan dapat diakses langsung maupun diunduh tanpa perlu registrasi akun.
            </p>
          </div>

          <a
            href={GOOGLE_DRIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 transition-colors shrink-0 shadow-xs"
          >
            <Cloud className="w-4 h-4 text-primary" />
            <span>Folder Google Drive Lengkap</span>
            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
          </a>
        </div>

        {/* Grid Rulebooks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RULE_DOCS.map((doc, idx) => {
            const fileHref = `/documents/mrc_x/rules/${encodeURIComponent(doc.fileName)}`;
            return (
              <div
                key={idx}
                className="flex flex-col justify-between p-6 rounded-xl border border-border bg-card shadow-xs hover:shadow-soft transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                      {doc.category}
                    </span>
                    {doc.version && (
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {doc.version}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-foreground mt-2">
                    {doc.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-text-secondary mt-2.5 leading-relaxed">
                    {doc.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between gap-4">
                  <a
                    href={fileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Buka Dokumen PDF</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                  </a>

                  <a
                    href={fileHref}
                    download
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-secondary text-foreground hover:bg-slate-200 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Gambar Referensi Arena */}
        <div className="mt-8 p-6 rounded-xl border border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-lg bg-white border border-border flex items-center justify-center text-primary shrink-0">
              <Route className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground">Denah Track Line Follower Resmi</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Gambar visual layout arena lintasan untuk kalibrasi sensor inframerah dan uji coba robot tim.
              </p>
            </div>
          </div>

          <a
            href="/documents/mrc_x/rules/track_lf.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-border text-foreground hover:bg-slate-50 transition-colors shrink-0 shadow-xs"
          >
            <span>Lihat Layout Track</span>
            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
          </a>
        </div>
      </div>
    </section>
  );
};
