import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseClient } from '@/lib/supabase/create-client';

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createSupabaseClient({
    getAll() {
      return request.cookies.getAll();
    },
    setAll(cookiesToSet) {
      cookiesToSet.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
    },
  });

  // Refresh session — keeps cookies fresh
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Protected routes: redirect to /login if not authenticated
  if (pathname.startsWith('/train') && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Guest-only pages: redirect to /train if already authenticated
  if (
    (pathname === '/' || pathname === '/login' || pathname === '/register') &&
    user
  ) {
    return NextResponse.redirect(new URL('/train', request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
