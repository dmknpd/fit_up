import { type NextRequest } from 'next/server';
import { handleAuthCallback } from '@/features/auth/actions/auth-callback';

export async function GET(request: NextRequest) {
  return handleAuthCallback(request);
}
