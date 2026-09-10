import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClientWithCookies } from '@/lib/supabase/server';
import { ROUTES } from '@/lib/routes';

export async function handleAuthCallback(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  // Build redirect URL without the secret code
  const redirectTo = request.nextUrl.clone();
  redirectTo.searchParams.delete('code');

  if (!code) {
    redirectTo.pathname = ROUTES.AUTH_ERROR;
    return NextResponse.redirect(redirectTo);
  }

  // Where to redirect after code exchange (default: home)
  const next = searchParams.get('next') ?? ROUTES.HOME;

  // Create the redirect response first, then let Supabase write cookies into it
  const response = NextResponse.redirect(new URL(next, request.url));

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
    redirectTo.pathname = ROUTES.AUTH_ERROR;
    return NextResponse.redirect(redirectTo);
  }

  return response;
}
