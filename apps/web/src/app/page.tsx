import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { LandingHeader } from '@/components/landing-header';
import { Badge } from '@/components/ui/badge';

const HERO_FACTS = [
  'Free to Use',
  'No Claims Handling',
  'No Sales Calls',
  'Your Policies Stay Private',
];

const HERO_VERDICTS = [
  {
    status: 'covered' as const,
    label: 'Covered',
    topic: 'Hospitalisation',
    copy: 'A planned hospital stay for surgery is covered, subject to the plan’s limits and waiting periods.',
    cite: 'HarbourShield Hospital Plan · Section 3.1 · p. 8',
  },
  {
    status: 'not-covered' as const,
    label: 'Not Covered',
    topic: 'Routine dental surgery',
    copy: 'Routine extractions and adult orthodontics are excluded unless an accident caused them.',
    cite: 'HarbourShield Hospital Plan · Section 4.2 · p. 12',
  },
  {
    status: 'unclear' as const,
    label: 'Unclear',
    topic: 'Severe disability wording',
    copy: 'When the wording does not settle the question, we say so and show you the clause.',
    cite: 'CareShield Life · Scheme terms · p. 4',
  },
];

const SPECIMEN_NOTES = [
  {
    title: 'The Verdict',
    copy: 'Lead with the answer: Covered, Not Covered, or Unclear.',
  },
  {
    title: 'The Exclusion',
    copy: 'What is not covered gets the same weight as what is.',
  },
  {
    title: 'The Source',
    copy: 'Policy, section, page. Open the clause and read it yourself.',
  },
];

const WHAT_IT_READS = [
  {
    badgeVariant: 'covered' as const,
    label: 'Covered',
    icon: CheckCircle2,
    title: 'What Your Policy Pays For',
    copy: 'Hospital stays, CareShield Life payouts, DPS cover for terminal illness — whichever policy you are asking about. Each answer says which one.',
  },
  {
    badgeVariant: 'not-covered' as const,
    label: 'Not Covered',
    icon: XCircle,
    title: 'What It Leaves Out',
    copy: 'Exclusions get the same weight as cover. If something is not covered, you see it first — not buried in a footnote.',
  },
  {
    badgeVariant: 'caution' as const,
    label: 'Waiting Period',
    icon: Clock,
    title: 'What Is Not Active Yet',
    copy: 'The gap between starting a policy and being able to use it, stated as a date instead of a vague “maybe”.',
  },
  {
    badgeVariant: 'info' as const,
    label: 'Expiry Date',
    icon: Clock,
    title: 'When It Ends',
    copy: 'The exact date and days remaining, with a warning inside 60 days so a renewal never arrives as a surprise.',
  },
];

const HOW_STEPS = [
  {
    title: 'Upload the Policy',
    copy: 'Add a PDF or a photo. Review the extracted details before anything is saved.',
  },
  {
    title: 'Ask Like a Person',
    copy: 'Type your question in ordinary words. The agent reads across the policies you have added.',
  },
  {
    title: 'Check the Clause',
    copy: 'Every answer names the policy, section, and page. Open the citation and read it yourself.',
  },
];

const INDEPENDENT_POINTS = [
  {
    term: 'Free to Use',
    description: 'No plans, trials, upgrade prompts, or card details.',
  },
  {
    term: 'No Claims Handling',
    description:
      'It explains your policy; it does not manage claims, contact insurers, or promise outcomes.',
  },
  {
    term: 'No Advice or Selling',
    description:
      'No product recommendations, no commissions, no sales calls. It reports what your wording says.',
  },
];

