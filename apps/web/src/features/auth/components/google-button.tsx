'use client';

import { Button } from '@/components/ui/button';
import { usePlatformConfig } from '@/features/platform/hooks/use-platform-config';
import { authClient } from '@/lib/auth-client';
import { clientEnv } from '@/lib/env';
import { toastError } from '@/lib/utils';
import { useState } from 'react';

export function GoogleButton({ next }: { next: string }) {
  const { data: config } = usePlatformConfig();
  const [pending, setPending] = useState(false);
  if (!config?.googleEnabled) return null;
  const signIn = async () => {
    setPending(true);
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${clientEnv.frontendURL}${next}`,
      errorCallbackURL: `${clientEnv.frontendURL}/login`
    });
    if (!error) return;
    setPending(false);
    toastError(new Error(error.message ?? 'Google sign-in did not open. Try again'));
  };
  return (
    <>
      <Button
        variant="outline"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={() => void signIn()}
      >
        <svg aria-hidden viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"
          />
          <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
          <path
            fill="#EA4335"
            d="M12 4.8c1.7 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
          />
        </svg>
        Continue with Google
      </Button>
      <p className="text-ink-mute my-5 text-center">or use your email</p>
    </>
  );
}
