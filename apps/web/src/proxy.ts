import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';
import { getEnvOrThrow } from '@/lib/env';
import { ROUTES, GUEST_ONLY, PUBLIC, RECOVERY_ACCESSIBLE } from './lib/routes';

export async function proxy(request: NextRequest) {
  const { response, sessionState } = await updateSession(request);

  const pathname = request.nextUrl.pathname;
  // request.url is the container bind address (0.0.0.0:3000) behind a proxy
  const appUrl = getEnvOrThrow('NEXT_PUBLIC_APP_URL');

  // Public routes (callback, error) bypass auth checks entirely
  if (PUBLIC.includes(pathname)) {
    return response;
  }

  // Recovery session can only access guest routes and reset password
  if (sessionState === 'recovery' && !RECOVERY_ACCESSIBLE.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.RESET_PASSWORD, appUrl));
  }

  // Everything not in guest list is protected
  if (sessionState === 'guest' && !GUEST_ONLY.includes(pathname)) {
    return NextResponse.redirect(new URL(ROUTES.LANDING, appUrl));
  }

  // Authenticated users cannot access guest or recovery routes
  if (
    sessionState === 'authenticated' &&
    RECOVERY_ACCESSIBLE.includes(pathname)
  ) {
    return NextResponse.redirect(new URL(ROUTES.HOME, appUrl));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|health(?:$|/)|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
