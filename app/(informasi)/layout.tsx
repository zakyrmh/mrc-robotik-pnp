import Link from 'next/link';
import type { ReactNode } from 'react';

export default function InformationLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 bg-secondary px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Navigasi informasi" className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-primary">
          <Link href="/" className="inline-flex min-h-11 items-center hover:underline">Beranda MRC XI</Link>
          <Link href="/keranjang" className="inline-flex min-h-11 items-center hover:underline">Keranjang pendaftaran</Link>
          <Link href="/#kontak" className="inline-flex min-h-11 items-center hover:underline">Bantuan</Link>
        </nav>
        <article className="rounded-xl border border-border bg-card p-5 leading-relaxed [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_section]:mt-6 [&_section]:scroll-mt-6 sm:p-8">
          {children}
        </article>
      </div>
    </main>
  );
}
