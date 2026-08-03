import { type NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ROUTES } from '@/lib/routes';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  // Build redirect URL without the secret code
  const redirectTo = request.nextUrl.clone();
  redirectTo.searchParams.delete('code');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      redirectTo.pathname = ROUTES.HOME;
      return NextResponse.redirect(redirectTo);
    }
  }

  // Something went wrong — redirect to error page
  redirectTo.pathname = ROUTES.AUTH_ERROR;
  return NextResponse.redirect(redirectTo);
}
