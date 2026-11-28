'use client';

import gsap from 'gsap';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  CalendarDays, ClipboardCheck, CreditCard, FileSpreadsheet, FileWarning, LayoutDashboard,
  ListChecks, LockKeyhole, Menu, PanelLeftClose, PanelLeftOpen, ScanLine, Settings2, Shapes, Wallet, X,
  type LucideIcon,
} from 'lucide-react';

interface AdminMenuItem {
  label: string;
  href: `/admin/${string}`;
  icon: LucideIcon;
  available?: boolean;
}

const dashboard: AdminMenuItem = {
  label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard, available: true,
};

const groups: { label: string; items: AdminMenuItem[] }[] = [
  {
    label: 'Pendaftaran',
    items: [
      { label: 'Pendaftar', href: '/admin/pendaftar', icon: ListChecks, available: true },
      { label: 'Verifikasi berkas', href: '/admin/verifikasi', icon: ClipboardCheck, available: true },
      { label: 'Transaksi', href: '/admin/transaksi', icon: Wallet, available: true },
    ],
  },
  {
    label: 'Operasional',
    items: [
      { label: 'Presensi hari-H', href: '/admin/checkin', icon: ScanLine, available: true },
      { label: 'Diskualifikasi', href: '/admin/diskualifikasi', icon: FileWarning, available: true },
      { label: 'Rekap LPJ', href: '/admin/lpj', icon: FileSpreadsheet, available: true },
    ],
  },
  {
    label: 'Konfigurasi',
    items: [
      { label: 'Kategori lomba', href: '/admin/kategori', icon: Shapes, available: true },
      { label: 'Jadwal acara', href: '/admin/timeline', icon: CalendarDays, available: true },
      { label: 'Pembayaran', href: '/admin/pembayaran', icon: CreditCard, available: true },
      { label: 'Pengaturan', href: '/admin/pengaturan', icon: Settings2, available: true },
    ],
  },
];

const iconButton = 'inline-flex size-11 shrink-0 items-center justify-center rounded-md text-primary hover:bg-primary-soft';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clearDrawerStyles(drawer: HTMLDialogElement) {
  gsap.set(drawer, { clearProps: 'transform' });
  drawer.style.removeProperty('--drawer-backdrop');
}

function MenuItem({ item, currentPath, compact, onNavigate }: {
  item: AdminMenuItem;
  currentPath: AdminMenuItem['href'];
  compact: boolean;
  onNavigate?: () => void;
}) {
  const { label, href, icon: Icon, available } = item;
  const current = currentPath === href;
  const row = `relative flex min-h-10 items-center rounded-xl text-sm ${compact ? 'justify-center' : 'gap-2.5 px-2.5'}`;
  const labelClass = compact ? 'sr-only' : 'min-w-0 flex-1 overflow-hidden whitespace-nowrap';

  if (!available) {
    return (
      <span role="link" aria-disabled="true" title={compact ? `${label} (belum tersedia)` : undefined} className={`${row} ${compact ? 'text-muted-foreground' : 'text-secondary-foreground'}`}>
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span className={labelClass}>{label}</span>
        {!compact && <LockKeyhole aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />}
      </span>
    );
  }

  return (
    <Link href={href} prefetch={false} onClick={onNavigate} title={compact ? label : undefined} aria-current={current ? 'page' : undefined} className={`${row} ${current ? 'bg-primary-soft font-semibold text-primary' : 'text-secondary-foreground hover:text-primary'}`}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span className={labelClass}>{label}</span>
    </Link>
  );
}

