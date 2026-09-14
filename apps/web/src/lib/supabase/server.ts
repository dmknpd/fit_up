import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getEnvOrThrow } from '../env';

export function createSupabaseServerClientWithCookies(
  cookieMethods: CookieMethodsServer,
) {
  const url = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

  return createServerClient(url, key, {
    cookies: cookieMethods,
  });
}

/** RSC / Server Actions — cookies from next/headers */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createSupabaseServerClientWithCookies({
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet) {
      cookiesToSet.forEach(({ name, value, options }) => {
        cookieStore.set(name, value, options);
      });
    },
  });
}
