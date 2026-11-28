import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { KategoriPreview } from '@/components/admin/kategori-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Kategori Lomba | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminKategoriPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) notFound();

  const { kategoriPreview } = await import('@/data/admin-kategori-preview');
  return (
    <AdminPreviewShell currentPath="/admin/kategori" target="kategori">
      <KategoriPreview categories={kategoriPreview} />
    </AdminPreviewShell>
  );
}
