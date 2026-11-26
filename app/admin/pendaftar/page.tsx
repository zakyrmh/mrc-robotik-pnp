import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { RegistrantsPreview } from '@/components/admin/registrants-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Pendaftar | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminRegistrantsPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  const { registrantsPreview } = await import('@/data/admin-registrants-preview');
  return (
    <AdminPreviewShell currentPath="/admin/pendaftar" target="pendaftar">
      <RegistrantsPreview registrants={registrantsPreview} />
    </AdminPreviewShell>
  );
}
