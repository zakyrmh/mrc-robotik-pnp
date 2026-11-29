import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createSupabaseServerClient(accessToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL wajib diisi.");
  }

  if (!publishableKey?.startsWith("sb_publishable_")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY wajib diisi dengan publishable key Supabase.",
    );
  }

  return createClient(url, publishableKey, {
    db: { schema: "mrc" },
    ...(accessToken ? { accessToken: async () => accessToken } : {}),
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
