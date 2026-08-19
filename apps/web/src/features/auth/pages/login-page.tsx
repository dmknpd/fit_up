import { LoginForm } from '@/features/auth/components/login-form';
import { OAuthProviders } from '@/features/auth/components/oauth-providers';
import { NavLink } from '@/components/atoms/NavLink';
import { Card } from '@/components/molecules/Card';

export default function LoginPage() {
  return (
    <Card title="Login" className="w-full max-w-lg">
      <LoginForm />

      <p className="text-center text-sm mt-2">
        Don&apos;t have an account? <NavLink href="/register">Register</NavLink>
      </p>

      <div className="mt-2">
        <OAuthProviders />
      </div>
    </Card>
  );
}
