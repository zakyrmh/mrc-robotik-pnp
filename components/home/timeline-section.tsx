import { AlertCircle, CalendarDays } from 'lucide-react';
import { DATA_FREEZE_LABEL } from '@/data/event-schedule';

const timeline = [
  {
    title: 'Pendaftaran Batch 1',
    date: 'Tanggal diumumkan',
    detail: 'Periode pendaftaran gelombang pertama. Informasi biaya dan kuota tersedia sebelum pendaftaran dibuka.',
  },
  {
    title: 'Pendaftaran Batch 2',
    date: 'Tanggal diumumkan',
    detail: 'Periode pendaftaran gelombang kedua. Kuota mengikuti alokasi dan sisa kuota Batch 1.',
  },
  {
    title: 'Batas pembekuan data H-14',
    date: DATA_FREEZE_LABEL,
    detail: 'Data tim dan anggota dikunci menjadi hanya-baca. Perubahan setelah batas waktu mengikuti proses persetujuan panitia.',
    critical: true,
  },
  {
    title: 'Technical Meeting',
    date: 'Tanggal diumumkan',
    detail: 'Panitia dan dewan juri menjelaskan teknis pertandingan serta menjawab pertanyaan peserta.',
  },
  {
    title: 'Hari pertandingan',
    date: 'Dua hari · tanggal diumumkan',
    detail: 'Kompetisi berlangsung di Gedung PKM Politeknik Negeri Padang. Urutan kategori mengikuti jadwal resmi.',
  },
];

export function TimelineSection() {
  return (
    <section id="jadwal" className="border-b border-border bg-secondary py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl sm:mb-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-md bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary">
            <CalendarDays aria-hidden="true" className="size-4" />
            Agenda MRC XI
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Tahapan kompetisi
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
            Tanggal pendaftaran, technical meeting, dan pertandingan akan diumumkan panitia. Batas pembekuan data mengikuti jadwal yang dicantumkan di dokumen rancangan MRC XI.
          </p>
        </div>

        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {timeline.map((item, index) => (
            <li key={item.title} className="relative flex h-full gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
              <span aria-hidden="true" className={`flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold tabular-nums ${item.critical ? 'bg-accent-soft text-accent-strong' : 'bg-primary-soft text-primary'}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <p className={`text-sm font-semibold ${item.critical ? 'text-accent-strong' : 'text-primary'}`}>
                  {item.date}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary-foreground">{item.detail}</p>
                {item.critical && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-md bg-accent-soft px-2.5 py-1.5 text-sm font-semibold text-accent-strong">
                    <AlertCircle aria-hidden="true" className="size-4" />
                    Data menjadi hanya-baca
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
