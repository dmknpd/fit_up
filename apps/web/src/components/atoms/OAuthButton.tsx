import Image, { type StaticImageData } from 'next/image';
import { Button } from '@/components/atoms/Button';
import { useTransition } from 'react';

interface OAuthButtonProps {
  label: string;
  icon: StaticImageData;
  signIn: () => Promise<{ error?: string } | void>;
}

export function OAuthButton({ label, icon, signIn }: OAuthButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleSignIn = async () => {
    startTransition(() => {
      signIn();
    });
  };

  return (
    <Button
      type="button"
      variant="secondary"
      isLoading={isPending}

      onClick={handleSignIn}
      className="w-full"
    >
      <span className="flex items-center gap-2">
        <Image
          src={icon}
          alt={`${label} icon`}
          width={20}
          height={20}
          unoptimized
        />
        Continue with {label}
      </span>
    </Button>
  );
}
