'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/auth-context';
import { cn } from '@/lib/utils';

interface LandingPrimaryCtaProps {
  className?: string;
  children?: React.ReactNode;
}

/**
 * Primary CTA link on the landing page that points signed-out visitors to
 * `/signup` ("Read Your Policies") and signed-in users to `/dashboard` ("Open the App").
 */
export function LandingPrimaryCta({ className }: LandingPrimaryCtaProps) {
  const { user, loading } = useAuth();
  const isSignedIn = !loading && Boolean(user);

  return (
    <Link
      href={isSignedIn ? '/dashboard' : '/signup'}
      className={cn(
        'group inline-flex items-center justify-center gap-2.5 rounded-lg border px-[18px] py-3 text-base font-semibold leading-tight no-underline transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 max-[479px]:w-full',
        className,
      )}
    >
      <span>{isSignedIn ? 'Open the App' : 'Read Your Policies'}</span>
      <ArrowRight
        className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

/**
 * Secondary Sign In link shown in the closing section only when signed out.
 */
export function LandingSignInLink() {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return null;
  }

  return (
    <Link
      href="/login"
      className="inline-flex min-h-11 items-center text-sm font-semibold text-[#F2F5F7] underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-[#5CC2CB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC2CB]"
    >
      Already Have an Account? Sign In
    </Link>
  );
}
