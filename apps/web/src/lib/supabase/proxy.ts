import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClientWithCookies } from './server';
import { hasRecoveryMethod } from '@/lib/auth/amr';

export type SessionState = 'guest' | 'authenticated' | 'recovery';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createSupabaseServerClientWithCookies({
    getAll() {
      return request.cookies.getAll();
    },
    setAll(cookiesToSet, headers) {
      cookiesToSet.forEach(({ name, value }) =>
        request.cookies.set(name, value),
      );

      supabaseResponse = NextResponse.next({ request });

      cookiesToSet.forEach(({ name, value, options }) =>
        supabaseResponse.cookies.set(name, value, options),
      );

      Object.entries(headers).forEach(([key, value]) =>
        supabaseResponse.headers.set(key, value),
      );
    },
  });

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims();

  const claims = data?.claims;
  const role = claims?.app_metadata?.role;

  // A recovery session is fully authenticated, but it is intentionally
  // quarantined: it may use the reset form and roam GUEST_ONLY routes like a
  // guest, but nothing beyond that (see RECOVERY_ACCESSIBLE in lib/routes.ts).
  const sessionState: SessionState = !data
    ? 'guest'
    : hasRecoveryMethod(claims?.amr)
      ? 'recovery'
      : 'authenticated';

  return {
    response: supabaseResponse,
    sessionState,
    isAdmin: role === 'admin',
  };
}
