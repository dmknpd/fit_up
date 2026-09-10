import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseServerClientWithCookies } from './server';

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

  const role = data?.claims?.app_metadata?.role;

  return {
    response: supabaseResponse,
    isAuthenticated: !!data,
    isAdmin: role === 'admin',
  };
}
