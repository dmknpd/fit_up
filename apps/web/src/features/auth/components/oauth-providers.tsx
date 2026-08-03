'use client';

import { Separator } from '@/components/ui/separator';
import { signInWithGoogle } from '@/features/auth/actions/auth';
import { OAuthButton } from '../../../components/atoms/OAuthButton';
import googleIcon from '@/assets/icons/google_icon.svg';

export function OAuthProviders() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">or continue with</span>
        <Separator className="flex-1" />
      </div>

      <div className="space-y-2">
        <OAuthButton
          label="Google"
          icon={googleIcon}
          signIn={signInWithGoogle}
        />
      </div>
    </div>
  );
}
