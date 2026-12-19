'use client';

import * as React from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type PasswordInputProps = Omit<
  React.ComponentProps<typeof Input>,
  'type'
>;

/**
 * Password field with an accessible Show/Hide toggle matching OpenDesign's
 * inline control (>= 44px touch target).
 */
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ className, disabled, ...props }, ref) => {
  const [visible, setVisible] = React.useState(false);

  return (
    <div className="relative">
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={cn('pr-[4.5rem]', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        disabled={disabled}
        aria-pressed={visible}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 inline-flex min-w-[60px] min-h-11 cursor-pointer items-center justify-center rounded-r-lg px-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
});

PasswordInput.displayName = 'PasswordInput';
