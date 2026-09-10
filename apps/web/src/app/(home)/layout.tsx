import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { AuthProvider } from '@/lib/auth/auth-context';
import { requireProfile } from '@/lib/auth/guards';

export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireProfile();

  return (
    <AuthProvider isAdmin={profile.isAdmin}>
      <SidebarProvider>
        <AppSidebar />
        <main className="flex w-full flex-1 flex-col items-center p-4">
          <div className="mx-auto w-full max-w-2xl lg:max-w-4xl">
            {children}
          </div>
        </main>
      </SidebarProvider>
    </AuthProvider>
  );
}
