import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import { getEnvOrThrow } from '@/lib/env';

export function createSupabaseClient(cookieMethods: CookieMethodsServer) {
  const url = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

  return createServerClient(url, key, { cookies: cookieMethods });
}
