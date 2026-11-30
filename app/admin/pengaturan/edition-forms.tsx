'use client';

import { useActionState, useState, type ComponentProps, type ReactNode } from 'react';
import { splitBatchQuota } from '@/lib/batch-quota';
import { toast } from 'sonner';
import { saveEdition, signInLocalEdition, signOutLocalEdition } from './actions';

export type EditionBatch = {
  batch_number: number;
  price: number;
  quota_allocated: number;
  start_date: string;
  end_date: string;
};

export type EditionCategory = {
  id: string;
  name: string;
  min_age_years: number;
  max_age_years: number | null;
  max_members_per_team: number;
  is_active: boolean;
  batch_configs: EditionBatch[];
};

const input = 'min-h-10 w-full rounded-md border border-border-strong bg-background px-3 text-sm text-foreground';
const submit = 'min-h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60';

function Field({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <input {...props} className={input} />
    </label>
  );
}

function Form({ action = saveEdition, label, buttonClassName = submit, onSuccess, children }: {
  action?: typeof saveEdition;
  label: string;
  buttonClassName?: string;
  onSuccess?: () => void;
  children?: ReactNode;
}) {
  const [, formAction, pending] = useActionState<null, FormData>(async (_, form) => {
    try {
      const result = await action(null, form);
      if (result?.ok) {
        toast.success(result.message);
        onSuccess?.();
      } else if (result) {
        toast.error(result.message, { duration: 8000 });
      }
    } catch {
      const message = 'Hasil aksi belum dapat dikonfirmasi. Muat ulang halaman sebelum mencoba lagi.';
      toast.error(message, { duration: 8000 });
    }
    return null;
  }, null);

  return (
    <form action={formAction} className="grid gap-4">
      {children}
      <button type="submit" className={`${buttonClassName} justify-self-start`} disabled={pending}>
        {pending ? 'Memproses…' : label}
      </button>
    </form>
  );
}

export function LocalEditionLogin() {
  return (
    <Form action={signInLocalEdition} label="Masuk">
      <Field label="Email akun uji lokal" type="email" name="email" autoComplete="username" required />
      <Field label="Kata sandi" type="password" name="password" autoComplete="current-password" required />
    </Form>
  );
}

