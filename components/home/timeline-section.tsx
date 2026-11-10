import React from 'react';
import { Calendar, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const TIMELINE_STEPS = [
  {
    phase: 'Fase 1: Pendaftaran Awal (Early Bird & Reguler)',
    date: '1 Desember 2026 – 10 Januari 2027',
    description: 'Pendaftaran delegasi sekolah dan kampus secara daring melalui portal resmi MRC XI dengan sistem penguncian kuota instan.',
    status: 'UPCOMING',
  },
  {
    phase: 'Fase 2: Batas Pembekuan Data (H-14)',
    date: '15 Januari 2027 (Pukul 23:59 WIB)',
    description: 'Kunci otomatis data seluruh delegasi (nama pembina, ketua, anggota, ejaan sertifikat). Setelah batas ini, data berstatus Read-Only permanen.',
    status: 'CRITICAL',
  },
  {
    phase: 'Fase 3: Technical Meeting Daring',
    date: '25 Januari 2027',
    description: 'Penjelasan tata tertib pertandingan, sesi tanya-jawab regulasi arena bersama dewan juri, serta pengundian bagan tanding.',
    status: 'UPCOMING',
  },
  {
    phase: 'Fase 4: Hari Pertandingan & Meja Registrasi Hybrid',
    date: 'Februari 2027 (2 Hari Kompetisi Penuh)',
    description: 'Daftar ulang fisik di Gedung PKM PNP, running test arena, penyisihan grup, babak gugur, dan seremoni penganugerahan juara.',
    status: 'EVENT',
  },
];

export const TimelineSection: React.FC = () => {
  return (
    <section id="jadwal" className="py-16 md:py-24 bg-surface border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
            <Calendar className="w-3.5 h-3.5" />
            <span>Agenda & Alur Waktu</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            Jadwal Resmi Kompetisi MRC XI
          </h2>
          <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed">
            Perhatikan batas waktu setiap tahapan krusial, terutama penutupan data H-14 untuk menjaga akurasi data, pencetakan dokumen, dan kelancaran operasional kompetisi.
          </p>
        </div>

        <div className="relative border-l-2 border-primary/20 ml-3 sm:ml-4 space-y-8 pb-4">
          {TIMELINE_STEPS.map((step, idx) => (
            <div key={idx} className="relative pl-6 sm:pl-8">
              {/* Timeline marker */}
              <div className={`absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 bg-white ${
                step.status === 'CRITICAL' ? 'border-amber-600 ring-4 ring-amber-100' : 'border-primary'
              }`} />

              <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-primary">
                    {step.date}
                  </span>
                  {step.status === 'CRITICAL' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      <AlertCircle className="w-3 h-3 text-amber-600" />
                      Aturan Wajib Kunci H-14
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-foreground mt-1.5">
                  {step.phase}
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary mt-2 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
