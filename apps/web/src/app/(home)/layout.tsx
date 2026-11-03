import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { MobileTopbar } from '@/components/mobile-topbar';
import { AuthProvider } from '@/lib/auth/auth-context';
import { requireProfile } from '@/lib/auth/guards';
import { NotificationsRealtimeProvider } from '@/features/notification/components/notifications-realtime-provider';

export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireProfile();

  return (
    <AuthProvider isAdmin={profile.isAdmin} userId={profile.id}>
      <NotificationsRealtimeProvider userId={profile.id} />
      <SidebarProvider>
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopbar />
          <main className="flex w-full flex-1 flex-col items-center p-4">
            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col lg:max-w-4xl">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </AuthProvider>
  );
}
