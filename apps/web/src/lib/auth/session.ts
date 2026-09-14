import { cache } from 'react';
import type { User } from '@supabase/supabase-js';

import { createSupabaseServerClient } from '@/lib/supabase/server';

export const getAuthUser = cache(async (): Promise<User | null> => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
});

export async function getUserRole(): Promise<string | null> {
  const user = await getAuthUser();
  const role = user?.app_metadata?.role;

  return typeof role === 'string' ? role : null;
}

export async function isAdmin(): Promise<boolean> {
  const role = await getUserRole();

  return role === 'admin';
}
