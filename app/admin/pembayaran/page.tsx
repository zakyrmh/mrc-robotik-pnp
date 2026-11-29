import type { Metadata } from 'next';
import { ArrowUpRight, Bell, CreditCard, ReceiptText } from 'lucide-react';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';

export const metadata: Metadata = {
  title: 'Pembayaran | MRC XI',
  robots: { index: false, follow: false },
};

const paymentLinks = [
  {
    title: 'Transaksi',
    description: 'Cari berdasarkan Order ID untuk melihat status, riwayat, dan log notifikasi.',
    label: 'Buka Dashboard Midtrans',
    href: 'https://dashboard.midtrans.com/',
    icon: ReceiptText,
  },
  {
    title: 'Metode pembayaran',
    description: 'Lihat kanal yang aktif untuk merchant dan ajukan aktivasi kanal tambahan.',
    label: 'Kelola metode pembayaran',
    href: 'https://dashboard.midtrans.com/new_payment_method',
    icon: CreditCard,
  },
  {
    title: 'Notifikasi pembayaran',
    description: 'Atur Payment Notification URL melalui Settings → Payment di Dashboard Midtrans.',
    label: 'Lihat panduan pengaturan',
    href: 'https://docs.midtrans.com/docs/payment-settings',
    icon: Bell,
  },
];

export default function AdminPembayaranPage() {
  return (
    <AdminPreviewShell currentPath="/admin/pembayaran" target="pembayaran">
      <main
        id="pembayaran"
        tabIndex={-1}
        className="mx-auto w-full min-w-0 max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      >
        <header className="border-b border-border pb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Pembayaran</h1>
          <p className="mt-1.5 max-w-prose text-sm text-secondary-foreground">
            Masuk ke akun merchant Midtrans untuk memeriksa transaksi dan mengelola pembayaran MRC XI.
          </p>
        </header>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {paymentLinks.map(({ title, description, label, href, icon: Icon }) => (
            <li key={title} className="flex flex-col items-start rounded-lg border border-border bg-card p-5 shadow-xs">
              <Icon aria-hidden="true" className="size-5 text-primary" />
              <h2 className="mt-3 font-semibold text-foreground">{title}</h2>
              <p className="mt-1 flex-1 text-sm text-secondary-foreground">{description}</p>
              <a href={href} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-semibold text-primary hover:underline">
                {label}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </main>
    </AdminPreviewShell>
  );
}
