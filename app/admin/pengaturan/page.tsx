import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { PengaturanPreview } from '@/components/admin/pengaturan-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Pengaturan | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminPengaturanPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  return (
    <AdminPreviewShell currentPath="/admin/pengaturan" target="pengaturan">
      <PengaturanPreview />
    </AdminPreviewShell>
  );
}
