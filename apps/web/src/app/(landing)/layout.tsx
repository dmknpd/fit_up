import { TestCredentials } from '@/components/molecules/TestCredentials';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
      {children}
      <TestCredentials />
    </main>
  );
}
