import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';
import { ROUTES, GUEST_ONLY, PUBLIC, isAdminOnlyRoute } from './lib/routes';

export async function proxy(request: NextRequest) {
  const { response, isAuthenticated, isAdmin } = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // Public routes (callback, etc.) bypass auth checks entirely
  if (PUBLIC.includes(pathname)) {
    return response;
  }

  // Everything not in guest list is protected
  if (!GUEST_ONLY.includes(pathname) && !isAuthenticated) {
    return NextResponse.redirect(new URL(ROUTES.LANDING, request.url));
  }

  // Admin-only routes
  if (isAdminOnlyRoute(pathname) && !isAdmin) {
    return NextResponse.rewrite(new URL(ROUTES.NOT_FOUND, request.url), {
      status: 404,
    });
  }

  if (GUEST_ONLY.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
