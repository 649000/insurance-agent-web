import * as React from 'react';
import { formatSgDateLong } from '@insurance-agent/shared';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface ExpiryBadgeProps {
  expiryDate: string | Date;
  referenceDate?: Date;
  className?: string;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toUtcDayMs(dateInput: string | Date): number {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Displays policy expiry date and remaining days using semantic coverage status pairs.
 */
export function ExpiryBadge({
  expiryDate,
  referenceDate,
  className,
}: ExpiryBadgeProps) {
  const now = referenceDate ?? new Date();
  const daysRemaining = Math.round(
    (toUtcDayMs(expiryDate) - toUtcDayMs(now)) / MS_PER_DAY,
  );
  const formattedDate = formatSgDateLong(expiryDate);

  if (daysRemaining < 0) {
    return (
      <Badge variant="not-covered" className={cn('tabular-nums', className)}>
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{formattedDate} (Lapsed)</span>
      </Badge>
    );
  }

  if (daysRemaining <= 60) {
    const label =
      daysRemaining === 0
        ? `${formattedDate} (Expires today)`
        : `${formattedDate} (${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} left)`;
    return (
      <Badge variant="caution" className={cn('tabular-nums', className)}>
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }

  return (
    <Badge variant="covered" className={cn('tabular-nums', className)}>
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {formattedDate} ({daysRemaining} days left)
      </span>
    </Badge>
  );
}
