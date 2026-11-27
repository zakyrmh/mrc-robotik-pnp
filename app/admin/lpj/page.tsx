import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { LpjPreview } from '@/components/admin/lpj-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Rekap LPJ | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminLpjPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  const { checkinPreview } = await import('@/data/admin-checkin-preview');
  return (
    <AdminPreviewShell currentPath="/admin/lpj" target="lpj">
      <LpjPreview teams={checkinPreview} />
    </AdminPreviewShell>
  );
}
