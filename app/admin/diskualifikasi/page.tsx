import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { DiskualifikasiPreview } from '@/components/admin/diskualifikasi-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Diskualifikasi | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminDiskualifikasiPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  const { diskualifikasiPreview, beritaAcaraCases } = await import('@/data/admin-diskualifikasi-preview');
  return (
    <AdminPreviewShell currentPath="/admin/diskualifikasi" target="diskualifikasi">
      <DiskualifikasiPreview teams={diskualifikasiPreview} cases={beritaAcaraCases} />
    </AdminPreviewShell>
  );
}
