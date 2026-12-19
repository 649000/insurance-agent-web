'use client';

import * as React from 'react';
import Link from 'next/link';
import { formatSgDateLong } from '@insurance-agent/shared';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  HelpCircle,
  Info,
  MessageSquareText,
  Shield,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExclusionCallout } from '@/components/ui/exclusion-callout';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import { Input } from '@/components/ui/input';
import { PrivacyIndicator } from '@/components/ui/privacy-indicator';
import { ClauseDialog } from '@/features/dashboard/components/clause-dialog';
import { PolicyDetailDialog } from '@/features/dashboard/components/policy-detail-dialog';
import { ProfileSwitcher } from '@/features/dashboard/components/profile-switcher';
import {
  buildSampleAnswer,
  getExpiryStatus,
  getProfileById,
  getScopedPolicies,
  isDatedExpiry,
  REVIEW_DATE_LABEL,
  REVIEW_REFERENCE_DATE,
  SAMPLE_POLICIES,
  SAMPLE_PROFILES,
  SUGGESTED_QUESTIONS,
  type SampleAnswer,
  type SampleClause,
  type SamplePolicy,
} from '@/features/dashboard/data/sample-digest';

function VerdictBadge({
  tone,
  label,
}: {
  tone: SampleAnswer['tone'];
  label: SampleAnswer['label'];
}) {
  if (tone === 'covered') {
    return (
      <Badge variant="covered">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }
  if (tone === 'not-covered') {
    return (
      <Badge variant="not-covered">
        <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Badge>
    );
  }
  return (
    <Badge variant="caution">
      <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}

function PolicyLedgerRow({
  policy,
  onSelect,
}: {
  policy: SamplePolicy;
  onSelect: (policy: SamplePolicy) => void;
}) {
  const profile = getProfileById(policy.profileId);
  const status = getExpiryStatus(policy.expiry);

  return (
    <button
      type="button"
      onClick={() => onSelect(policy)}
      className="group flex w-full cursor-pointer flex-col gap-2 border-b border-border py-3.5 text-left transition-colors last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 basis-[200px]">
          <span className="block text-base font-semibold leading-snug text-text transition-colors group-hover:text-primary">
            {policy.product}
          </span>
          <span className="block text-sm text-text-muted">
            {policy.insurer} · {policy.type}
          </span>
        </div>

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
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-text-muted">
        <span className="text-text">
          For{' '}
          <strong className="font-semibold">
            {profile?.name ?? 'Primary'}
          </strong>
          {profile && profile.relation !== 'You'
            ? ` · ${profile.relation}`
            : ''}
        </span>
        <span>
          {policy.sumLabel}{' '}
          <strong className="font-semibold tabular-nums text-text">
            {policy.sumFormatted}
          </strong>
        </span>
        <span>
          {isDatedExpiry(policy.expiry) ? (
            <>
              {status === 'lapsed' ? 'Expired' : 'Expires'}{' '}
              <strong className="font-semibold tabular-nums text-text">
                {formatSgDateLong(policy.expiry)}
              </strong>
            </>
          ) : (
            <strong className="font-semibold text-text">
              {policy.expiry === 'lifelong' ? 'Lifelong' : 'To Age 65'}
            </strong>
          )}
        </span>
        <span className="font-mono text-xs font-medium text-text">
          {policy.number}
        </span>
      </div>

      <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
        View Policy
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </span>
    </button>
  );
}

/**
 * OpenDesign document-first dashboard view: Ask block with profile scope,
 * inline 3-column summary strip, Expiry Watch ledger, full policies ledger,
 * and PDPA privacy footer.
 */
export function DashboardView() {
  const [profileFilter, setProfileFilter] = React.useState('all');
  const [question, setQuestion] = React.useState('');
  const [answer, setAnswer] = React.useState<SampleAnswer | null>(null);
  const [selectedPolicy, setSelectedPolicy] =
    React.useState<SamplePolicy | null>(null);
  const [selectedClause, setSelectedClause] =
    React.useState<SampleClause | null>(null);

  const scopedPolicies = React.useMemo(
    () => getScopedPolicies(profileFilter),
    [profileFilter],
  );

  const counts = React.useMemo(() => {
    const result = { active: 0, soon: 0, lapsed: 0 };
    for (const policy of scopedPolicies) {
      result[getExpiryStatus(policy.expiry)] += 1;
    }
    return result;
  }, [scopedPolicies]);

  const expiryWatchPolicies = React.useMemo(
    () =>
      scopedPolicies
        .filter(
          (policy) =>
            isDatedExpiry(policy.expiry) &&
            getExpiryStatus(policy.expiry) !== 'active',
        )
        .slice(0, 3),
    [scopedPolicies],
  );

  const policyCounts = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const policy of SAMPLE_POLICIES) {
      map[policy.profileId] = (map[policy.profileId] ?? 0) + 1;
    }
    return map;
  }, []);

  const selectedProfile =
    profileFilter === 'all' ? null : getProfileById(profileFilter);

  const handleAsk = (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;
    setQuestion(trimmed);
    setAnswer(buildSampleAnswer(trimmed, profileFilter));
  };

  const handleProfileChange = (nextProfile: string) => {
    setProfileFilter(nextProfile);
    setAnswer(null);
  };

  return (
    <div className="space-y-4">
      {/* Page Head */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wide text-text-muted">
            Coverage Review · {REVIEW_DATE_LABEL} · Sample Data
          </p>
          <h1 className="mt-1 text-[1.75rem] font-semibold leading-tight tracking-tight text-text sm:text-3xl">
            Ask About Your Coverage
          </h1>
          <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-text-muted">
            A plain-English digest of what is covered, what is excluded, and
            when it expires.
          </p>
        </div>
      </div>

      {/* Main Single-Sheet Container */}
      <div className="overflow-hidden rounded-lg border border-border bg-surface-raised">
        {/* Ask Block (First on Home) */}
        <section
          id="ask"
          aria-label="Ask About Your Coverage"
          className="space-y-3 px-4 pb-6 pt-5 sm:px-6 sm:pb-7 sm:pt-6"
        >
          <ProfileSwitcher
            profiles={SAMPLE_PROFILES}
            policyCounts={policyCounts}
            totalPolicyCount={SAMPLE_POLICIES.length}
            selectedProfileId={profileFilter}
            onSelect={handleProfileChange}
          />

          {selectedProfile && (
            <p
              id="ask-scope"
              className="flex items-start gap-2 text-sm text-text-muted"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Answers use policies for{' '}
                <strong className="font-semibold text-text">
                  {selectedProfile.name}
                </strong>
                {selectedProfile.relation !== 'You'
                  ? ` · ${selectedProfile.relation}`
                  : ''}{' '}
                only.
              </span>
            </p>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleAsk(question);
            }}
            className="flex flex-wrap gap-2"
          >
            <label htmlFor="ask-input" className="sr-only">
              Ask About Your Coverage
            </label>
            <Input
              id="ask-input"
              type="search"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Am I covered for dental?"
              autoComplete="off"
              aria-describedby={selectedProfile ? 'ask-scope' : undefined}
              className="min-h-[52px] min-w-0 flex-1 basis-[180px]"
            />
            <Button
              type="submit"
              className="min-h-[52px] shrink-0 max-[359px]:w-full"
            >
              <MessageSquareText
                className="mr-2 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              Ask
            </Button>
          </form>

          {/* Answer Area */}
          <div aria-live="polite">
            {answer ? (
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-muted">
                    Answer · {answer.question}
                  </span>
                  <VerdictBadge tone={answer.tone} label={answer.label} />
                </div>

                <p className="max-w-[58ch] text-base leading-relaxed text-text">
                  {answer.reason}
                </p>

                {answer.exclusions && answer.exclusions.length > 0 && (
                  <ExclusionCallout
                    title={answer.exclusionsTitle}
                    exclusions={answer.exclusions}
                  />
                )}

                {answer.citations.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {answer.citations.map((clause) => (
                      <button
                        key={clause.label}
                        type="button"
                        onClick={() => setSelectedClause(clause)}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-left text-sm text-text transition-colors hover:border-primary hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <FileText
                          className="h-4 w-4 shrink-0 text-text-muted"
                          aria-hidden="true"
                        />
                        <span>{clause.label}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <p className="max-w-[60ch] text-sm text-text-muted">
                  Sample digest response for illustration only. It is not
                  financial advice and always cites the policy wording on file.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 border-t border-border pt-4 text-sm text-text-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  Every answer cites the exact policy, section, and page. We
                  never guess.
                </p>
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          <div
            role="group"
            aria-label="Suggested questions"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {SUGGESTED_QUESTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleAsk(item)}
                className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-left text-sm text-text transition-colors hover:border-primary hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Summary Strip */}
        <section
          aria-label="Coverage summary"
          className="grid grid-cols-3 border-y border-border"
        >
          <div className="flex flex-col gap-0.5 px-3 py-3.5 sm:px-6 sm:py-4.5">
            <span className="text-xl font-semibold leading-tight tabular-nums text-text sm:text-2xl">
              {counts.active}
            </span>
            <span className="text-sm font-semibold text-text-muted">Active</span>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-border px-3 py-3.5 sm:px-6 sm:py-4.5">
            <span className="text-xl font-semibold leading-tight tabular-nums text-caution-text sm:text-2xl">
              {counts.soon}
            </span>
            <span className="text-sm font-semibold text-text-muted">
              Expiring Soon
            </span>
          </div>
          <div className="flex flex-col gap-0.5 border-l border-border px-3 py-3.5 sm:px-6 sm:py-4.5">
            <span className="text-xl font-semibold leading-tight tabular-nums text-not-covered-text sm:text-2xl">
              {counts.lapsed}
            </span>
            <span className="text-sm font-semibold text-text-muted">Lapsed</span>
          </div>
        </section>

        {/* Expiry Watch */}
        <section
          aria-labelledby="expiring-title"
          className="space-y-3 px-4 pb-6 pt-5 sm:px-6 sm:pb-7 sm:pt-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="expiring-title"
                className="text-xl font-semibold tracking-tight text-text"
              >
                Expiry Watch
              </h2>
              <p className="mt-0.5 text-sm text-text-muted">
                Lapsed or expiring within 60 days. Soonest first.
              </p>
            </div>
            <a
              href="#policies"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              View All Policies
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {expiryWatchPolicies.length > 0 ? (
            <div className="border-t border-border">
              {expiryWatchPolicies.map((policy) => (
                <PolicyLedgerRow
                  key={policy.id}
                  policy={policy}
                  onSelect={setSelectedPolicy}
                />
              ))}
            </div>
          ) : (
            <p className="border-t border-border pt-4 text-sm text-text-muted">
              Nothing is lapsed or expiring in the next 60 days.
            </p>
          )}
        </section>

        {/* All Policies Ledger */}
        <section
          id="policies"
          aria-labelledby="policies-title"
          className="scroll-mt-20 space-y-3 border-t border-border px-4 pb-6 pt-5 sm:px-6 sm:pb-7 sm:pt-6"
        >
          <div>
            <h2
              id="policies-title"
              className="text-xl font-semibold tracking-tight text-text"
            >
              All Policies ({scopedPolicies.length})
            </h2>
            <p className="mt-0.5 text-sm text-text-muted">
              Sample Singapore policies shown for{' '}
              {selectedProfile ? selectedProfile.name : 'all profiles'}. Select
              a row to read key exclusions.
            </p>
          </div>

          <div className="border-t border-border">
            {scopedPolicies.map((policy) => (
              <PolicyLedgerRow
                key={policy.id}
                policy={policy}
                onSelect={setSelectedPolicy}
              />
            ))}
          </div>
        </section>

        {/* Sheet Footer */}
        <footer className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-4 sm:px-6">
          <PrivacyIndicator />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center text-primary underline underline-offset-4 hover:text-primary-hover"
            >
              Terms of Use
            </Link>
          </div>
        </footer>
      </div>

      <PolicyDetailDialog
        policy={selectedPolicy}
        onClose={() => setSelectedPolicy(null)}
      />
      <ClauseDialog
        clause={selectedClause}
        onClose={() => setSelectedClause(null)}
      />
    </div>
  );
}