function AdminMenu({ id, currentPath, compact = false, onNavigate }: {
  id: string;
  currentPath: AdminMenuItem['href'];
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  return (
    <nav ref={navRef} id={id} aria-label="Navigasi admin" onPointerOver={(event) => {
      const row = (event.target as HTMLElement).closest('a, [role="link"]');
      const nav = navRef.current;
      const pill = pillRef.current;
      if (!row || !nav || !pill) return;
      const bounds = row.getBoundingClientRect();
      const parent = nav.getBoundingClientRect();
      gsap.to(pill, { x: bounds.left - parent.left, y: bounds.top - parent.top, width: bounds.width, height: bounds.height, opacity: 1, duration: prefersReducedMotion() ? 0 : 0.2, ease: 'power2.out' });
    }} onPointerLeave={() => {
      if (pillRef.current) gsap.to(pillRef.current, { opacity: 0, duration: prefersReducedMotion() ? 0 : 0.15 });
    }} className={`relative pb-5 ${compact ? 'space-y-2 px-3' : 'space-y-4 px-4'}`}>
      <span ref={pillRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 rounded-xl bg-muted opacity-0" />
      <MenuItem item={dashboard} currentPath={currentPath} compact={compact} onNavigate={onNavigate} />
      {groups.map(({ label, items }) => (
        <div key={label} className={compact ? 'border-t border-border pt-2' : undefined}>
          <p className={compact ? 'sr-only' : 'mb-1 px-2.5 text-xs font-semibold text-secondary-foreground'}>{label}</p>
          <ul aria-label={label} className="space-y-0.5">
            {items.map((item) => <li key={item.href}><MenuItem item={item} currentPath={currentPath} compact={compact} onNavigate={onNavigate} /></li>)}
          </ul>
        </div>
      ))}
      {!compact && <p className="border-t border-border px-2.5 pt-3 text-xs text-secondary-foreground">Menu bergembok belum tersedia.</p>}
    </nav>
  );
}

function AdminBrand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Image src="/images/logo-mrc.webp" alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
      <span className={compact ? 'sr-only' : 'overflow-hidden whitespace-nowrap'}>
        <span className="block font-display text-base font-bold text-primary">MRC XI 2027</span>
        <span className="block text-xs text-secondary-foreground">Portal panitia</span>
      </span>
    </span>
  );
}

