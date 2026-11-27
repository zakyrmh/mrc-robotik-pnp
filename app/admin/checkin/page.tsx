import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { CheckinPreview } from '@/components/admin/checkin-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Presensi Hari-H | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminCheckinPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  const { checkinPreview } = await import('@/data/admin-checkin-preview');
  return (
    <AdminPreviewShell currentPath="/admin/checkin" target="checkin">
      <CheckinPreview teams={checkinPreview} />
    </AdminPreviewShell>
  );
}
