'use client';

import * as React from 'react';
import { Shield, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExclusionCallout } from '@/components/ui/exclusion-callout';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import {
  getProfileById,
  isDatedExpiry,
  REVIEW_REFERENCE_DATE,
  type SamplePolicy,
} from '@/features/dashboard/data/sample-digest';

export interface PolicyDetailDialogProps {
  policy: SamplePolicy | null;
  onClose: () => void;
}

/**
 * Accessible modal displaying full policy summary metadata and always-open exclusions.
 */
export function PolicyDetailDialog({
  policy,
  onClose,
}: PolicyDetailDialogProps) {
  React.useEffect(() => {
    if (!policy) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [policy, onClose]);

  if (!policy) return null;

  const profile = getProfileById(policy.profileId);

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
        aria-labelledby="policy-dialog-title"
        className="max-h-[88dvh] w-full max-w-[520px] overflow-y-auto rounded-lg border border-border bg-surface-raised text-text shadow-xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-surface-raised px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2
              id="policy-dialog-title"
              className="truncate text-lg font-semibold leading-snug text-text"
            >
              {policy.product}
            </h2>
            <p className="text-sm text-text-muted">
              {policy.insurer} · {policy.type}
            </p>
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
          <div className="flex flex-wrap items-center gap-2">
            {isDatedExpiry(policy.expiry) ? (
              <ExpiryBadge
                expiryDate={policy.expiry}
                referenceDate={REVIEW_REFERENCE_DATE}
              />
            ) : (
              <Badge variant="covered">
                <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {policy.expiry === 'lifelong'
                    ? 'Lifelong Cover'
                    : 'Cover to Age 65'}
                </span>
              </Badge>
            )}
            <Badge variant="outline">Sample Data</Badge>
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
            <dt className="text-text-muted">Policyholder</dt>
            <dd className="font-semibold text-text">
              {profile
                ? `${profile.name}${profile.relation !== 'You' ? ` (${profile.relation})` : ' (You)'}`
                : 'Primary account'}
            </dd>
            <dt className="text-text-muted">Policy Number</dt>
            <dd className="font-mono text-sm font-medium text-text">
              {policy.number}
            </dd>
            <dt className="text-text-muted">{policy.sumLabel}</dt>
            <dd className="font-semibold tabular-nums text-text">
              {policy.sumFormatted}
            </dd>
            <dt className="text-text-muted">Premium</dt>
            <dd className="font-semibold tabular-nums text-text">
              {policy.premiumFormatted}
            </dd>
          </dl>

          <p className="text-sm leading-relaxed text-text-muted">
            {policy.notes}
          </p>

          <ExclusionCallout
            title={policy.exclusionsTitle}
            exclusions={policy.exclusions}
          />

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
