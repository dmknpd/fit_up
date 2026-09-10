import { requireProfile } from '@/lib/auth/guards';

export default async function Page() {
  const profile = await requireProfile();

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-4xl">DASHBOARD</div>
      <p className="text-muted-foreground">{profile.username}</p>
    </div>
  );
}
