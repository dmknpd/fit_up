import { ActiveSessionGuard } from '@/features/workout/guard/active-session-guard';

export default async function WorkoutsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ActiveSessionGuard>{children}</ActiveSessionGuard>;
}
