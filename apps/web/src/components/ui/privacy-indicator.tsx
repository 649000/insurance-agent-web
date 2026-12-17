import * as React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PrivacyIndicatorProps {
  settingsHref?: string;
  className?: string;
}

/**
 * Persistent privacy reassurance line with a direct link to privacy and deletion controls.
 */
export function PrivacyIndicator({
  settingsHref = '/settings',
  className,
}: PrivacyIndicatorProps) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-center gap-2 text-sm text-text-muted',
        className,
      )}
    >
      <Lock className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
      <span>
        Your documents are encrypted and only visible to you and people you share with.
      </span>
      <Link
        href={settingsHref}
        className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
      >
        Privacy &amp; data controls
      </Link>
    </p>
  );
}
