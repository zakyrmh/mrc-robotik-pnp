'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { splitBatchQuota } from '@/lib/batch-quota';
import { checkEditionAdmin, legacyLocalEditionCookie, legacyLocalEditionCookiePath, localEditionCookie, localEditionCookiePath, localEditionLoginEnabled } from '@/lib/supabase/edition-admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

type Result = { ok: boolean; message: string } | null;

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function jakartaDate(form: FormData, key: string) {
  const value = field(form, key);
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00+07:00` : null;
}

function numberField(form: FormData, key: string) {
  const value = field(form, key);
  return /^(?:\d+)(?:\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
}

export async function signInLocalEdition(_previous: Result, form: FormData): Promise<Result> {
  if (!localEditionLoginEnabled()) return { ok: false, message: 'Login lokal tidak tersedia.' };

  const password = form.get('password');
  if (typeof password !== 'string' || !password) return { ok: false, message: 'Isi kata sandi akun uji.' };

  try {
    const { data, error } = await createSupabaseServerClient().auth.signInWithPassword({
      email: field(form, 'email'),
      password,
    });
    if (error || !data.session) return { ok: false, message: 'Login akun uji tidak berhasil.' };

    const cookieStore = await cookies();
    cookieStore.set(legacyLocalEditionCookie, '', { path: legacyLocalEditionCookiePath, maxAge: 0 });
    cookieStore.set(localEditionCookie, data.session.access_token, {
      httpOnly: true, sameSite: 'lax', path: localEditionCookiePath, maxAge: data.session.expires_in,
    });
    revalidatePath('/admin/pengaturan');
    return { ok: true, message: 'Login berhasil.' };
  } catch {
    return { ok: false, message: 'Supabase lokal belum dapat dihubungi.' };
  }
}

export async function signOutLocalEdition(): Promise<Result> {
  if (!localEditionLoginEnabled()) return { ok: false, message: 'Sesi lokal tidak tersedia.' };
  const cookieStore = await cookies();
  cookieStore.set(legacyLocalEditionCookie, '', { path: legacyLocalEditionCookiePath, maxAge: 0 });
  cookieStore.set(localEditionCookie, '', {
    httpOnly: true, sameSite: 'lax', path: localEditionCookiePath, maxAge: 0,
  });
  revalidatePath('/admin/pengaturan');
  return { ok: true, message: 'Kamu sudah keluar dari sesi lokal.' };
}

export async function saveEdition(_previous: Result, form: FormData): Promise<Result> {
  const admin = await checkEditionAdmin();
  if (admin.status !== 'authorized') return { ok: false, message: 'Sesi Super Admin diperlukan.' };

  const { supabase } = admin;
  const intent = field(form, 'intent');
  try {
    if (intent === 'draft') {
      const { error } = await supabase.rpc('create_edition_draft', {
        p_code: field(form, 'code').toUpperCase(),
        p_name: field(form, 'name'),
        p_freeze_at: jakartaDate(form, 'freeze'),
      });
      if (error) return {
        ok: false,
        message: error.code === '23505' ? 'Kode edisi sudah digunakan.' : 'Draf gagal disimpan. Periksa kode, nama, dan batas pembekuan data.',
      };
    } else if (intent === 'edit-edition') {
      const freeze = jakartaDate(form, 'freeze');
      if (field(form, 'freeze') && !freeze) return { ok: false, message: 'Periksa tanggal pembekuan data.' };
      const { error } = await supabase.rpc('update_edition_details', {
        p_edition: field(form, 'edition'),
        p_code: field(form, 'code').toUpperCase(),
        p_name: field(form, 'name'),
        p_freeze_at: freeze,
      });
      if (error) return {
        ok: false,
        message: error.code === '23505' ? 'Kode edisi sudah digunakan.' : 'Edisi gagal diubah. Periksa kode, nama, dan batas pembekuan.',
      };
    } else if (intent === 'delete-edition' || intent === 'delete-category') {
      const category = field(form, 'category');
      if (field(form, 'confirm') !== 'on' || (intent === 'delete-category' && !category)) {
        return { ok: false, message: 'Konfirmasi penghapusan sebelum melanjutkan.' };
      }
      const { error } = await supabase.rpc('soft_delete_edition_data', {
        p_edition: field(form, 'edition'),
        p_category: intent === 'delete-category' ? category : null,
      });
      if (error) return { ok: false, message: 'Penghapusan gagal. Muat ulang halaman dan coba lagi.' };
    } else if (intent === 'category' || intent === 'edit-category') {
      const maxAge = field(form, 'maxAge');
      const minAge = numberField(form, 'minAge');
      const maxMembers = numberField(form, 'members');
      if (!Number.isInteger(minAge) || !Number.isInteger(maxMembers)
        || (maxAge && !Number.isInteger(numberField(form, 'maxAge')))) {
        return { ok: false, message: 'Usia dan ukuran tim harus berupa bilangan bulat.' };
      }

      const details = {
        p_edition: field(form, 'edition'),
        p_category: field(form, 'category') || null,
        p_name: field(form, 'name'),
        p_min_age: minAge,
        p_max_age: maxAge ? numberField(form, 'maxAge') : null,
        p_max_members: maxMembers,
      };
      if (intent === 'edit-category') {
        if (!details.p_category) return { ok: false, message: 'Pilih kategori yang akan diubah.' };
        const { error } = await supabase.rpc('update_category_details', details);
        if (error) return { ok: false, message: 'Kategori gagal diubah. Periksa nama, usia, dan ukuran tim.' };
      } else {
        const quotas = splitBatchQuota(field(form, 'totalQuota'), field(form, 'batch1Quota'));
        if (!quotas) return { ok: false, message: 'Total kuota minimal 1 tim. Kuota Batch 1 harus di antara 0 dan total kuota.' };

        const batches = quotas.map((quota, index) => {
          const batch = index + 1;
          return {
            batch_number: batch,
            price: numberField(form, `price${batch}`),
            quota_allocated: quota,
            start_date: jakartaDate(form, `start${batch}`),
            end_date: jakartaDate(form, `end${batch}`),
          };
        });
        const { error } = await supabase.rpc('save_edition_category', { ...details, p_batches: batches });
        if (error) return { ok: false, message: 'Kategori gagal disimpan. Periksa data dan pastikan kedua jadwal batch berurutan serta berakhir sebelum batas pembekuan.' };
      }
    } else if (intent === 'activate' && field(form, 'confirm') === 'on') {
      const { error } = await supabase.rpc('activate_edition', { p_edition: field(form, 'edition') });
      if (error) return { ok: false, message: 'Edisi belum dapat diaktifkan. Pastikan batch lengkap, periode belum berakhir, dan tidak ada edisi lain yang aktif.' };
    } else {
      return { ok: false, message: 'Konfirmasi aktivasi sebelum melanjutkan.' };
    }

    revalidatePath('/admin/pengaturan');
    revalidatePath('/admin/timeline');
    if (intent === 'activate' || intent === 'delete-edition') revalidatePath('/');
    const messages: Record<string, string> = {
      draft: 'Draf edisi tersimpan.',
      'edit-edition': 'Data edisi berhasil diubah.',
      'delete-edition': 'Edisi beserta kategori, batch, dan tim terkait sudah diarsipkan.',
      category: field(form, 'category') ? 'Kategori dan batch berhasil diubah.' : 'Kategori dan batch berhasil ditambahkan.',
      'edit-category': 'Data kategori berhasil diubah.',
      'delete-category': 'Kategori beserta batch dan tim terkait sudah diarsipkan.',
      activate: 'Edisi sudah aktif.',
    };
    return { ok: true, message: messages[intent] };
  } catch {
    return { ok: false, message: 'Gagal menghubungi Supabase. Coba lagi.' };
  }
}
