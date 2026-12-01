'use client';

import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { DATA_FREEZE_AT, DATA_FREEZE_LABEL } from '@/data/event-schedule';

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const units: Array<{ key: keyof Countdown; label: string }> = [
  { key: 'days', label: 'Hari' },
  { key: 'hours', label: 'Jam' },
  { key: 'minutes', label: 'Menit' },
  { key: 'seconds', label: 'Detik' },
];

function getCountdown(milliseconds: number): Countdown {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));

  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function DataFreezeCountdown({
  freezeAt = DATA_FREEZE_AT,
  freezeLabel = DATA_FREEZE_LABEL,
}: {
  freezeAt?: string;
  freezeLabel?: string;
}) {
  const [countdown, setCountdown] = useState<Countdown | null>(null);
  const [hasPassed, setHasPassed] = useState(false);

  useEffect(() => {
    const targetMs = new Date(freezeAt).getTime();
    let intervalId: number | undefined;
    const updateCountdown = () => {
      const remaining = targetMs - Date.now();
      setHasPassed(remaining <= 0);
      setCountdown(getCountdown(remaining));
      if (remaining <= 0 && intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
    };

    updateCountdown();
    if (targetMs > Date.now()) {
      intervalId = window.setInterval(updateCountdown, 1000);
    }
    return () => window.clearInterval(intervalId);
  }, [freezeAt]);

  return (
    <div className="px-5 py-5 sm:px-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-strong">
          <Clock3 aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 className="text-base font-bold text-foreground">Batas pembekuan data H-14</h2>
          <p className="mt-1 text-sm leading-relaxed text-secondary-foreground">{freezeLabel}</p>
        </div>
      </div>

      {hasPassed ? (
        <p role="status" className="mt-4 rounded-md bg-muted px-3 py-2 text-sm font-medium text-foreground">
          Batas pembekuan data telah lewat.
        </p>
      ) : (
        <div
          aria-label={`Hitung mundur menuju batas pembekuan data, ${freezeLabel}`}
          aria-live="off"
          className="mt-4 grid grid-cols-4 gap-2"
          role="timer"
        >
          {units.map(({ key, label }) => (
            <div key={key} className="rounded-md border border-border bg-secondary px-2 py-2.5 text-center">
              <span className="block font-mono text-xl font-bold tabular-nums text-primary sm:text-2xl">
                {countdown ? String(countdown[key]).padStart(2, '0') : '--'}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Setelah batas ini, data pendaftaran menjadi hanya-baca. Perubahan darurat mengikuti persetujuan panitia.
      </p>
    </div>
  );
}
