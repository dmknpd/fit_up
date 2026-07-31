import { cookies } from 'next/headers';
import { createSupabaseClient } from './create-client';

export async function createClient() {
  const cookieStore = await cookies();

  return createSupabaseClient({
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
