'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_LIST: FaqItem[] = [
  {
    question: 'Berapa jumlah tim yang dapat didaftarkan oleh satu sekolah/kampus?',
    answer: 'BRD MRC XI tidak membatasi jumlah tim dari satu institusi. Pendaftaran tetap bergantung pada kuota setiap cabang. Informasi pembukaan pendaftaran akan diumumkan panitia.',
  },
  {
    question: 'Bagaimana kebijakan penerbitan sertifikat bagi pembina yang mendampingi banyak tim?',
    answer: 'Rancangan MRC XI menetapkan satu sertifikat pembimbing per orang untuk setiap edisi, meskipun pembina tersebut mendampingi beberapa tim.',
  },
  {
    question: 'Apakah seorang peserta diperbolehkan bertanding di lebih dari satu kategori lomba?',
    answer: 'Peserta dapat terdaftar pada lebih dari satu kategori. Jika jadwal pertandingan bertabrakan, delegasi perlu mengikuti ketentuan panitia dan jadwal resmi.',
  },
  {
    question: 'Apa konsekuensi aturan pembekuan data pendaftaran pada H-14?',
    answer: 'Pada H-14 pukul 23.59 WIB, data pendaftaran dikunci menjadi hanya-baca. Perubahan setelah batas tersebut hanya dapat mengikuti proses darurat yang disetujui panitia.',
  },
  {
    question: 'Bagaimana prosedur daftar ulang di hari pertandingan di Gedung PKM PNP?',
    answer: 'Rancangan operasional menggabungkan pemindaian QR, penyerahan kokarde, dan tanda tangan pada lembar presensi fisik. Panduan meja registrasi akan diumumkan menjelang acara.',
  },
  {
    question: 'Apakah penonton non-peserta diizinkan masuk ke area kompetisi?',
    answer: 'BRD menetapkan area pertandingan untuk peserta berkokarde resmi. Penonton dapat menyaksikan lomba dari tribun dan tiket dijual secara langsung di lokasi acara.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="border-b border-border bg-background py-16 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Pusat Bantuan & Regulasi</span>
          </div>
          <h2 id="faq-title" className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Pertanyaan Sering Diajukan (FAQ)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary-foreground">
            Ringkasan dokumen bisnis dan rancangan operasional MRC XI. Ketentuan final akan diumumkan panitia.
          </p>
        </div>

        <div aria-labelledby="faq-title" className="max-w-4xl space-y-3">
          {FAQ_LIST.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
              >
                <button
                  type="button"
                  id={`faq-trigger-${idx}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  onClick={() => toggle(idx)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 p-4 text-left text-base font-semibold text-foreground transition-colors hover:text-primary focus-visible:-outline-offset-4 sm:p-5"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                <div
                  id={`faq-panel-${idx}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${idx}`}
                  hidden={!isOpen}
                  className="border-t border-border/70 px-4 pb-5 pt-3 text-sm leading-relaxed text-secondary-foreground sm:px-5"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
