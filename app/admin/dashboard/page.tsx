import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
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
    <div className="min-h-screen bg-surface xl:grid xl:grid-cols-[auto_minmax(0,1fr)]">
      <a href="#ringkasan" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Lewati ke ringkasan
      </a>
      <AdminSidebar currentPath="/admin/dashboard" />
      <DashboardPreview categories={dashboardCategories} scenarios={dashboardScenarios} />
    </div>
  );
}
