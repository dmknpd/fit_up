import { TestCredentials } from '@/components/molecules/TestCredentials';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center max-w-7xl mx-auto">
      {children}
      <TestCredentials />
    </main>
  );
}
