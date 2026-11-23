import React from 'react';
import { FileText, Download, ExternalLink, Route, BookOpen } from 'lucide-react';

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

export const RulesSection: React.FC = () => {
  return (
    <section id="regulasi" className="border-b border-border bg-background py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end sm:mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Arsip regulasi</span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              Rulebook dan denah lintasan
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
              Buka arsip rulebook MRC X sebagai acuan teknis. Ketentuan resmi MRC XI akan diumumkan panitia.
            </p>
          </div>
        </div>

        {/* Grid Rulebooks */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {RULE_DOCS.map((doc, idx) => {
            const fileHref = `/documents/mrc_x/rules/${encodeURIComponent(doc.fileName)}`;
            return (
              <div
                key={idx}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-soft sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-primary">
                      {doc.category}
                    </span>
                    {doc.version && (
                      <span className="rounded-md border border-primary/20 bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                        {doc.version}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                    {doc.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-secondary-foreground">
                    {doc.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <a
                    href={fileHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Buka rulebook MRC X</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground" />
                    <span className="sr-only"> (membuka tab baru)</span>
                  </a>

                  <a
                    href={fileHref}
                    download
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-secondary px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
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
        <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-xl border border-border bg-secondary p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
              <Route className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground">Denah Track Line Follower Resmi</h4>
              <p className="mt-1 text-sm leading-relaxed text-secondary-foreground">
                Gambar visual layout arena lintasan untuk kalibrasi sensor inframerah dan uji coba robot tim.
              </p>
            </div>
          </div>

          <a
            href="/documents/mrc_x/rules/track_lf.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Lihat Layout Track</span>
            <ExternalLink aria-hidden="true" className="size-4 text-muted-foreground" />
          </a>
        </div>
      </div>
    </section>
  );
};
