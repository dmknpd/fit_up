import { createClient } from '@/lib/supabase/server';
import { logout } from '@/features/auth/actions/auth';

export default async function Page() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Proxy already verified the session — getUser() here is for
  // fetching user data (email, etc.), not for route protection.

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-4xl">DASHBOARD</div>
      {user && <p className="text-muted-foreground">{user.email}</p>}
      <form action={logout}>
        <button
          type="submit"
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Sign Out
        </button>
      </form>
    </div>
  );
}
