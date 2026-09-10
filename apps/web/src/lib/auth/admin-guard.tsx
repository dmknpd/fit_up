import type { ReactNode } from 'react';
import { requireAdmin } from './guards';

export async function AdminGuard({ children }: { children: ReactNode }) {
  await requireAdmin();

  return children;
}