export function AdminSidebar({ currentPath }: { currentPath: AdminMenuItem['href'] }) {
  const [compact, setCompact] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const drawerClosing = useRef(false);
  const dragCleanup = useRef<(() => void) | null>(null);
  const toggleLabel = compact ? 'Perluas sidebar' : 'Perkecil sidebar';
  const ToggleIcon = compact ? PanelLeftOpen : PanelLeftClose;

  function openDrawer() {
    const drawer = drawerRef.current;
    if (!drawer || drawer.open) return;

    drawer.showModal();
    if (prefersReducedMotion()) return;

    gsap.fromTo(drawer, { xPercent: -100, '--drawer-backdrop': 0 }, {
      xPercent: 0,
      '--drawer-backdrop': 1,
      duration: 0.26,
      ease: 'power2.out',
      onComplete: () => clearDrawerStyles(drawer),
    });
  }

  function closeDrawer() {
    const drawer = drawerRef.current;
    if (!drawer?.open || drawerClosing.current) return;

    gsap.killTweensOf(drawer);
    if (prefersReducedMotion()) {
      drawer.close();
      clearDrawerStyles(drawer);
      return;
    }

    drawerClosing.current = true;
    gsap.to(drawer, {
      xPercent: -100,
      '--drawer-backdrop': 0,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        drawer.close();
        clearDrawerStyles(drawer);
        drawerClosing.current = false;
      },
    });
  }

  function setSidebarCompact(next: boolean) {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const width = sidebar.getBoundingClientRect().width;
    gsap.killTweensOf(sidebar);
    if (prefersReducedMotion()) {
      sidebar.style.removeProperty('width');
    } else {
      gsap.fromTo(sidebar, { width }, {
        width: next ? 68 : 260,
        duration: 0.24,
        ease: 'power2.out',
        clearProps: 'width',
      });
    }
    setCompact(next);
    try { localStorage.setItem('mrc-admin-sidebar-compact', String(next)); } catch { /* Storage can be unavailable. */ }
  }

  function startResize(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !sidebarRef.current) return;
    event.preventDefault();
    dragCleanup.current?.();
    const sidebar = sidebarRef.current;
    gsap.killTweensOf(sidebar);
    const startX = event.clientX;
    const startWidth = sidebar.getBoundingClientRect().width;
    let width = startWidth;
    const move = (e: globalThis.PointerEvent) => {
      width = Math.max(68, Math.min(260, startWidth + e.clientX - startX));
      sidebar.style.width = `${width}px`;
    };
    const cleanup = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      dragCleanup.current = null;
    };
    const finish = () => { cleanup(); setSidebarCompact(width < 160); };
    dragCleanup.current = cleanup;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  useEffect(() => {
    const sidebar = sidebarRef.current;
    const drawer = drawerRef.current;
    if (!sidebar || !drawer) return;

    const restore = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem('mrc-admin-sidebar-compact') === 'true') setCompact(true);
      } catch { /* Use the default when storage is unavailable. */ }
    });

    const desktop = window.matchMedia('(min-width: 80rem)');
    const resetOnResize = () => {
      gsap.killTweensOf(sidebar);
      dragCleanup.current?.();
      sidebar.style.removeProperty('width');
      if (!desktop.matches || !drawer.open) return;

      gsap.killTweensOf(drawer);
      drawer.close();
      clearDrawerStyles(drawer);
      drawerClosing.current = false;
    };

    desktop.addEventListener('change', resetOnResize);
    return () => {
      cancelAnimationFrame(restore);
      desktop.removeEventListener('change', resetOnResize);
      dragCleanup.current?.();
      gsap.killTweensOf([sidebar, drawer]);
    };
  }, []);

  return (
    <aside ref={sidebarRef} className={`sticky top-0 z-20 min-w-0 border-b border-border bg-background xl:top-3 xl:m-3 xl:mr-0 xl:h-[calc(100dvh-1.5rem)] xl:self-start xl:rounded-2xl xl:border xl:shadow-soft ${compact ? 'xl:w-[68px]' : 'xl:w-[260px]'}`}>
      <div className="hidden h-full overflow-y-auto overflow-x-hidden rounded-2xl xl:block">
        <div className={`sticky top-0 z-10 flex items-center bg-background pt-5 pb-4 ${compact ? 'flex-col justify-center gap-2' : 'justify-between gap-2 px-4'}`}>
          <AdminBrand compact={compact} />
          <button type="button" aria-label={toggleLabel} title={toggleLabel} aria-expanded={!compact} aria-controls="admin-desktop-navigation" className={iconButton} onClick={() => setSidebarCompact(!compact)}>
            <ToggleIcon aria-hidden="true" className="size-5" />
          </button>
        </div>
        <AdminMenu id="admin-desktop-navigation" currentPath={currentPath} compact={compact} />
      </div>

      <div aria-hidden="true" onPointerDown={startResize} className="absolute inset-y-4 -right-1 hidden w-2 cursor-ew-resize touch-none rounded-full hover:bg-primary/30 active:bg-primary/50 xl:block" />

      <div className="flex min-h-16 items-center justify-between gap-3 px-4 xl:hidden">
        <AdminBrand />
        <button type="button" aria-label="Buka menu admin" aria-haspopup="dialog" aria-controls="admin-mobile-drawer" className={`${iconButton} border border-border`} onClick={openDrawer}>
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </div>

      <dialog
        ref={drawerRef}
        id="admin-mobile-drawer"
        aria-label="Menu admin"
        onCancel={(event) => {
          event.preventDefault();
          closeDrawer();
        }}
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-80 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain border-r border-border bg-background text-foreground shadow-floating backdrop:bg-foreground/40 backdrop:opacity-[var(--drawer-backdrop,1)]"
      >
        <div className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-2 border-b border-border bg-background px-4">
          <AdminBrand />
          <button type="button" aria-label="Tutup menu admin" className={iconButton} onClick={closeDrawer}>
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="pt-3"><AdminMenu id="admin-mobile-navigation" currentPath={currentPath} onNavigate={closeDrawer} /></div>
      </dialog>
    </aside>
  );
}
