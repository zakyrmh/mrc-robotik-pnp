import type { Metadata } from 'next';
import { Download, FileText } from 'lucide-react';
import { RULE_DOCS } from '@/data/mrc-x-rulebooks';

export const metadata: Metadata = { title: 'Arsip Rulebook MRC X 2026' };

export default function RulebookArchivePage() {
  return (
    <>
      <h1>Arsip Rulebook MRC X</h1>
      <p className="mt-3 rounded-lg bg-primary-soft px-4 py-3 text-sm text-primary">
        Dokumen edisi 2026. Panitia akan mengumumkan rulebook MRC XI setelah pembaruan.
      </p>
      <ul className="mt-4 divide-y divide-border">
        {RULE_DOCS.map(({ title, fileName, version }) => {
          const href = `/documents/mrc_x/rules/${encodeURIComponent(fileName)}`;

          return (
            <li key={fileName} className="py-4">
              <h2>{title}{version && <span className="ml-2 text-sm font-medium text-muted-foreground">{version}</span>}</h2>
              <div className="flex flex-wrap gap-x-5 text-sm font-semibold text-primary">
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline">
                  <FileText aria-hidden="true" className="size-4" />
                  Buka PDF<span className="sr-only"> {title} (tab baru)</span>
                </a>
                <a href={href} download className="inline-flex min-h-11 items-center gap-2 hover:underline">
                  <Download aria-hidden="true" className="size-4" />
                  Unduh<span className="sr-only"> {title}</span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
