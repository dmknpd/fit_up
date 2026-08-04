import {
  createBrowserClient,
  createServerClient,
  type CookieMethodsServer,
} from '@supabase/ssr';
import { getEnvOrThrow } from '../env';

const url = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_URL');
const key = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

export function createSupabaseServerClient(cookieMethods: CookieMethodsServer) {
  return createServerClient(url, key, {
    cookies: cookieMethods,
  });
}

export function createSupabaseBrowserClient() {
  return createBrowserClient(url, key);
}
