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
        p_batch1_start: jakartaDate(form, 'batch1Start'),
        p_batch1_end: jakartaDate(form, 'batch1End'),
        p_batch2_start: jakartaDate(form, 'batch2Start'),
        p_batch2_end: jakartaDate(form, 'batch2End'),
      });
      if (error) return {
        ok: false,
        message: error.code === '23505' ? 'Kode edisi sudah digunakan.' : 'Draf gagal disimpan. Periksa kode, nama, jadwal batch berurutan, dan batas pembekuan data.',
      };
    } else if (intent === 'edit-edition') {
      const freeze = jakartaDate(form, 'freeze');
      const batch1Start = jakartaDate(form, 'batch1Start');
      const batch1End = jakartaDate(form, 'batch1End');
      const batch2Start = jakartaDate(form, 'batch2Start');
      const batch2End = jakartaDate(form, 'batch2End');
      if (field(form, 'freeze') && !freeze) return { ok: false, message: 'Periksa tanggal pembekuan data.' };
      if ((field(form, 'batch1Start') && !batch1Start) || (field(form, 'batch1End') && !batch1End)
        || (field(form, 'batch2Start') && !batch2Start) || (field(form, 'batch2End') && !batch2End)) {
        return { ok: false, message: 'Periksa format jadwal pendaftaran.' };
      }
      const { error } = await supabase.rpc('update_edition_details', {
        p_edition: field(form, 'edition'),
        p_code: field(form, 'code').toUpperCase(),
        p_name: field(form, 'name'),
        p_freeze_at: freeze,
        p_batch1_start: batch1Start,
        p_batch1_end: batch1End,
        p_batch2_start: batch2Start,
        p_batch2_end: batch2End,
      });
      if (error) return {
        ok: false,
        message: error.code === '23505' ? 'Kode edisi sudah digunakan.' : 'Edisi gagal diubah. Periksa kode, nama, jadwal batch berurutan, dan batas pembekuan.',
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
      const parsedMaxAge = maxAge ? numberField(form, 'maxAge') : null;
      const minAge = numberField(form, 'minAge');
      const maxMembers = numberField(form, 'members');
      if (!Number.isInteger(minAge) || !Number.isInteger(maxMembers)
        || (maxAge && !Number.isInteger(parsedMaxAge))) {
        return { ok: false, message: 'Usia dan ukuran tim harus berupa bilangan bulat.' };
      }

      const details = {
        p_edition: field(form, 'edition'),
        p_category: field(form, 'category') || null,
        p_name: field(form, 'name'),
        p_min_age: minAge,
        p_max_age: parsedMaxAge,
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
          };
        });
        if (batches.some((batch) => batch.price === null)) {
          return { ok: false, message: 'Harga batch harus berupa angka valid (maksimal 2 desimal).' };
        }
        const { error } = await supabase.rpc('save_edition_category', { ...details, p_batches: batches });
        if (error) return { ok: false, message: 'Kategori gagal disimpan. Pastikan jadwal pendaftaran edisi sudah diatur serta harga dan kuota valid.' };
      }
    } else if (intent === 'activate') {
      if (field(form, 'confirm') !== 'on') return { ok: false, message: 'Konfirmasi aktivasi sebelum melanjutkan.' };
      const { error } = await supabase.rpc('activate_edition', { p_edition: field(form, 'edition') });
      if (error) return { ok: false, message: 'Edisi belum dapat diaktifkan. Pastikan batch lengkap, periode belum berakhir, dan tidak ada edisi lain yang aktif.' };
    } else {
      return { ok: false, message: 'Aksi tidak dikenali.' };
    }

    revalidatePath('/admin/pengaturan');
    revalidatePath('/admin/timeline');
    if (intent === 'activate' || intent === 'edit-edition' || intent === 'delete-edition') revalidatePath('/');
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
