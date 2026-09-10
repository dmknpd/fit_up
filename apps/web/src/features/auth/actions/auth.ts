'use server';

import { getEnvOrThrow } from '@/lib/env';
import { ROUTES } from '@/lib/routes';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

interface AuthResult {
  error?: string;
}

export async function login(data: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.signInWithPassword(data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect(ROUTES.HOME);
}

export async function register(data: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();

  const origin = getEnvOrThrow('NEXT_PUBLIC_APP_URL');

  const { data: signUpData, error } = await supabase.auth.signUp({
    ...data,
    options: {
      emailRedirectTo: `${origin}${ROUTES.AUTH_CALLBACK}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // When email confirmation is enabled, Supabase doesn't error on duplicate emails.
  // Instead, the returned user has an empty identities array.
  if (signUpData.user?.identities?.length === 0) {
    await supabase.auth.signOut();
    return { error: 'A user with this email already exists' };
  }

  revalidatePath('/', 'layout');
  redirect(ROUTES.CHECK_EMAIL);
}

export async function forgotPassword(data: {
  email: string;
}): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();

  const origin = getEnvOrThrow('NEXT_PUBLIC_APP_URL');

  const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
    redirectTo: `${origin}${ROUTES.AUTH_CALLBACK}?next=${ROUTES.RESET_PASSWORD}`,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect(ROUTES.CHECK_EMAIL);
}

export async function resetPassword(data: {
  password: string;
}): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.auth.updateUser({ password: data.password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect(ROUTES.HOME);
}

export async function signInWithGoogle(): Promise<AuthResult> {
  const supabase = await createSupabaseServerClient();
  const origin = getEnvOrThrow('NEXT_PUBLIC_APP_URL');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}${ROUTES.AUTH_CALLBACK}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }

  return { error: 'Failed to get authorization URL' };
}

export async function logout() {
  const supabase = await createSupabaseServerClient();

  await supabase.auth.signOut();

  revalidatePath('/', 'layout');
  redirect(ROUTES.LANDING);
}
