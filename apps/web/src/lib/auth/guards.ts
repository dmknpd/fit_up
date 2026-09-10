import { cache } from 'react';
import type { User } from '@supabase/supabase-js';
import { query } from '@/lib/apollo/server';
import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { graphql } from '../graphql/__generated__';

const GetMeQuery = graphql(`
  query GetMe {
    me {
      id
      username
    }
  }
`);

export const getMe = cache(async () => {
  const { data } = await query({ query: GetMeQuery });

  return data?.me ?? null;
});

export const getCurrentUser = async () => {
  const me = await getMe();

  if (!me) return null;

  return { ...me, isAdmin: await isAdmin() };
};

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

export async function requireNoProfile() {
  const me = await getMe();

  if (me) redirect(ROUTES.HOME);
}

export async function requireProfile() {
  const user = await getCurrentUser();

  if (!user) redirect(ROUTES.ONBOARDING);

  return user;
}
