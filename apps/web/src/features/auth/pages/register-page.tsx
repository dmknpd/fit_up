import { RegisterForm } from '@/features/auth/components/register-form';
import { NavLink } from '@/components/atoms/NavLink';

export default function RegisterPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg">
      <h1 className="text-3xl font-bold text-center mb-6">Register</h1>
      <RegisterForm />
      <p className="text-center text-sm mt-4">
        Already have an account? <NavLink href="/login">Login</NavLink>
      </p>
    </div>
  );
}
