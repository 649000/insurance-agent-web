'use client';

import * as React from 'react';
import { User } from 'lucide-react';
import { getAvatarInitials } from '@insurance-agent/shared';
import { cn } from '@/lib/utils';

export type UserAvatarSize = 'sm' | 'md' | 'lg';

export interface UserAvatarProps {
  name?: string | null;
  avatarUrl?: string | null;
  size?: UserAvatarSize;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<UserAvatarSize, { container: string; icon: string }> = {
  sm: { container: 'h-7 w-7 text-xs', icon: 'h-3.5 w-3.5' },
  md: { container: 'h-10 w-10 text-sm', icon: 'h-4 w-4' },
  lg: { container: 'h-16 w-16 text-xl', icon: 'h-7 w-7' },
};

/**
 * Circular user avatar that displays a profile photo when available and
 * automatically falls back to initials (e.g. "JD" for "John Doe") when
 * no photo exists or loading fails.
 */
export function UserAvatar({
  name,
  avatarUrl,
  size = 'md',
  className,
  alt,
}: UserAvatarProps) {
  const [imageFailed, setImageFailed] = React.useState(false);

  React.useEffect(() => {
    setImageFailed(false);
  }, [avatarUrl]);

  const trimmedUrl = avatarUrl?.trim() || '';
  const showImage = Boolean(trimmedUrl) && !imageFailed;
  const initials = getAvatarInitials(name);
  const sizeClass = SIZE_CLASSES[size];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-primary-subtle font-semibold text-text select-none',
        sizeClass.container,
        className,
      )}
      aria-hidden={alt ? undefined : true}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={trimmedUrl}
          alt={alt ?? (name ? `${name} avatar` : 'User avatar')}
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span data-testid="avatar-initials">{initials}</span>
      ) : (
        <User className={sizeClass.icon} aria-hidden="true" />
      )}
    </span>
  );
}
