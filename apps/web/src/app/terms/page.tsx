import type { Metadata } from 'next';
import { LegalPageLayout } from '@/components/legal-page-layout';

export const metadata: Metadata = {
  title: 'Terms of Use — Artificial Insurance Agent',
  description:
    'Plain-English Terms of Use for Artificial Insurance Agent, a free insurance policy digest for individuals and families in Singapore.',
};

const TOC = [
  { id: 'service', label: 'The Service' },
  { id: 'accounts', label: 'Your Account' },
  { id: 'your-part', label: 'Your Part' },
  { id: 'answers', label: 'Answers & Citations' },
  { id: 'not-advice', label: 'Not Advice or Claims' },
  { id: 'availability', label: 'Availability' },
  { id: 'ending', label: 'Ending Use' },
];

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Use"
      lede="The plain-English rules for using Artificial Insurance Agent."
      effectiveDate="19 Dec 2026"
      currentPath="/terms"
      toc={TOC}
    >
      <section id="service" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          The Service
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          Artificial Insurance Agent is a free policy digest for individuals and
          families in Singapore. It organises the insurance policies you add
          across insurers and explains, in plain English, what is covered, what
          is excluded, and when cover expires. Every answer cites the policy,
          section, and page.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          It is not an insurer, a broker, a financial adviser, or a comparison
          site.
        </p>
      </section>

      <section id="accounts" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Your Account
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          You need an account to add policies and use the digest. You do not
          need to provide your legal name or NRIC/FIN number to register — an
          email address and password (or Google sign-in) is enough, with an
          optional nickname for your own profile. Keep your sign-in details
          secure and enable two-factor authentication in Settings for stronger
          protection.
        </p>
      </section>

      <section id="your-part" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Your Part
        </h2>
        <ul className="max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-muted">
          <li>
            Add only policies that you hold or are authorised to manage (such as
            policies for your own children).
          </li>
          <li>
            Do not upload unredacted NRIC/FIN numbers or use the service to
            break the law, interfere with the platform, or access another
            household&apos;s account.
          </li>
          <li>
            Do not rely on a digest as a substitute for the full policy wording.
            The cited clause is the source of truth.
          </li>
        </ul>
      </section>

      <section id="answers" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Answers &amp; Citations
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          Answers are generated from the wording on file. A verdict can be
          Covered, Not Covered, or Unclear. If the wording is ambiguous, the
          answer says &ldquo;Unclear&rdquo; and shows the clause rather than
          guessing.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          Every answer carries the reminder: &ldquo;Based on your policy
          wording. The cited clause is the source of truth.&rdquo;
        </p>
      </section>

      <section id="not-advice" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Not Advice or Claims
        </h2>
        <ul className="max-w-[68ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-text-muted">
          <li>
            <strong className="font-semibold text-text">No advice.</strong> The
            service does not recommend policies, tell you what to buy, or
            promise that a future claim will be paid.
          </li>
          <li>
            <strong className="font-semibold text-text">
              No claims handling.
            </strong>{' '}
            It does not manage claims, contact insurers for you, or set claim
            deadlines.
          </li>
          <li>
            <strong className="font-semibold text-text">No selling.</strong> It
            does not earn commissions or recommend products.
          </li>
          <li>
            <strong className="font-semibold text-text">
              Isolated household access.
            </strong>{' '}
            Each account sees only its own policies and any child sub-profiles
            owned by that account.
          </li>
        </ul>
      </section>

      <section id="availability" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Availability
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          We work to keep the service available and accurate, but it may be
          interrupted for maintenance or updates. The service is free to use —
          there are no paid plans, trials, or card details required.
        </p>
      </section>

      <section id="ending" className="scroll-mt-6 space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-text">
          Ending Use
        </h2>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          You can stop using the service at any time and manage or delete your
          account data from Settings. We may suspend accounts that misuse the
          service or put it at risk.
        </p>
        <p className="max-w-[68ch] text-base leading-relaxed text-text-muted">
          If we make a material change to these terms, we will update the
          effective date on this page.
        </p>
      </section>
    </LegalPageLayout>
  );
}
