import { notFound, redirect } from 'next/navigation';

import { ROUTES } from '@/lib/routes';

import { getCurrentUser, getMe } from './me';
import { isAdmin } from './session';

export async function requireNoProfile() {
  const me = await getMe();

  if (me) redirect(ROUTES.HOME);
}

export async function requireProfile() {
  const user = await getCurrentUser();

  if (!user) redirect(ROUTES.ONBOARDING);

  return user;
}

export async function requireAdmin() {
  const isAdminUser = await isAdmin();

  if (!isAdminUser) notFound();
}
