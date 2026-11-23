import Image from 'next/image';
import Link from 'next/link';
import { Award, ArrowRight, BookOpen, CalendarDays, CircleHelp } from 'lucide-react';

const navigation = [
  { href: '#kategori', label: 'Cabang lomba' },
  { href: '#hall-of-fame', label: 'Hall of Fame', icon: Award },
  { href: '#regulasi', label: 'Rulebook', icon: BookOpen },
  { href: '#jadwal', label: 'Jadwal', icon: CalendarDays },
  { href: '#faq', label: 'FAQ', icon: CircleHelp },
];

function Navigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className={mobile
        ? 'mx-auto flex w-full max-w-7xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6 md:hidden'
        : 'hidden items-center gap-5 lg:gap-6 md:flex'}
    >
      {navigation.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-primary-soft hover:text-primary ${mobile ? '' : 'px-1'}`}
        >
          {Icon && <Icon aria-hidden="true" className="size-4" />}
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 shadow-soft backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="#top" aria-label="Minangkabau Robot Contest XI, ke halaman utama" className="group flex min-w-0 items-center gap-2.5 rounded-md">
          <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Image
              src="/images/logo-politeknik-negeri-padang.webp"
              alt=""
              width={36}
              height={36}
              className="size-7 object-contain sm:size-9"
              priority
            />
            <span aria-hidden="true" className="h-6 w-px bg-border" />
            <Image
              src="/images/logo-ukm-robotik-pnp.webp"
              alt=""
              width={36}
              height={36}
              className="size-7 object-contain sm:size-9"
              priority
            />
            <span aria-hidden="true" className="h-6 w-px bg-border" />
            <Image
              src="/images/logo-mrc.webp"
              alt=""
              width={36}
              height={36}
              className="size-7 object-contain sm:size-9"
              priority
            />
          </div>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-bold tracking-tight text-foreground group-hover:text-primary sm:text-base">
              MRC XI 2027
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">UKM Robotik PNP</span>
          </span>
        </Link>

        <Navigation />

        <Link
          href="#kategori"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover sm:px-4"
        >
          <span className="hidden sm:inline">Lihat kategori</span>
          <span className="sm:hidden">Kategori</span>
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <Navigation mobile />
    </header>
  );
}
