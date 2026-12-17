import * as React from 'react';
import { XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ExclusionCalloutProps {
  title?: string;
  exclusions: string[];
  className?: string;
}

/**
 * Displays policy exclusions prominently without collapsing them.
 */
export function ExclusionCallout({
  title = 'Not covered by this policy',
  exclusions,
  className,
}: ExclusionCalloutProps) {
  if (exclusions.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={title}
      className={cn(
        'rounded-r-lg border border-not-covered-edge/30 border-l-4 border-l-not-covered-edge bg-not-covered-bg p-4 text-not-covered-text',
        className,
      )}
    >
      <div className="flex items-center gap-2 font-semibold text-sm">
        <XCircle className="h-4 w-4 shrink-0 text-not-covered-edge" aria-hidden="true" />
        <span>{title}</span>
      </div>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
        {exclusions.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
