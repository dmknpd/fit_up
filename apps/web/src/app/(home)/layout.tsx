import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { AuthProvider } from '@/lib/auth/auth-context';
import { isAdmin } from '@/lib/auth/guards';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await isAdmin();

  return (
    <AuthProvider isAdmin={admin}>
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
