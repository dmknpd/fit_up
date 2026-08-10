import { query } from '@/lib/apollo/server';
import { MeDocument } from '@/lib/graphql/__generated__/graphql';
import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';

export async function requireNoProfile() {
  const { data } = await query({ query: MeDocument });

  if (data?.me) redirect(ROUTES.HOME);
}

export async function requireProfile() {
  const { data } = await query({ query: MeDocument });

  if (!data?.me) redirect(ROUTES.ONBOARDING);

  return data.me;
}
