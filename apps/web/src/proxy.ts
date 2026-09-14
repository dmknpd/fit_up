import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';
import {
  ROUTES,
  GUEST_ONLY,
  PUBLIC,
  RECOVERY_ACCESSIBLE,
  isAdminOnlyRoute,
} from './lib/routes';

export async function proxy(request: NextRequest) {
  const { response, sessionState, isAdmin } = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // Public routes (callback, error) bypass auth checks entirely
  if (PUBLIC.includes(pathname)) {
    return response;
  }

  // Recovery session can only access guest routes and reset password
  if (sessionState === 'recovery' && !RECOVERY_ACCESSIBLE.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.RESET_PASSWORD, request.url));
  }

  // Everything not in guest list is protected
  if (sessionState === 'guest' && !GUEST_ONLY.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.LANDING, request.url));
  }

  // Authenticated users cannot access guest or recovery routes
  if (
    sessionState === 'authenticated' &&
    RECOVERY_ACCESSIBLE.includes(pathname)
  ) {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  // Admin-only routes
  if (isAdminOnlyRoute(pathname) && !isAdmin) {
    return NextResponse.rewrite(new URL(ROUTES.NOT_FOUND, request.url), {
      status: 404,
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
