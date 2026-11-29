import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Cpu, FileText } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  audience: string;
  quota: number;
  description: string;
  specs: Array<{ label: string; value: string }>;
  rulebook: string;
}

interface CompetitionDay {
  id: string;
  label: string;
  summary: string;
  categories: Category[];
}

const competitionDays: CompetitionDay[] = [
  {
    id: 'hari-1',
    label: 'Hari pertama',
    summary: 'Line Follower Junior dan Robot Sumo',
    categories: [
      {
        id: 'line-follower-junior',
        name: 'Line Follower Digital Junior',
        audience: 'Peserta berusia di bawah 19 tahun',
        quota: 24,
        description: 'Robot otonom mengikuti garis dan menyelesaikan rintangan lintasan. Peserta Junior wajib menggunakan robot buatan sendiri.',
        specs: [
          { label: 'Dimensi maksimal', value: '25 × 25 cm' },
          { label: 'Kendali', value: 'Otonom, mikrokontroler bebas' },
          { label: 'Tegangan baterai', value: '12 V (±6%)' },
        ],
        rulebook: 'Rule Line Follower Digital JUNIOR MRC X 2026v1.1.pdf',
      },
      {
        id: 'robot-sumo',
        name: 'Robot Sumo Battle 3 kg',
        audience: 'Pelajar, mahasiswa, dan umum',
        quota: 30,
        description: 'Robot kendali nirkabel beradu strategi untuk mendorong lawan keluar dari arena dohyo.',
        specs: [
          { label: 'Dimensi maksimal', value: '20 × 20 cm; tinggi bebas' },
          { label: 'Berat maksimal', value: '3 kg' },
          { label: 'Tegangan baterai', value: '12 V (±6%)' },
        ],
        rulebook: 'Rule Robot Sumo MRC X 2026.pdf',
      },
    ],
  },
  {
    id: 'hari-2',
    label: 'Hari kedua',
    summary: 'Line Follower Umum dan Robot Soccer',
    categories: [
      {
        id: 'line-follower-umum',
        name: 'Line Follower Digital Umum',
        audience: 'Pelajar, mahasiswa, dan umum',
        quota: 36,
        description: 'Robot otonom mengikuti garis dan menggeser rintangan box hingga mencapai garis akhir.',
        specs: [
          { label: 'Dimensi maksimal', value: '25 × 25 cm' },
          { label: 'Kendali', value: 'Otonom, mikrokontroler bebas' },
          { label: 'Tegangan baterai', value: '12 V (±6%)' },
        ],
        rulebook: 'Rule Line Follower Digital UMUM MRC X 2026v1.1.pdf',
      },
      {
        id: 'robot-soccer',
        name: 'Robot Soccer',
        audience: 'Pelajar, mahasiswa, dan umum',
        quota: 30,
        description: 'Dua robot per tim bertanding dengan kendali nirkabel untuk mencetak gol ke gawang lawan.',
        specs: [
          { label: 'Dimensi maksimal', value: '20 × 20 cm per robot' },
          { label: 'Berat maksimal', value: '1 kg per robot' },
          { label: 'Tegangan baterai', value: '12 V (±6%)' },
        ],
        rulebook: 'Rule Robot Soccer MRC X 2026.pdf',
      },
    ],
  },
];

function CategoryCard({ category }: { category: Category }) {
  const rulebookUrl = `/documents/mrc_x/rules/${encodeURIComponent(category.rulebook)}`;

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-secondary-foreground">{category.audience}</p>
          <h4 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {category.name}
          </h4>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
          Target {category.quota} tim
        </span>
      </div>

      <p className="mt-3 max-w-prose text-sm leading-relaxed text-secondary-foreground">
        {category.description}
      </p>

      <dl className="mt-5 grid gap-2 rounded-lg bg-secondary p-4 text-sm sm:grid-cols-1">
        {category.specs.map((spec) => (
          <div key={spec.label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-border/70 pb-2 last:border-0 last:pb-0">
            <dt className="text-muted-foreground">{spec.label}</dt>
            <dd className="font-medium text-foreground">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto pt-5">
        <a
          href={rulebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
        >
          <FileText aria-hidden="true" className="size-4" />
          Buka rulebook MRC X
          <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only"> (membuka tab baru)</span>
        </a>
      </div>
    </article>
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
            Empat cabang, dua hari kompetisi
          </h2>
          <p className="mt-3 max-w-prose text-base leading-relaxed text-secondary-foreground">
            Kuota di bawah ini adalah target pendaftaran MRC XI. Spesifikasi berdasarkan rulebook MRC X. Jadwal dan sisa kuota akan diumumkan panitia.
          </p>
        </div>

        <Link href="/keranjang" className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-soft">
          Coba keranjang pendaftaran
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>

        <div className="space-y-10">
          {competitionDays.map((day) => (
            <div key={day.id}>
              <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-3">
                <h3 className="font-display text-lg font-bold text-foreground sm:text-xl">{day.label}</h3>
                <p className="text-sm text-secondary-foreground">{day.summary}</p>
              </div>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                {day.categories.map((category) => <CategoryCard key={category.id} category={category} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
