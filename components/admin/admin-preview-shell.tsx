import type { ReactNode } from 'react';
import { AdminSidebar } from './admin-sidebar';

export function AdminPreviewShell({ currentPath, target, children }: {
  currentPath: '/admin/dashboard' | '/admin/pendaftar' | '/admin/verifikasi' | '/admin/transaksi' | '/admin/checkin' | '/admin/diskualifikasi' | '/admin/lpj' | '/admin/kategori' | '/admin/timeline' | '/admin/pembayaran' | '/admin/pengaturan';
  target: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface xl:grid xl:grid-cols-[auto_minmax(0,1fr)]">
      <a href={`#${target}`} className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        Lewati ke konten utama
      </a>
      <AdminSidebar currentPath={currentPath} />
      {children}
    </div>
  );
}
