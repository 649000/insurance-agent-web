import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal-page-layout';

export const metadata: Metadata = {
  title: 'Privacy Policy — Artificial Insurance Agent',
  description:
    'How Artificial Insurance Agent collects, protects, and minimises account and policy data under Singapore PDPA principles.',
};

const TOC = [
  { id: 'overview', label: 'Overview' },
  { id: 'pdpa', label: 'No NRIC/FIN (PDPA)' },
  { id: 'what-we-collect', label: 'What We Collect' },
  { id: 'how-we-use-it', label: 'How We Use It' },
  { id: 'isolation', label: 'Family Profile Isolation' },
  { id: 'retention', label: 'Retention & Deletion' },
  { id: 'choices', label: 'Your Choices' },
];

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      lede="What we collect, why we collect it, and how we protect your data under Singapore Personal Data Protection Act (PDPA) principles."
      effectiveDate="19 Dec 2026"
      currentPath="/privacy"
      toc={TOC}
    >
      <section id="overview" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Overview
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          Artificial Insurance Agent is a free policy digest for individuals and
          families in Singapore. This policy explains how the service handles
          your account details and the policy information you choose to add.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          We do not sell your data or use your policies for advertising.
        </p>
      </section>

      <section id="pdpa" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          No NRIC/FIN Collection (PDPA)
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          In line with Singapore&apos;s Personal Data Protection Act (PDPA), we
          practise data minimisation. We do not collect, store, or require full
          NRIC or FIN numbers, and you do not need to provide a legal name to
          create an account.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          Internal account and profile relationships use randomised identifiers
          (UUIDs) rather than national identification numbers.
        </p>
      </section>

      <section id="what-we-collect" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          What We Collect
        </h2>
        <ul className="max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-muted">
          <li>
            <strong className="font-semibold text-text">
              Account details:
            </strong>{' '}
            your email address, an optional nickname for your own profile,
            authentication provider link (such as Google, if chosen), and
            security settings such as two-factor authentication.
          </li>
          <li>
            <strong className="font-semibold text-text">
              Policy details and documents:
            </strong>{' '}
            the policy records and documents you upload, such as insurer, plan
            type, sum assured, expiry date, and cited clauses.
          </li>
          <li>
            <strong className="font-semibold text-text">
              Service and security data:
            </strong>{' '}
            session and verification metadata needed to authenticate requests
            and protect your account from unauthorised access.
          </li>
        </ul>
      </section>

      <section id="how-we-use-it" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          How We Use It
        </h2>
        <ul className="max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-muted">
          <li>
            To produce your policy digest and answer coverage questions with
            clause citations.
          </li>
          <li>
            To sign you in, verify your email address, and manage two-factor
            authentication and linked sign-in providers.
          </li>
          <li>To operate, secure, maintain, and improve the service.</li>
        </ul>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          We process data in cloud infrastructure configured with encryption in
          transit and at rest, and strict access controls.
        </p>
      </section>

      <section id="isolation" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Family Profile Isolation
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          You may organise policies under your own profile and any child or
          dependent sub-profiles you create within your account. Database-level
          Row Level Security (RLS) ensures that every profile and policy record
          is strictly isolated to the owning parent account.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          No other user or household can view, search, or modify your policies
          or dependent profiles.
        </p>
      </section>

      <section id="retention" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Retention &amp; Deletion
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          We keep your account details and policies while your account remains
          active. When you delete your account or policies, active records are
          removed from the service. Some records may be retained briefly in
          encrypted backups until overwritten or where required by law.
        </p>
      </section>

      <section id="choices" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Your Choices
        </h2>
        <ul className="max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-muted">
          <li>
            Update your email address, password, connected sign-in providers,
            and two-factor authentication settings inside Settings.
          </li>
          <li>
            Leave the nickname field blank during sign-up or change it anytime.
          </li>
          <li>
            Stop using the service or request deletion of your account data at
            any time.
          </li>
        </ul>
      </section>
    </LegalPageLayout>
  );
}