export function DraftEditionForm({ edition }: {
  edition?: {
    id: string;
    edition_code: string;
    name: string;
    data_freeze_at?: string;
    batch1_start_at?: string | null;
    batch1_end_at?: string | null;
    batch2_start_at?: string | null;
    batch2_end_at?: string | null;
  };
}) {
  return (
    <Form label={edition ? 'Simpan data edisi' : 'Simpan draf'}>
      <input type="hidden" name="intent" value={edition ? 'edit-edition' : 'draft'} />
      {edition && <input type="hidden" name="edition" value={edition.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Kode edisi" name="code" maxLength={20} placeholder="MRC-2027" defaultValue={edition?.edition_code} required />
        <Field label="Nama edisi" name="name" maxLength={100} defaultValue={edition?.name} required />
        <Field
          label={edition ? 'Batas pembekuan baru (WIB, opsional)' : 'Batas pembekuan data (WIB)'}
          type="datetime-local"
          name="freeze"
          required={!edition}
        />
      </div>
      <fieldset className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">Jadwal pendaftaran (berlaku untuk semua kategori)</legend>
        <Field label="Batch 1 Buka (WIB)" type="datetime-local" name="batch1Start" defaultValue={dateInput(edition?.batch1_start_at ?? undefined)} required />
        <Field label="Batch 1 Tutup (WIB)" type="datetime-local" name="batch1End" defaultValue={dateInput(edition?.batch1_end_at ?? undefined)} required />
        <Field label="Batch 2 Buka (WIB)" type="datetime-local" name="batch2Start" defaultValue={dateInput(edition?.batch2_start_at ?? undefined)} required />
        <Field label="Batch 2 Tutup (WIB)" type="datetime-local" name="batch2End" defaultValue={dateInput(edition?.batch2_end_at ?? undefined)} required />
      </fieldset>
    </Form>
  );
}

function dateInput(value?: string) {
  return value ? new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 16) : undefined;
}

export function CategorySetupForm({ edition, category }: { edition: string; category?: EditionCategory }) {
  const initialBatch1 = category?.batch_configs.find((batch) => batch.batch_number === 1)?.quota_allocated ?? 0;
  const initialBatch2 = category?.batch_configs.find((batch) => batch.batch_number === 2)?.quota_allocated ?? 0;
  const [totalQuota, setTotalQuota] = useState(category ? String(initialBatch1 + initialBatch2) : '');
  const [batch1Quota, setBatch1Quota] = useState(category ? String(initialBatch1) : '');
  const split = splitBatchQuota(totalQuota, batch1Quota);

  return (
    <Form
      label={category ? 'Simpan perubahan' : 'Tambah kategori'}
      onSuccess={category ? undefined : () => {
        setTotalQuota('');
        setBatch1Quota('');
      }}
    >
      <input type="hidden" name="intent" value="category" />
      <input type="hidden" name="edition" value={edition} />
      {category && <input type="hidden" name="category" value={category.id} />}
      <CategoryFields category={category} />
      <Field
        label="Total kuota kategori (tim)"
        name="totalQuota"
        type="number"
        min={1}
        max={2_147_483_647}
        step={1}
        value={totalQuota}
        onChange={(event) => setTotalQuota(event.target.value)}
        required
      />
      {[1, 2].map((number) => {
        const batch = category?.batch_configs.find((entry) => entry.batch_number === number);
        return (
          <fieldset key={number} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-2">
            <legend className="px-1 text-sm font-semibold">Batch {number}</legend>
            <Field label="Harga (Rp)" name={`price${number}`} type="number" min={0} step="0.01" defaultValue={batch?.price} required />
            {number === 1 ? (
              <Field
                label="Alokasi awal Batch 1 (tim)"
                name="batch1Quota"
                type="number"
                min={0}
                max={totalQuota || undefined}
                step={1}
                value={batch1Quota}
                onChange={(event) => setBatch1Quota(event.target.value)}
                required
              />
            ) : (
              <div className="space-y-1.5 text-sm">
                <p className="font-medium">Alokasi awal Batch 2</p>
                <output className="block tabular-nums" aria-label="Alokasi awal Batch 2">
                  {split ? `${split[1]} tim` : 'Isi total kuota dan alokasi Batch 1.'}
                </output>
              </div>
            )}
          </fieldset>
        );
      })}
      <p className="text-sm text-secondary-foreground">
        Sisa slot Batch 1 yang bebas dipindahkan otomatis ke Batch 2 setelah Batch 1 tutup.
      </p>
    </Form>
  );
}

export function ActivateEditionForm({ edition }: { edition: string }) {
  return (
    <Form label="Aktifkan edisi">
      <input type="hidden" name="intent" value="activate" />
      <input type="hidden" name="edition" value={edition} />
      <label className="flex items-start gap-2 text-sm">
        <input className="mt-0.5 size-4" name="confirm" type="checkbox" required />
        Saya telah memeriksa kategori, harga, kuota, dan jadwal kedua batch.
      </label>
    </Form>
  );
}

function CategoryFields({ category }: { category?: EditionCategory }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Nama kategori" name="name" maxLength={100} defaultValue={category?.name} required />
      <Field label="Maks. anggota per tim" name="members" type="number" min={1} step={1} defaultValue={category?.max_members_per_team ?? 3} required />
      <Field label="Usia minimum" name="minAge" type="number" min={0} step={1} defaultValue={category?.min_age_years ?? 0} required />
      <Field label="Usia maksimum (opsional)" name="maxAge" type="number" min={0} step={1} defaultValue={category?.max_age_years ?? undefined} />
    </div>
  );
}

export function EditCategoryForm({ edition, category }: { edition: string; category: EditionCategory }) {
  return (
    <Form label="Simpan data kategori">
      <input type="hidden" name="intent" value="edit-category" />
      <input type="hidden" name="edition" value={edition} />
      <input type="hidden" name="category" value={category.id} />
      <CategoryFields category={category} />
      <p className="text-sm text-secondary-foreground">Harga, kuota, dan jadwal batch edisi aktif tetap mengikuti konfigurasi yang sudah dipublikasikan.</p>
    </Form>
  );
}

export function DeleteCompetitionForm({ edition, category }: { edition: string; category?: string }) {
  return (
    <Form label={category ? 'Konfirmasi hapus kategori' : 'Konfirmasi hapus edisi'}>
      <input type="hidden" name="intent" value={category ? 'delete-category' : 'delete-edition'} />
      <input type="hidden" name="edition" value={edition} />
      {category && <input type="hidden" name="category" value={category} />}
      <label className="flex items-start gap-2 text-sm">
        <input className="mt-0.5 size-4" name="confirm" type="checkbox" required />
        {category ? 'Arsipkan kategori, batch, dan data timnya.' : 'Arsipkan edisi serta seluruh kategori, batch, dan data timnya.'}
        {' '}Riwayat pembayaran tetap tersimpan.
      </label>
    </Form>
  );
}

export function LocalSignOut() {
  return (
    <Form
      action={signOutLocalEdition}
      label="Keluar dari sesi lokal"
      buttonClassName="min-h-10 rounded-md border border-border px-4 text-sm font-semibold hover:bg-muted disabled:opacity-60"
    />
  );
}
