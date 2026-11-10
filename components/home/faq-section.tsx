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
    answer: 'Tidak ada batasan jumlah tim yang didaftarkan oleh satu institusi, selama kuota per cabang lomba masih tersedia. Pembina dapat mendaftarkan beberapa tim sekaligus dalam satu transaksi pesanan di portal pendaftaran.',
  },
  {
    question: 'Bagaimana kebijakan penerbitan sertifikat bagi pembina yang mendampingi banyak tim?',
    answer: 'Sesuai tata kelola Canonical Person MRC, seorang pembina hanya akan diterbitkan 1 (satu) lembar sertifikat pembimbing resmi per edisi, yang mencantumkan institusi dan seluruh delegasi binaannya, guna menjaga akurasi data serta integritas tata kelola delegasi.',
  },
  {
    question: 'Apakah seorang peserta diperbolehkan bertanding di lebih dari satu kategori lomba?',
    answer: 'Secara sistem diperbolehkan, namun seluruh konsekuensi benturan jadwal pertandingan di arena menjadi tanggung jawab mandiri delegasi yang bersangkutan tanpa ada penundaan jadwal oleh panitia.',
  },
  {
    question: 'Apa konsekuensi aturan pembekuan data pendaftaran pada H-14?',
    answer: 'Tepat 14 hari sebelum hari pelaksanaan kompetisi, portal mandiri tim akan dikunci secara permanen menjadi status Read-Only. Perubahan nama personil, penggantian anggota, atau revisi ejaan institusi tidak lagi dapat dilakukan kecuali melalui permohonan darurat Super Admin.',
  },
  {
    question: 'Bagaimana prosedur daftar ulang di hari pertandingan di Gedung PKM PNP?',
    answer: 'Daftar ulang menggunakan sistem hybrid: pemindaian e-tiket QR code untuk pencetakan kokarde fisik di meja registrasi, dilanjutkan dengan penandatanganan lembar presensi basah fisik sebagai bukti kehadiran sah untuk laporan pertanggungjawaban (LPJ).',
  },
  {
    question: 'Apakah penonton non-peserta diizinkan masuk ke area kompetisi?',
    answer: 'Lantai dasar arena pertandingan merupakan area steril khusus pemegang kokarde resmi. Penonton, suporter, dan keluarga dapat menyaksikan jalannya kompetisi dari area tribun atas dengan membeli tiket masuk paket merchandise yang tersedia secara On-The-Spot (OTS) di pintu masuk gedung PKM.',
  },
];

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-16 md:py-24 bg-white border-b border-border">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-soft text-primary mb-3">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Pusat Bantuan & Regulasi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground font-display">
            Pertanyaan Sering Diajukan (FAQ)
          </h2>
          <p className="mt-3 text-sm text-text-secondary">
            Jawaban resmi seputar pendaftaran, teknis perlombaan, dan tata tertib venue.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_LIST.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-border bg-card overflow-hidden transition-all shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-semibold text-sm sm:text-base text-foreground hover:text-primary transition-colors gap-4"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border/50 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
