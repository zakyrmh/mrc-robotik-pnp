import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { ArrowRight, Cpu, Users } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';

interface BatchRow {
  batch_number: number;
  price: number;
  quota_allocated: number;
  quota_reserved: number;
  quota_paid: number;
  start_date: string;
  end_date: string;
}

interface CategoryRow {
  id: string;
  name: string;
  min_age_years: number;
  max_age_years: number;
  max_members_per_team: number;
  batch_configs: BatchRow[];
}

const numberFormatter = new Intl.NumberFormat('id-ID');
const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeZone: 'Asia/Jakarta',
});

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

function formatAgeRange(min: number, max: number) {
  if (min <= 0 && max >= 99) return 'Terbuka untuk semua usia';
  if (min > 0 && max >= 99) return `Usia minimal ${min} tahun`;
  if (min <= 0) return `Usia maksimal ${max} tahun`;
  return `Usia ${min}–${max} tahun`;
}

function formatBatchRange(start: string, end: string) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return '';
  return dateFormatter.formatRange(startDate, endDate);
}

function CategoryCard({ category, nowMs }: { category: CategoryRow; nowMs: number }) {
  const batches = [...category.batch_configs].sort((a, b) => a.batch_number - b.batch_number);
  const totalAllocated = batches.reduce((sum, batch) => sum + batch.quota_allocated, 0);
  const totalRemaining = batches.reduce(
    (sum, batch) => sum + Math.max(0, batch.quota_allocated - batch.quota_reserved - batch.quota_paid),
    0,
  );

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-secondary-foreground">
            {formatAgeRange(category.min_age_years, category.max_age_years)}
          </p>
          <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {category.name}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-sm font-semibold text-primary tabular-nums">
          {numberFormatter.format(totalRemaining)} / {numberFormatter.format(totalAllocated)} slot
        </span>
      </div>

      <p className="mt-3 inline-flex items-center gap-2 text-sm text-secondary-foreground">
        <Users aria-hidden="true" className="size-4 text-primary" />
        Maksimal {numberFormatter.format(category.max_members_per_team)} anggota per tim
      </p>

      <div className="mt-5 space-y-2 rounded-lg bg-secondary p-4 text-sm">
        {batches.length === 0 ? (
          <p className="text-muted-foreground">Jadwal dan biaya batch belum dikonfigurasi.</p>
        ) : (
          batches.map((batch) => {
            const remaining = Math.max(0, batch.quota_allocated - batch.quota_reserved - batch.quota_paid);
            const startMs = new Date(batch.start_date).getTime();
            const endMs = new Date(batch.end_date).getTime();
            const isOpen = nowMs >= startMs && nowMs <= endMs && remaining > 0;
            const rangeLabel = formatBatchRange(batch.start_date, batch.end_date);

            return (
              <div
                key={batch.batch_number}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border/70 pb-2 last:border-0 last:pb-0"
              >
                <div>
                  <span className="font-semibold text-foreground">Batch {batch.batch_number}</span>
                  {isOpen && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
                      Dibuka
                    </span>
                  )}
                  {rangeLabel && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{rangeLabel}</p>
                  )}
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-semibold text-foreground">{formatRupiah(Number(batch.price))}</p>
                  <p className="text-xs text-muted-foreground">
                    {numberFormatter.format(remaining)} / {numberFormatter.format(batch.quota_allocated)} slot
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </article>
  );
}

async function fetchPublishedCategories() {
  try {
    const response = await createSupabaseServerClient()
      .from('categories')
      .select(`
        id,
        name,
        min_age_years,
        max_age_years,
        max_members_per_team,
        batch_configs (
          batch_number,
          price,
          quota_allocated,
          quota_reserved,
          quota_paid,
          start_date,
          end_date
        )
      `)
      .eq('is_active', true)
      .is('deleted_at', null)
      .is('batch_configs.deleted_at', null)
      .order('name')
      .order('batch_number', { referencedTable: 'batch_configs' })
      .abortSignal(AbortSignal.timeout(5000))
      .returns<CategoryRow[]>();

    return { ...response, nowMs: Date.now() };
  } catch {
    return { data: null, error: true, nowMs: 0 };
  }
}

async function PublishedCategories() {
  await connection();

  const { data, error, nowMs } = await fetchPublishedCategories();

  if (error || !data) {
    return (
      <p className="text-sm text-secondary-foreground">
        Data cabang lomba belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.
      </p>
    );
  }

  if (data.length === 0) {
    return (
      <p className="text-sm text-secondary-foreground">
        Panitia belum memublikasikan cabang lomba untuk edisi aktif.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
      {data.map((category) => (
        <CategoryCard key={category.id} category={category} nowMs={nowMs} />
      ))}
    </div>
  );
}

export function CategoriesSection() {
  return (
    <section id="kategori" className="border-b border-border bg-background py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl sm:mb-12">
          <p className="mb-3 inline-flex items-center gap-2 rounded-md bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary">
            <Cpu aria-hidden="true" className="size-4" />
            Cabang lomba
          </p>
          <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-[28px]">
            Cabang lomba resmi
          </h2>
          <p className="mt-3 max-w-prose text-base leading-relaxed text-secondary-foreground">
            Kuota, rentang usia, batas anggota tim, dan biaya pendaftaran per batch mengikuti data edisi aktif.
          </p>
        </div>

        <Link
          href="/keranjang"
          className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
        >
          Daftar sekarang
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>

        <Suspense fallback={<p role="status" className="text-sm text-secondary-foreground">Memuat cabang lomba…</p>}>
          <PublishedCategories />
        </Suspense>
      </div>
    </section>
  );
}
