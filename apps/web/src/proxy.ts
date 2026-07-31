import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';
import { ROUTES } from './lib/routes';

export async function proxy(request: NextRequest) {
  const { response, isAuthenticated } = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // Public routes (callback, etc.) bypass auth checks entirely
  if (ROUTES.PUBLIC.includes(pathname)) {
    return response;
  }

  // Everything not in guest list is protected
  if (!ROUTES.GUEST_ONLY.includes(pathname) && !isAuthenticated) {
    return NextResponse.redirect(new URL(ROUTES.LOGIN, request.url));
  }

  if (ROUTES.GUEST_ONLY.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL(ROUTES.HOME, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
