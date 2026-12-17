import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-none transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-on-primary',
        secondary: 'border-border-strong bg-surface-raised text-text',
        outline: 'border-border-strong bg-surface-raised text-text',
        covered:
          'border-covered-edge bg-covered-bg text-covered-text',
        'not-covered':
          'border-not-covered-edge bg-not-covered-bg text-not-covered-text',
        caution:
          'border-caution-edge bg-caution-bg text-caution-text',
        info:
          'border-info-edge bg-info-bg text-info-text',
        destructive:
          'border-not-covered-edge bg-not-covered-bg text-not-covered-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
