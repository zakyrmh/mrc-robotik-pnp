'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Trophy, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';

interface CountdownTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// Target estimasi pembukaan pendaftaran resmi MRC XI
const TARGET_DATE = new Date('2026-12-01T08:00:00+07:00').getTime();

export const HeroSection: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<CountdownTime>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isMounted, setIsMounted] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    visible: { opacity: 1, y: 0 },
  };

  useEffect(() => {
    setIsMounted(true);
    const updateCountdown = () => {
      const difference = TARGET_DATE - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary-soft/40 via-white to-white py-16 sm:py-24 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Kolom Kiri: Informasi Editorial Utama */}
          <motion.div
            className="lg:col-span-7"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
          >
            <motion.div variants={itemVariants} transition={{ duration: 0.4 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-primary/20 text-primary shadow-xs mb-6">
              <span className="flex h-2 w-2 rounded-full bg-accent-strong animate-pulse" />
              <span>Penyelenggaraan Resmi Edisi XI • UKM Robotik Politeknik Negeri Padang</span>
            </motion.div>

            <motion.h1 variants={itemVariants} transition={{ duration: 0.45 }} className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground font-display leading-[1.12]">
              Minangkabau <br />
              <span className="text-primary">Robot Contest XI</span>
            </motion.h1>

            <motion.p variants={itemVariants} transition={{ duration: 0.45 }} className="mt-5 text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl">
              Ajang kompetisi rekayasa robotika tingkat regional se-Sumatra. Menguji ketepatan algoritma otonom, strategi taktis, dan ketangguhan mekanik delegasi pelajar serta perguruan tinggi terbaik dari seluruh Indonesia.
            </motion.p>

            <motion.div variants={itemVariants} transition={{ duration: 0.45 }} className="mt-8 flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-foreground font-medium">
              <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-lg border border-border shadow-xs">
                <Calendar className="w-4 h-4 text-primary shrink-0" />
                <span>Februari 2027 (Jadwal Resmi)</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-lg border border-border shadow-xs">
                <MapPin className="w-4 h-4 text-accent-strong shrink-0" />
                <span>Gedung PKM Politeknik Negeri Padang</span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-lg border border-border shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Standar Tata Kelola Nasional</span>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} transition={{ duration: 0.45 }} className="mt-10 flex flex-wrap items-center gap-3">
              <motion.div whileHover={shouldReduceMotion ? undefined : { y: -2 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
                <Link
                href="#kategori"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-primary text-white hover:bg-primary-hover shadow-soft transition-colors"
                >
                  <span>Eksplorasi Cabang Lomba</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={shouldReduceMotion ? undefined : { y: -2 }} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
                <Link
                href="#hall-of-fame"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-white border border-border text-foreground hover:bg-slate-50 transition-colors shadow-xs"
                >
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <span>Hall of Fame MRC X</span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Kolom Kanan: Card Countdown Menuju Pendaftaran */}
          <motion.div
            className="lg:col-span-5"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 }}
          >
            <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-floating">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider mb-2">
                <Clock className="w-4 h-4" />
                <span>Hitung Mundur Pembukaan Registrasi</span>
              </div>
              <h3 className="text-xl font-bold text-foreground">
                Menuju Gelombang Pendaftaran
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Persiapkan tim, robot, dan dokumen institusi sebelum kuota per cabang habis.
              </p>

              {/* Angka Countdown */}
              {isMounted && (
                <div className="grid grid-cols-4 gap-2.5 my-6 text-center">
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-primary tabular-nums">
                      {timeLeft.days}
                    </span>
                    <span className="text-[11px] text-muted-foreground uppercase font-medium">Hari</span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-primary tabular-nums">
                      {timeLeft.hours}
                    </span>
                    <span className="text-[11px] text-muted-foreground uppercase font-medium">Jam</span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-primary tabular-nums">
                      {timeLeft.minutes}
                    </span>
                    <span className="text-[11px] text-muted-foreground uppercase font-medium">Menit</span>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-border">
                    <span className="block text-2xl sm:text-3xl font-extrabold font-mono text-accent-strong tabular-nums">
                      {timeLeft.seconds}
                    </span>
                    <span className="text-[11px] text-muted-foreground uppercase font-medium">Detik</span>
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-lg bg-accent-soft border border-amber-200/60 text-xs text-accent-strong leading-relaxed space-y-1">
                <span className="font-bold block">Pemberitahuan Sistem Kuota:</span>
                <p>
                  Sistem checkout mengunci kuota 1 jam per pesanan. Pembekuan seluruh data delegasi berlaku ketat pada H-14.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
