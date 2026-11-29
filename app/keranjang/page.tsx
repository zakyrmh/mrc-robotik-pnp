import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CircleHelp } from 'lucide-react';
import { CheckoutBuilder } from './checkout-builder';

export const metadata: Metadata = {
  title: 'Keranjang Pendaftaran — MRC XI 2027',
};

export default function CartPage() {
  return (
    <>
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-h-11 items-center gap-3 rounded-md font-display text-sm font-bold">
            <Image src="/images/logo-mrc.webp" width={36} height={36} alt="" />
            MRC XI 2027
          </Link>
          <Link href="/#kontak" className="flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-primary hover:bg-primary-soft">
            <CircleHelp aria-hidden="true" className="size-4" />
            Bantuan
          </Link>
        </div>
      </header>
      <main className="flex-1 bg-secondary">
        <div className="mx-auto max-w-7xl px-4 pt-5 pb-10 sm:px-6 lg:px-8">
          <Link href="/#kategori" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Kembali ke kategori
          </Link>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Keranjang pendaftaran</h1>
          <p className="mt-2 text-sm text-secondary-foreground sm:text-base">Daftarkan beberapa tim dalam satu pesanan.</p>
          <p className="mt-5 rounded-lg border border-primary/20 bg-primary-soft px-4 py-3 text-sm text-primary">
            <strong>Simulasi checkout.</strong> Harga dan kuota adalah contoh. Gunakan data uji untuk meninjau pesanan.
          </p>
          <CheckoutBuilder />
        </div>
      </main>
    </>
  );
}
