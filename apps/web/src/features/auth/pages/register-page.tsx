import { RegisterForm } from '@/features/auth/components/register-form';
import { OAuthProviders } from '@/features/auth/components/oauth-providers';
import { NavLink } from '@/components/atoms/NavLink';
import { Card } from '@/components/molecules/Card';

export default function RegisterPage() {
  return (
    <Card title="Register" className="w-full max-w-lg">
      <RegisterForm />

      <p className="text-center text-sm mt-2">
        Already have an account? <NavLink href="/login">Login</NavLink>
      </p>

      <div className="mt-2">
        <OAuthProviders />
      </div>
    </Card>
  );
}