const PRIVACY_POINTS = [
  {
    title: 'Private by Default',
    copy: 'No shared access. Your policies stay under one account.',
  },
  {
    title: 'Delete Everything',
    copy: 'Remove your account, documents, and extracted details at any time.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Is This Insurance Advice?',
    answer:
      'No. It explains what your policy wording says. It does not recommend policies, tell you what to buy, or promise that a future claim will be paid. The cited clause is the source of truth.',
  },
  {
    question: 'Can It Read Policies From More Than One Insurer?',
    answer:
      'Yes. Add policies from different insurers and ask across all of them. Each answer names the policy it came from, so you always know which document is speaking.',
  },
  {
    question: 'What Does “Unclear” Mean?',
    answer:
      'The wording is ambiguous or does not directly answer the question. The agent says so, shows you the clause, and does not guess.',
  },
  {
    question: 'Can It Help Me Make a Claim?',
    answer:
      'No. Artificial Insurance Agent is a policy digest, not a claims service. It does not manage claims, contact insurers for you, or promise an outcome.',
  },
  {
    question: 'What Happens to My Documents?',
    answer:
      'Your policy documents are stored privately under your account with strict access controls. You can delete your documents and extracted details at any time.',
  },
  {
    question: 'Is It Free?',
    answer:
      'Yes. There are no plans, no trial countdown, and no card details. There is also nothing to sell you when you get an answer.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-text">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:font-semibold focus:text-on-primary"
      >
        Skip to Content
      </a>

      <LandingHeader />

      <main id="main">
        {/* Hero */}
        <section className="py-8 pb-12 lg:py-16 lg:pb-20" aria-labelledby="hero-title">
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <h1
              id="hero-title"
              className="text-[clamp(34px,8.4vw,92px)] font-semibold leading-[1.02] tracking-[-0.025em] text-text"
            >
              <span className="block text-balance">
                Read the{' '}
                <span className="underline decoration-primary decoration-[0.065em] underline-offset-[0.11em]">
                  Fine Print
                </span>
                .
              </span>{' '}
              <span className="block text-balance">Before You Need It.</span>
            </h1>

            <div className="mt-9 grid grid-cols-1 gap-9 lg:mt-11 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-start lg:gap-14">
              <div className="flex min-w-0 flex-col items-start gap-5">
                <p className="max-w-[43ch] text-xl leading-[1.48] tracking-[-0.01em] text-text">
                  Your policies are long, spread across insurers, and written to
                  protect the insurer. We read them for you — and tell you
                  plainly what you’re covered for.
                </p>
                <p className="max-w-[48ch] text-base leading-[1.6] text-text-muted">
                  Artificial Insurance Agent reads across every policy you hold.
                  Every answer leads with the verdict, shows the exclusion, and
                  cites the clause it came from.
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-x-[22px] gap-y-2 max-[479px]:w-full">
                  <Link
                    href="/signup"
                    className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-primary bg-primary px-[18px] py-3 text-base font-semibold leading-tight text-on-primary no-underline transition-colors duration-150 hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary max-[479px]:w-full"
                  >
                    <span>Read Your Policies</span>
                    <ArrowRight
                      className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                  <a
                    href="#sample"
                    className="group inline-flex min-h-11 items-center gap-2 text-base font-semibold text-primary underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>See How an Answer Reads</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <ul
                  aria-label="At a glance"
                  className="mt-3 grid w-full grid-cols-2 gap-x-6 gap-y-2.5 border-t border-border pt-[18px] text-sm leading-[1.45] text-text-muted"
                >
                  {HERO_FACTS.map((fact) => (
                    <li key={fact} className="flex items-start gap-2.5">
                      <span
                        className="mt-[7px] h-[5px] w-[5px] shrink-0 bg-primary"
                        aria-hidden="true"
                      />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <aside
                aria-label="What answers sound like"
                className="min-w-0 border-t-2 border-text pt-4"
              >
                <p className="mb-1 text-sm font-semibold text-text">
                  What Answers Sound Like
                </p>
                <ul>
                  {HERO_VERDICTS.map((item) => (
                    <li
                      key={item.topic}
                      className="flex flex-col gap-1.5 border-b border-border py-4 pb-[18px] last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        {item.status === 'covered' && (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold leading-[1.2] text-covered-text">
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-covered-edge"
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                        )}
                        {item.status === 'not-covered' && (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold leading-[1.2] text-not-covered-text">
                            <XCircle
                              className="h-4 w-4 shrink-0 text-not-covered-edge"
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                        )}
                        {item.status === 'unclear' && (
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold leading-[1.2] text-caution-text">
                            <HelpCircle
                              className="h-4 w-4 shrink-0 text-caution-edge"
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                        )}
                        <span className="text-base font-semibold leading-[1.3] text-text">
                          {item.topic}
                        </span>
                      </div>
                      <p className="max-w-[42ch] text-base leading-[1.5] text-text-muted">
                        {item.copy}
                      </p>
                      <p className="text-sm leading-[1.5] text-text-muted">
                        {item.cite}
                      </p>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        {/* Sample Answer (dark ink band) */}
        <section
          id="sample"
          aria-labelledby="sample-title"
          className="bg-[#11181F] py-14 text-[#F2F5F7] lg:py-[88px]"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <div className="mb-8 grid grid-cols-1 gap-3.5 md:mb-11 md:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] md:items-end md:gap-12">
              <h2
                id="sample-title"
                className="max-w-[15ch] text-[clamp(32px,5vw,48px)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#F2F5F7]"
              >
                A Straight Answer, Page Number Attached
              </h2>
              <p className="max-w-[44ch] text-base leading-[1.55] text-[#A9B4BE]">
                This is the whole product in one sheet: the verdict first, the
                exclusion beside it, and the clause you can check yourself.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.58fr)_minmax(0,0.72fr)] lg:items-start lg:gap-12">
              {/* Printed-matter specimen card: intentionally light in both themes */}
              <article
                aria-label="Sample coverage answer"
                className="flex min-w-0 flex-col gap-4 rounded-lg border border-[#DDE2E6] bg-[#FFFFFF] px-[18px] py-5 text-[#16212B] sm:gap-[18px] sm:px-[30px] sm:py-7"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#DDE2E6] pb-3.5">
                  <div className="inline-flex min-w-0 items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/logos/agent-icon-light.svg"
                      alt=""
                      width={18}
                      height={18}
                      className="block h-[18px] w-[18px] shrink-0"
                    />
                    <span className="whitespace-nowrap text-sm font-semibold text-[#4A5560]">
                      Coverage Answer
                    </span>
                  </div>
                  <span className="whitespace-nowrap rounded-full border border-[#0F5C63] px-2 py-[3px] text-xs font-semibold uppercase leading-[1.2] tracking-[0.06em] text-[#0F5C63]">
                    Sample
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-semibold leading-[1.3] text-[#4A5560]">
                    You Asked
                  </p>
                  <p className="max-w-[26ch] text-[clamp(20px,3.2vw,28px)] font-semibold leading-[1.25] tracking-[-0.02em] text-[#16212B]">
                    “I’m hospitalised for surgery. Is that covered?”
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="inline-flex min-h-7 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1E7A4C] bg-[#E7F4EC] px-2.5 py-1 text-xs font-semibold leading-[1.2] text-[#14573A]">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#1E7A4C]"
                      aria-hidden="true"
                    />
                    Covered
                  </span>
                  <span className="text-sm leading-[1.4] text-[#4A5560]">
                    Inpatient hospital stay for surgery
                  </span>
                </div>

                <p className="max-w-[50ch] text-base leading-[1.55] text-[#16212B]">
                  A planned hospital stay for surgery is covered, subject to the
                  plan’s limits, deductible, co-insurance, and waiting periods.
                </p>

                <div className="flex items-center gap-2.5 rounded-lg border border-[#8A949E] bg-[#FAFAF7] px-3 py-2.5 text-sm leading-[1.4] text-[#16212B]">
                  <FileText
                    className="h-[18px] w-[18px] shrink-0 text-[#4A5560]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold">
                      HarbourShield Hospital Plan
                    </strong>{' '}
                    · Section 3.1 · Page 8
                  </span>
                </div>

                <div
                  role="note"
                  className="flex items-start gap-2.5 rounded-lg border border-[#B42318] border-l-4 bg-[#FDECEA] px-3.5 py-3 text-sm leading-[1.5] text-[#8F1A10]"
                >
                  <AlertTriangle
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#B42318]"
                    aria-hidden="true"
                  />
                  <p>
                    <strong className="font-semibold">Also Not Covered:</strong>{' '}
                    routine dental surgery, cosmetic treatment, and pre-existing
                    conditions during the waiting period.
                  </p>
                </div>

                <p className="text-sm leading-[1.5] text-[#4A5560]">
                  Based on your policy wording. The cited clause is the source
                  of truth.
                </p>
              </article>

              <aside
                aria-label="How to read this answer"
                className="flex flex-col border-t border-[#F2F5F7]/30"
              >
                {SPECIMEN_NOTES.map((note) => (
                  <div
                    key={note.title}
                    className="flex flex-col gap-1 border-b border-[#F2F5F7]/20 py-4 pb-[18px] last:border-b-0"
                  >
                    <h3 className="text-base font-semibold leading-[1.35] tracking-normal text-[#F2F5F7]">
                      {note.title}
                    </h3>
                    <p className="max-w-[40ch] text-base leading-[1.5] text-[#A9B4BE]">
                      {note.copy}
                    </p>
                  </div>
                ))}
              </aside>
            </div>
          </div>
        </section>

        {/* What It Reads */}
        <section
          id="reads"
          aria-labelledby="reads-title"
          className="py-14 lg:py-[84px]"
        >
          <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-7 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.76fr)_minmax(0,1.24fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col gap-3.5">
              <h2
                id="reads-title"
                className="max-w-[12ch] text-[clamp(32px,4.8vw,46px)] font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-text"
              >
                The Answer Is in There — It Is Just Buried
              </h2>
              <p className="max-w-[46ch] text-base leading-[1.6] text-text-muted">
                Ask about one policy or all of them. The answer leads with the
                verdict, then explains it in one plain sentence — and names the
                policy, section, and page behind it.
              </p>
            </div>

            <dl className="border-t border-border-strong">
              {WHAT_IT_READS.map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 border-b border-border py-5 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-start sm:gap-6 sm:py-[22px]"
                  >
                    <dt className="flex items-start">
                      <Badge
                        variant={row.badgeVariant}
                        className="min-h-7 px-2.5 py-1 text-xs"
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {row.label}
                      </Badge>
                    </dt>
                    <dd className="flex min-w-0 flex-col gap-1.5">
                      <h3 className="text-xl font-semibold leading-[1.3] tracking-[-0.01em] text-text">
                        {row.title}
                      </h3>
                      <p className="max-w-[48ch] text-base leading-[1.55] text-text-muted">
                        {row.copy}
                      </p>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how"
          aria-labelledby="how-title"
          className="border-t border-border py-14 lg:py-[84px]"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <div className="mb-8 grid grid-cols-1 gap-3.5 md:mb-11 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-end md:gap-12">
              <h2
                id="how-title"
                className="max-w-[13ch] text-[clamp(32px,4.8vw,46px)] font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-text"
              >
                Paperwork In, Plain English Out
              </h2>
              <p className="max-w-[46ch] text-base leading-[1.55] text-text-muted">
                Built for two moments: a quick check when something changes, and
                a calm review when the year turns. No forms to decode. No jargon
                to look up.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-0 md:grid-cols-3 md:gap-9">
              {HOW_STEPS.map((step) => (
                <article
                  key={step.title}
                  className="border-t border-border-strong py-4 pb-[22px]"
                >
                  <h3 className="text-xl font-semibold leading-[1.3] tracking-[-0.01em] text-text">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[44ch] text-base leading-[1.55] text-text-muted">
                    {step.copy}
                  </p>
                </article>
              ))}
            </div>

            <p className="mt-9 flex max-w-[760px] items-start gap-3 border-t border-border pt-5 text-[clamp(20px,2.4vw,24px)] font-semibold leading-[1.35] tracking-[-0.015em] text-text">
              <HelpCircle
                className="mt-0.5 h-[22px] w-[22px] shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                “Unclear” is a valid answer. When the wording is ambiguous, the
                agent says so, shows you the clause, and does not guess.
              </span>
            </p>
          </div>
        </section>

        {/* Nothing to Sell */}
        <section
          id="independent"
          aria-labelledby="independent-title"
          className="border-t border-border-strong py-14 pb-16 lg:py-[88px] lg:pb-24"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <h2
              id="independent-title"
              className="text-[clamp(36px,8.6vw,90px)] font-semibold leading-[1.0] tracking-[-0.03em] text-text"
            >
              <span className="block text-balance">Nothing to Sell.</span>
              <span className="block text-balance text-primary">
                Everything to Show.
              </span>
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-border-strong pt-6 lg:mt-12 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:items-start lg:gap-16 lg:pt-[30px]">
              <p className="max-w-[40ch] text-xl leading-[1.5] tracking-[-0.01em] text-text">
                Artificial Insurance Agent is not an insurer, a broker, or a
                comparison site. It is a free policy digest: it reads the policy
                and tells you what it says.
              </p>

              <ul className="flex flex-col">
                {INDEPENDENT_POINTS.map((item) => (
                  <li
                    key={item.term}
                    className="grid grid-cols-1 gap-1 border-t border-border py-3.5 pb-4 first:border-t-0 first:pt-0 last:pb-0 min-[560px]:grid-cols-[158px_minmax(0,1fr)] min-[560px]:items-baseline min-[560px]:gap-5"
                  >
                    <strong className="text-base font-semibold leading-[1.5] text-text">
                      {item.term}
                    </strong>
                    <span className="max-w-[46ch] text-base leading-[1.5] text-text-muted">
                      {item.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section
          id="privacy"
          aria-labelledby="privacy-title"
          className="border-t border-border py-14 lg:py-[84px]"
        >
          <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-7 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col gap-3.5">
              <h2
                id="privacy-title"
                className="max-w-[14ch] text-[clamp(30px,4.4vw,42px)] font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-text"
              >
                Your Policies Are Nobody Else’s Business
              </h2>
              <p className="max-w-[44ch] text-base leading-[1.55] text-text-muted">
                Every policy is stored privately under your account with zero
                NRIC collection. You can delete everything at any time.
              </p>
            </div>

            <div className="border-t border-border-strong">
              {PRIVACY_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="grid grid-cols-1 gap-1 border-b border-border py-4 min-[560px]:grid-cols-[152px_minmax(0,1fr)] min-[560px]:items-baseline min-[560px]:gap-5 min-[560px]:pb-[18px]"
                >
                  <h3 className="text-base font-semibold leading-[1.45] tracking-normal text-text">
                    {point.title}
                  </h3>
                  <p className="max-w-[46ch] text-base leading-[1.5] text-text-muted">
                    {point.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="questions"
          aria-labelledby="faq-title"
          className="border-t border-border py-14 pb-16 lg:py-[84px] lg:pb-[88px]"
        >
          <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:items-start lg:gap-16">
            <div className="flex flex-col gap-3">
              <h2
                id="faq-title"
                className="max-w-[12ch] text-[clamp(30px,4.4vw,42px)] font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-text"
              >
                Before You Upload a Policy
              </h2>
              <p className="max-w-[44ch] text-base leading-[1.55] text-text-muted">
                The short version: it explains your wording, shows its source,
                and never sells you anything.
              </p>
            </div>

            <div className="border-t border-border-strong">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="group border-b border-border"
                >
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-base font-semibold leading-[1.4] text-text transition-colors duration-150 hover:text-primary [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl font-normal leading-none text-primary group-open:hidden"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 text-xl font-normal leading-none text-primary group-open:inline"
                    >
                      –
                    </span>
                  </summary>
                  <div className="max-w-[66ch] pb-[18px] text-base leading-[1.6] text-text-muted">
                    <p>{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA (dark band) */}
        <section
          aria-labelledby="closing-title"
          className="bg-[#11181F] text-[#F2F5F7]"
        >
          <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-7 px-5 py-14 pb-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16 lg:px-6 lg:py-[84px] lg:pb-[72px]">
            <div className="flex flex-col gap-4">
              <h2
                id="closing-title"
                className="max-w-[13ch] text-[clamp(40px,6.5vw,68px)] font-semibold leading-[1.04] tracking-[-0.025em] text-balance text-[#F2F5F7]"
              >
                The Answer Is Already in Your Policy
              </h2>
              <p className="max-w-[42ch] text-xl leading-[1.5] text-[#A9B4BE]">
                You just need someone to read it properly. Bring your first
                policy and ask the question you have been putting off.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 max-[479px]:w-full">
              <Link
                href="/signup"
                className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg border border-[#FFFFFF] bg-[#FFFFFF] px-[18px] py-3 text-base font-semibold leading-tight text-[#16212B] no-underline transition-colors duration-150 hover:border-[#E3F1F2] hover:bg-[#E3F1F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC2CB] max-[479px]:w-full"
              >
                <span>Read Your Policies</span>
                <ArrowRight
                  className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-[#F2F5F7] underline decoration-1 underline-offset-4 transition-colors duration-150 hover:text-[#5CC2CB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC2CB]"
              >
                Already Have an Account? Sign In
              </Link>
              <p className="text-sm leading-[1.5] text-[#A9B4BE]">
                Free to Use · Your Documents Stay Private
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#2A3540] bg-[#11181F] text-[#F2F5F7]">
        <div className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-x-6 gap-y-2.5 px-4 py-[22px] text-sm text-[#A9B4BE] sm:px-6">
          <a
            href="#main"
            className="inline-flex items-center gap-2.5 text-sm font-semibold leading-[1.35] text-[#F2F5F7] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC2CB] rounded-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logos/agent-icon-dark.svg"
              alt=""
              width={26}
              height={26}
              className="block h-[26px] w-[26px] shrink-0"
            />
            <span className="flex flex-col">
              Artificial Insurance Agent
              <small className="text-sm font-normal leading-[1.4] text-[#A9B4BE]">
                Know what you’re covered for.
              </small>
            </span>
          </a>

          <nav
            aria-label="Page sections"
            className="flex flex-wrap items-center gap-x-[18px]"
          >
            <a
              href="#sample"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              Sample Answer
            </a>
            <a
              href="#reads"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              What It Reads
            </a>
            <a
              href="#how"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              How It Works
            </a>
            <a
              href="#independent"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              Nothing to Sell
            </a>
            <a
              href="#privacy"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              Privacy
            </a>
            <a
              href="#questions"
              className="inline-flex min-h-11 items-center text-sm text-[#F2F5F7] no-underline hover:underline hover:underline-offset-[3px]"
            >
              Questions
            </a>
          </nav>

          <p className="max-w-[56ch] text-sm leading-[1.5]">
            A policy digest — not an insurer, broker, or claims service. The
            cited clause is the source of truth.
          </p>
          <p>© 2026 Artificial Insurance Agent</p>
        </div>
      </footer>
    </div>
  );
}
