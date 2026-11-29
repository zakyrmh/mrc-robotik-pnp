'use client';

import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useEffect } from 'react';
import { toast, Toaster } from 'sonner';
import './toast.css';

export function Toast() {
  const mobileBottom = process.env.NODE_ENV === 'development' ? '64px' : '16px';

  return (
    <Toaster
      className="mrc-toaster"
      theme="light"
      position="bottom-right"
      mobileOffset={{ left: 16, right: 16, bottom: `max(${mobileBottom}, env(safe-area-inset-bottom))` }}
      gap={8}
      closeButton
      richColors
      containerAriaLabel="Notifikasi"
      duration={5000}
      toastOptions={{ closeButtonAriaLabel: 'Tutup notifikasi' }}
      icons={{
        success: <CircleCheck aria-hidden="true" size={18} />,
        error: <CircleAlert aria-hidden="true" size={18} />,
        info: <Info aria-hidden="true" size={18} />,
        warning: <TriangleAlert aria-hidden="true" size={18} />,
        close: <X aria-hidden="true" size={16} />,
      }}
    />
  );
}

export function ErrorToast({ message }: { message: string }) {
  useEffect(() => {
    toast.error(message, { id: message, duration: 8000 });
  }, [message]);

  return null;
}
