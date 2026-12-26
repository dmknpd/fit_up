import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClientWithCookies } from '@/lib/supabase/server';
import { getEnvOrThrow } from '@/lib/env';
import { ROUTES } from '@/lib/routes';

export async function handleAuthCallback(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  // request.url is the container bind address (0.0.0.0:3000) behind a proxy
  const appUrl = getEnvOrThrow('NEXT_PUBLIC_APP_URL');

  if (!code) {
    return NextResponse.redirect(new URL(ROUTES.AUTH_ERROR, appUrl));
  }

  // Where to redirect after code exchange (default: home)
  const next = searchParams.get('next') ?? ROUTES.HOME;

  // Create the redirect response first, then let Supabase write cookies into it
  const response = NextResponse.redirect(new URL(next, appUrl));

  const supabase = createSupabaseServerClientWithCookies({
    getAll() {
      return request.cookies.getAll();
    },
    setAll(cookiesToSet) {
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error('[auth-callback] exchangeCodeForSession error:', error);
    return NextResponse.redirect(new URL(ROUTES.AUTH_ERROR, appUrl));
  }

  return response;
}
