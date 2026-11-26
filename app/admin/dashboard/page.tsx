import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminPreviewShell } from '@/components/admin/admin-preview-shell';
import { DashboardPreview } from '@/components/admin/dashboard-preview';
import { isPreviewEnabled } from '@/lib/admin-dashboard';

export const metadata: Metadata = {
  title: 'Dashboard Panitia | MRC XI',
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  if (!isPreviewEnabled(process.env.NODE_ENV, process.env.MRC_ADMIN_PREVIEW)) {
    notFound();
  }

  const { dashboardCategories, dashboardScenarios } = await import('@/data/admin-dashboard-preview');
  return (
    <AdminPreviewShell currentPath="/admin/dashboard" target="ringkasan">
      <DashboardPreview categories={dashboardCategories} scenarios={dashboardScenarios} />
    </AdminPreviewShell>
  );
}
