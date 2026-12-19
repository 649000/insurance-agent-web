'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';

interface GoogleSignInButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
}

export function GoogleSignInButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'Continue with Google',
}: GoogleSignInButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full justify-center gap-2.5 bg-surface-raised text-text hover:border-primary hover:bg-primary-subtle"
      onClick={onClick}
      disabled={disabled || loading}
    >
      <svg
        className="h-5 w-5 shrink-0"
        viewBox="0 0 118 120"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="#4285F4"
          d="M117.6 61.36C117.6 57.11 117.22 53.02 116.51 49.09H60v23.21h32.29c-1.39 7.5-5.62 13.85-11.97 18.11v15.05h19.39c11.35-10.44 17.89-25.83 17.89-44.1Z"
        />
        <path
          fill="#34A853"
          d="M60 120c16.2 0 29.78-5.37 39.71-14.54L80.32 90.41C74.95 94.01 68.07 96.14 60 96.14c-15.63 0-28.85-10.55-33.57-24.74H6.38v15.55C16.25 106.55 36.55 120 60 120Z"
        />
        <path
          fill="#FBBC05"
          d="M26.43 71.4A35.9 35.9 0 0 1 24.55 60c0-3.95.68-7.8 1.88-11.4V33.05H6.38A59.9 59.9 0 0 0 0 60c0 9.68 2.32 18.85 6.38 26.95L26.43 71.4Z"
        />
        <path
          fill="#EA4335"
          d="M60 23.86c8.81 0 16.72 3.03 22.94 8.98L100.15 15.63C89.75 5.95 76.17 0 60 0 36.55 0 16.25 13.45 6.38 33.05L26.43 48.6C31.15 34.42 44.37 23.86 60 23.86Z"
        />
      </svg>
      <span>{loading ? 'Connecting to Google...' : label}</span>
    </Button>
  );
}
