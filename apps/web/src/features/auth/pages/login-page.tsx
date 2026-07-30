import { LoginForm } from '@/features/auth/components/login-form';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-lg bg-mint-100 p-8 rounded-lg">
        <LoginForm />
      </div>
    </div>
  );
}
