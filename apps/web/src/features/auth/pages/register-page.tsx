import { RegisterForm } from '@/features/auth/components/register-form';
import { OAuthProviders } from '@/features/auth/components/oauth-providers';
import { NavLink } from '@/components/atoms/NavLink';

export default function RegisterPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg space-y-6">
      <h1 className="text-3xl font-bold text-center">Register</h1>
      <RegisterForm />

      <p className="text-center text-sm">
        Already have an account? <NavLink href="/login">Login</NavLink>
      </p>

      <OAuthProviders />
    </div>
  );
}
