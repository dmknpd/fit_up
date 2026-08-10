import { createBrowserClient } from '@supabase/ssr';
import { getEnvOrThrow } from '../env';

export function createSupabaseBrowserClient() {
  const url = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_URL');
  const key = getEnvOrThrow('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

  return createBrowserClient(url, key);
}
