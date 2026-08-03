import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
import { NavLink } from '@/components/atoms/NavLink';

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg">
      <h1 className="text-3xl font-bold text-center mb-6">Forgot Password</h1>
      <p className="text-muted-foreground text-center mb-6">
        Enter your email address and we&apos;ll send you a link to reset your
        password.
      </p>
      <ForgotPasswordForm />
      <p className="text-center text-sm mt-4">
        Remember your password? <NavLink href="/login">Log in</NavLink>
      </p>
    </div>
  );
}
