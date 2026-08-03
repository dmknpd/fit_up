import { NavLink } from '@/components/atoms/NavLink';

export default function CheckEmailPage() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg text-center">
      <h1 className="text-3xl font-bold mb-4">Check your email</h1>
      <p className="text-muted-foreground mb-6">
        We&apos;ve sent you a confirmation link. Please check your inbox and
        click the link to verify your account.
      </p>
      <p className="text-sm text-muted-foreground">
        Already confirmed? <NavLink href="/login">Log in</NavLink>
      </p>
    </div>
  );
}
