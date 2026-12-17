import { AlertCircle, PhoneCall, Plus, Search, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ExclusionCallout } from '@/components/ui/exclusion-callout';
import { ExpiryBadge } from '@/components/ui/expiry-badge';
import { Input } from '@/components/ui/input';
import { PrivacyIndicator } from '@/components/ui/privacy-indicator';

const SUGGESTED_QUESTIONS = [
  'Am I covered for dental?',
  'What expires soon?',
  "What does my child's policy exclude?",
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Family Insurance Portfolio
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Know what you are covered for, what is excluded, and when policies expire.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="w-full sm:w-auto">
            <PhoneCall className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
            I need to make a claim
          </Button>
          <Button className="w-full sm:w-auto">
            <Plus className="mr-1.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Add Policy
          </Button>
        </div>
      </div>

      {/* Ask Bar (First on Home) */}
      <section id="ask" aria-label="Ask about your coverage">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Ask about your coverage</CardTitle>
            <CardDescription>
              Every answer cites the exact policy, section, and page. We never guess.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Ask about your coverage"
                placeholder="Ask about your coverage"
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="min-h-11 rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-left text-sm font-semibold text-text transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {question}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Family Switcher */}
      <section id="family" aria-label="Family member switcher" className="space-y-2">
        <h2 className="text-sm font-semibold text-text-muted">
          Viewing coverage for
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            aria-pressed="true"
            className="flex min-h-14 items-center gap-3 rounded-lg border-2 border-primary bg-primary-subtle px-4 py-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary">
              AT
            </span>
            <span>
              <span className="block text-sm font-semibold text-text">
                Alice Tan
              </span>
              <span className="block text-xs text-text-muted">
                Self (Primary)
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-pressed="false"
            className="flex min-h-14 items-center gap-3 rounded-lg border border-border-strong bg-surface-raised px-4 py-3 text-left transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface text-sm font-semibold text-text">
              LT
            </span>
            <span>
              <span className="block text-sm font-semibold text-text">
                Lucas Tan
              </span>
              <span className="block text-xs text-text-muted">
                Child (Dependent)
              </span>
            </span>
          </button>

          <button
            type="button"
            className="flex min-h-14 items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-surface-raised px-4 py-3 text-sm font-semibold text-text transition-colors duration-150 hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>+ Add Child Profile</span>
          </button>
        </div>
      </section>

      {/* Coverage Status Overview */}
      <section aria-label="Coverage summary" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>
              Total Protection (Sum Assured — payout limit)
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              S$ 1,500,000
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-covered-text">
              <ShieldCheck className="h-4 w-4 shrink-0 text-covered-edge" aria-hidden="true" />
              <span>Life &amp; Critical Illness active</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Annual Premium</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums">
              S$ 3,770 / yr
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs font-semibold text-text-muted">
              Across 3 active policies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Expiring &amp; Gaps</CardDescription>
            <CardTitle className="text-2xl font-semibold text-caution-text">
              1 Gap Detected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-caution-text">
              <AlertCircle className="h-4 w-4 shrink-0 text-caution-edge" aria-hidden="true" />
              <span>Disability income below LIA benchmark</span>
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Policies List */}
      <section id="policies" aria-label="Active policies" className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight text-text">
          Active Policies (Singapore)
        </h2>

        <div className="space-y-4">
          <Card className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">AIA</Badge>
                  <h3 className="text-base font-semibold text-text">
                    AIA Guaranteed Protect Plus III
                  </h3>
                  <ExpiryBadge
                    expiryDate="2027-02-10"
                    referenceDate={new Date('2026-12-18')}
                  />
                </div>
                <p className="text-sm text-text-muted tabular-nums">
                  Policy{' '}
                  <span className="font-mono text-xs text-text">
                    AIA-8842109
                  </span>{' '}
                  • Life Insurance • Sum Assured: S$ 500,000
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:border-0 sm:pt-0 sm:justify-end">
                <div className="text-left sm:text-right">
                  <span className="block text-xs text-text-muted">Premium</span>
                  <span className="text-sm font-semibold tabular-nums text-text">
                    S$ 2,400.00 / yr
                  </span>
                </div>
                <Button variant="outline" size="sm">
                  Details
                </Button>
              </div>
            </div>

            <ExclusionCallout
              title="Key exclusions (Policy Schedule, Section 4, Page 12)"
              exclusions={[
                'Pre-existing conditions not declared at application.',
                'Self-inflicted injury within the first 12 months of cover.',
              ]}
            />
          </Card>

          <Card className="p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">Great Eastern</Badge>
                  <h3 className="text-base font-semibold text-text">
                    GREAT SupremeHealth STANDARD &amp; Rider
                  </h3>
                  <ExpiryBadge
                    expiryDate="2027-09-30"
                    referenceDate={new Date('2026-12-18')}
                  />
                </div>
                <p className="text-sm text-text-muted tabular-nums">
                  Policy{' '}
                  <span className="font-mono text-xs text-text">
                    GE-4419023
                  </span>{' '}
                  • Health &amp; Hospital • Claim Limit: S$ 1,000,000
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:border-0 sm:pt-0 sm:justify-end">
                <div className="text-left sm:text-right">
                  <span className="block text-xs text-text-muted">Premium</span>
                  <span className="text-sm font-semibold tabular-nums text-text">
                    S$ 650.00 / yr
                  </span>
                </div>
                <Button variant="outline" size="sm">
                  Details
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <PrivacyIndicator className="pt-2" />
    </div>
  );
}
