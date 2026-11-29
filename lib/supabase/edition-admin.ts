import 'server-only';

import { cookies } from 'next/headers';
import { createSupabaseServerClient } from './server';

export const localEditionCookie = 'mrc-local-admin-session';
export const legacyLocalEditionCookie = 'mrc-local-admin-access';
export const localEditionCookiePath = '/admin';
export const legacyLocalEditionCookiePath = '/admin/pengaturan';

export function localEditionLoginEnabled() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return process.env.NODE_ENV === 'development'
    && /^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/.test(url ?? '');
}

export async function checkEditionAdmin() {
  const cookieStore = await cookies();
  const token = localEditionLoginEnabled()
    ? cookieStore.get(localEditionCookie)?.value || cookieStore.get(legacyLocalEditionCookie)?.value
    : cookieStore.get('sb-access-token')?.value;
  if (!token) return { status: 'signed-out' } as const;

  try {
    const { data: { user }, error } = await createSupabaseServerClient().auth.getUser(token);
    if (error?.status && error.status >= 500) return { status: 'unavailable' } as const;
    if (!user) return { status: 'signed-out' } as const;

    const supabase = createSupabaseServerClient(token);
    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('user_id')
      .eq('user_id', user.id)
      .eq('role', 'SUPER_ADMIN')
      .eq('is_active', true)
      .maybeSingle();

    if (profileError) return { status: 'unavailable' } as const;
    if (!profile) return { status: 'forbidden' } as const;
    return { status: 'authorized', supabase } as const;
  } catch {
    return { status: 'unavailable' } as const;
  }
}
