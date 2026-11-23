import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';

const quickLinks = [
  { href: '#kategori', label: 'Cabang lomba' },
  { href: '#hall-of-fame', label: 'Hall of Fame MRC X' },
  { href: '#regulasi', label: 'Arsip rulebook' },
  { href: '#jadwal', label: 'Tahapan kompetisi' },
  { href: '#faq', label: 'Pertanyaan umum' },
  { href: '#kontak', label: 'Hubungi panitia' },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <Image src="/images/logo-politeknik-negeri-padang.webp" alt="Logo Politeknik Negeri Padang" width={36} height={36} className="size-9 object-contain" />
              <span aria-hidden="true" className="h-6 w-px bg-border" />
              <Image src="/images/logo-ukm-robotik-pnp.webp" alt="Logo UKM Robotik PNP" width={36} height={36} className="size-9 object-contain" />
              <span aria-hidden="true" className="h-6 w-px bg-border" />
              <Image src="/images/logo-mrc.webp" alt="Logo Minangkabau Robot Contest" width={36} height={36} className="size-9 object-contain" />
            </div>
            <h2 className="font-display text-lg font-bold text-foreground">Minangkabau Robot Contest XI 2027</h2>
            <p className="max-w-prose text-sm leading-relaxed text-secondary-foreground">
              Kompetisi robotika nasional yang diselenggarakan oleh UKM Robotik Politeknik Negeri Padang.
            </p>
            <div className="space-y-2 text-sm text-secondary-foreground">
              <p className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>Gedung PKM, Kampus Politeknik Negeri Padang, Limau Manis, Padang.</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-primary" />
                <a className="rounded-sm underline-offset-4 hover:text-primary hover:underline" href="mailto:infokomrobotikpnp2024@gmail.com">
                  infokomrobotikpnp2024@gmail.com
                </a>
              </p>
            </div>
          </div>

          <nav aria-label="Navigasi footer">
            <h2 className="mb-3 font-display text-base font-bold text-foreground">Jelajahi</h2>
            <ul className="space-y-1">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link className="inline-flex min-h-10 items-center rounded-sm text-sm text-secondary-foreground underline-offset-4 hover:text-primary hover:underline" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-3 font-display text-base font-bold text-foreground">Informasi kompetisi</h2>
            <p className="mb-4 text-sm leading-relaxed text-secondary-foreground">
              Jadwal, rulebook MRC XI, dan informasi pendaftaran akan diumumkan melalui kanal resmi panitia.
            </p>
            <div className="space-y-1 rounded-lg border border-border bg-background p-4 text-sm text-secondary-foreground">
              <span className="block font-semibold text-foreground">Pembekuan data H-14</span>
              <p>Data pendaftaran akan dikunci sesuai tenggat resmi kompetisi.</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p>© 2027 UKM Robotik Politeknik Negeri Padang.</p>
          <p>Mesin. Logika. Juara.</p>
        </div>
      </div>
    </footer>
  );
}
