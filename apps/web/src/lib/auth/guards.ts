import { cache } from 'react';
import type { User } from '@supabase/supabase-js';
import { query } from '@/lib/apollo/server';
import { MeDocument } from '@/lib/graphql/__generated__/graphql';
import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';
import { createSupabaseClient } from '@/lib/supabase/server';

export async function requireNoProfile() {
  const { data } = await query({ query: MeDocument });

  if (data?.me) redirect(ROUTES.HOME);
}

export async function requireProfile() {
  const { data } = await query({ query: MeDocument });

  if (!data?.me) redirect(ROUTES.ONBOARDING);

  return data.me;
}

export const getAuthUser = cache(async (): Promise<User | null> => {
  const supabase = await createSupabaseClient();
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
