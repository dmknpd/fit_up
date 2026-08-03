import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export default function ResetPasswordPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg">
      <h1 className="text-3xl font-bold text-center mb-6">Reset Password</h1>
      <p className="text-muted-foreground text-center mb-6">
        Enter your new password below.
      </p>
      <ResetPasswordForm />
    </div>
  );
}
