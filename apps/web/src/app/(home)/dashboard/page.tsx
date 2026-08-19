import { requireProfile } from '@/lib/auth/guards';
import { logout } from '@/features/auth/actions/auth';
import { createSupabaseClient } from '@/lib/supabase/server';

export default async function Page() {
  const profile = await requireProfile();

  const supabase = await createSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  console.log('role: ', user?.app_metadata?.role);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-4xl">DASHBOARD</div>
      <p className="text-muted-foreground">{profile.username}</p>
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
