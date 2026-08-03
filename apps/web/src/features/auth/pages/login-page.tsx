import { LoginForm } from '@/features/auth/components/login-form';
import { OAuthProviders } from '@/features/auth/components/oauth-providers';
import { NavLink } from '@/components/atoms/NavLink';

export default function LoginPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg">
      <h1 className="text-3xl font-bold text-center mb-6">Login</h1>
      <LoginForm />

      <p className="text-center text-sm mt-6">
        Don&apos;t have an account? <NavLink href="/register">Register</NavLink>
      </p>

      <div className="mt-6">
        <OAuthProviders />
      </div>
    </div>
  );
}
