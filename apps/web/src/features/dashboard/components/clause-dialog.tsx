'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SampleClause } from '@/features/dashboard/data/sample-digest';

export interface ClauseDialogProps {
  clause: SampleClause | null;
  onClose: () => void;
}

/**
 * Accessible modal displaying the cited policy clause wording for an answer.
 */
export function ClauseDialog({ clause, onClose }: ClauseDialogProps) {
  React.useEffect(() => {
    if (!clause) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clause, onClose]);

  if (!clause) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clause-dialog-title"
        className="max-h-[88dvh] w-full max-w-[520px] overflow-y-auto rounded-lg border border-border bg-surface-raised text-text shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-surface-raised px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2
              id="clause-dialog-title"
              className="truncate text-lg font-semibold leading-snug text-text"
            >
              Policy Clause
            </h2>
            <p className="text-sm text-text-muted">{clause.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text transition-colors hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <p className="text-sm font-semibold text-text-muted">{clause.ref}</p>
          <blockquote className="rounded-lg border border-border bg-surface p-3.5 text-base leading-relaxed text-text">
            {clause.text}
          </blockquote>
          <p className="text-sm text-text-muted">
            Sample wording shown for illustration; connect your real policy PDFs
            to cite exact clauses from your schedules.
          </p>
          <div className="flex justify-end border-t border-border pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
