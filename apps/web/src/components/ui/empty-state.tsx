import * as React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Plain-English empty state with a single action and no decorative illustrations.
 */
export function EmptyState({
  message,
  actionLabel = 'Add your first policy',
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-lg border border-border-strong border-dashed bg-surface-raised p-6',
        className,
      )}
    >
      <p className="text-base text-text">{message}</p>
      {onAction ? (
        <Button type="button" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
