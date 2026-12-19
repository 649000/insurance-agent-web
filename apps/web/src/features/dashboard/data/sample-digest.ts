import { formatSgDateLong } from '@insurance-agent/shared';

export interface SampleProfile {
  id: string;
  name: string;
  relation: 'You' | 'Child';
}

export interface SampleClause {
  label: string;
  title: string;
  ref: string;
  text: string;
}

export interface SamplePolicy {
  id: string;
  profileId: string;
  insurer: string;
  product: string;
  type: string;
  number: string;
  sumLabel: string;
  sumFormatted: string;
  premiumFormatted: string;
  expiry: string; // YYYY-MM-DD | 'lifelong' | 'age65'
  exclusionsTitle: string;
  exclusions: string[];
  notes: string;
}

export interface SampleAnswer {
  question: string;
  tone: 'covered' | 'not-covered' | 'caution';
  label: 'Covered' | 'Not Covered' | 'Unclear';
  reason: string;
  exclusionsTitle?: string;
  exclusions?: string[];
  citations: SampleClause[];
}

export const REVIEW_REFERENCE_DATE = new Date('2026-12-18T00:00:00Z');
export const REVIEW_DATE_LABEL = formatSgDateLong(REVIEW_REFERENCE_DATE);

export const SUGGESTED_QUESTIONS = [
  'Am I covered for dental?',
  'What does CareShield Life pay for?',
  'Does DPS cover terminal illness?',
  'What expires soon?',
];

export const SAMPLE_PROFILES: SampleProfile[] = [
  { id: 'self', name: 'Alice Tan', relation: 'You' },
  { id: 'child-lucas', name: 'Lucas Tan', relation: 'Child' },
];

export const SAMPLE_POLICIES: SamplePolicy[] = [
  {
    id: 'pol-life-aia',
    profileId: 'self',
    insurer: 'AIA',
    product: 'AIA Guaranteed Protect Plus III',
    type: 'Life Insurance',
    number: 'AIA-8842109',
    sumLabel: 'Sum Assured',
    sumFormatted: 'S$ 500,000',
    premiumFormatted: 'S$ 2,400.00 / yr',
    expiry: '2027-02-10',
    exclusionsTitle: 'Key exclusions (Policy Schedule, Section 4, Page 12)',
    exclusions: [
      'Pre-existing conditions not declared at application.',
      'Self-inflicted injury within the first 12 months of cover.',
    ],
    notes: 'Whole life protection plan with renewal review due within 60 days.',
  },
  {
    id: 'pol-health-ge',
    profileId: 'self',
    insurer: 'Great Eastern',
    product: 'GREAT SupremeHealth STANDARD & Rider',
    type: 'Health & Hospitalisation',
    number: 'GE-4419023',
    sumLabel: 'Claim Limit',
    sumFormatted: 'S$ 1,000,000',
    premiumFormatted: 'S$ 650.00 / yr',
    expiry: '2027-09-30',
    exclusionsTitle: 'Key exclusions (Policy Wording, Section 6.2, Page 18)',
    exclusions: [
      'Outpatient dental care and routine dental scaling unless required after an accident.',
      'Cosmetic surgery and non-medically necessary elective procedures.',
    ],
    notes: 'Integrated Shield Plan covering public hospital Class B1/A wards.',
  },
  {
    id: 'pol-csl-cpf',
    profileId: 'self',
    insurer: 'CPF Board / Singlife',
    product: 'CareShield Life',
    type: 'Disability Income',
    number: 'CSL-2020-5581',
    sumLabel: 'Monthly Payout',
    sumFormatted: 'S$ 662 / mo',
    premiumFormatted: 'Paid via MediSave',
    expiry: 'lifelong',
    exclusionsTitle: 'Eligibility conditions (Scheme Terms, Section 3, Page 5)',
    exclusions: [
      'Applies only when assessed as severely disabled (unable to perform at least 3 of 6 Activities of Daily Living).',
      'Does not pay out for temporary illness or partial disability under 3 ADLs.',
    ],
    notes: 'National long-term care scheme with lifelong coverage.',
  },
  {
    id: 'pol-pa-lucas',
    profileId: 'child-lucas',
    insurer: 'Prudential',
    product: 'PRUActive Protect (Junior)',
    type: 'Personal Accident',
    number: 'PRU-7712044',
    sumLabel: 'Sum Assured',
    sumFormatted: 'S$ 150,000',
    premiumFormatted: 'S$ 220.00 / yr',
    expiry: '2026-12-01',
    exclusionsTitle: 'Key exclusions (Benefit Schedule, Section 5, Page 9)',
    exclusions: [
      'Injuries sustained during organised competitive contact sports.',
      'Illness or medical treatment unrelated to an accidental event.',
    ],
    notes: 'Annual child personal accident policy that lapsed on 1 Dec 2026.',
  },
];

export type ExpiryStatus = 'active' | 'soon' | 'lapsed';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function isDatedExpiry(expiry: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(expiry);
}

export function getDaysRemaining(
  expiry: string,
  referenceDate: Date = REVIEW_REFERENCE_DATE,
): number | null {
  if (!isDatedExpiry(expiry)) return null;
  const target = new Date(`${expiry}T00:00:00Z`);
  return Math.round(
    (Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate()) -
      Date.UTC(
        referenceDate.getUTCFullYear(),
        referenceDate.getUTCMonth(),
        referenceDate.getUTCDate(),
      )) /
      MS_PER_DAY,
  );
}

export function getExpiryStatus(
  expiry: string,
  referenceDate: Date = REVIEW_REFERENCE_DATE,
): ExpiryStatus {
  const days = getDaysRemaining(expiry, referenceDate);
  if (days === null) return 'active';
  if (days < 0) return 'lapsed';
  if (days <= 60) return 'soon';
  return 'active';
}

export function getProfileById(profileId: string): SampleProfile | null {
  return SAMPLE_PROFILES.find((p) => p.id === profileId) ?? null;
}

export function getScopedPolicies(profileFilter: string): SamplePolicy[] {
  const list =
    profileFilter === 'all'
      ? SAMPLE_POLICIES
      : SAMPLE_POLICIES.filter((p) => p.profileId === profileFilter);

  return [...list].sort((a, b) => {
    const aKey = isDatedExpiry(a.expiry)
      ? a.expiry
      : a.expiry === 'age65'
        ? '9999-12-30'
        : '9999-12-31';
    const bKey = isDatedExpiry(b.expiry)
      ? b.expiry
      : b.expiry === 'age65'
        ? '9999-12-30'
        : '9999-12-31';
    return aKey < bKey ? -1 : aKey > bKey ? 1 : 0;
  });
}

export function buildSampleAnswer(
  question: string,
  profileFilter: string,
): SampleAnswer {
  const cleanQuestion = question.trim();
  const low = cleanQuestion.toLowerCase();
  const policies = getScopedPolicies(profileFilter);

  const healthPolicy = policies.find((p) => p.type.includes('Health'));
  const careShield = policies.find((p) =>
    p.product.toLowerCase().includes('careshield'),
  );
  const expiringOrLapsed = policies.filter(
    (p) => getExpiryStatus(p.expiry) !== 'active',
  );

  if (low.includes('dental') || low.includes('dentist')) {
    if (!healthPolicy) {
      return {
        question: cleanQuestion,
        tone: 'caution',
        label: 'Unclear',
        reason:
          'There is no hospitalisation policy for the selected profile in this sample digest, so dental cover cannot be confirmed from the documents on file.',
        citations: policies.slice(0, 1).map((p) => ({
          label: `${p.product} · Policy wording · p. 1`,
          title: p.product,
          ref: 'Policy wording · p. 1',
          text: 'Sample wording shown for illustration; it is not a real policy document.',
        })),
      };
    }

    return {
      question: cleanQuestion,
      tone: 'not-covered',
      label: 'Not Covered',
      reason:
        'Routine and outpatient dental treatment is excluded under the hospitalisation plan on file. Dental work is only considered if medically required after an accidental injury.',
      exclusionsTitle: healthPolicy.exclusionsTitle,
      exclusions: healthPolicy.exclusions,
      citations: [
        {
          label: `${healthPolicy.product} · Section 6.2 · p. 18`,
          title: healthPolicy.product,
          ref: 'Section 6.2 · General Exclusions · p. 18',
          text: 'Outpatient dental treatment, scaling, polishing, dentures, and orthodontic care are excluded unless directly resulting from an accidental injury requiring hospitalisation.',
        },
      ],
    };
  }

  if (low.includes('careshield') || low.includes('disability')) {
    if (!careShield) {
      return {
        question: cleanQuestion,
        tone: 'caution',
        label: 'Unclear',
        reason:
          'CareShield Life is not listed under the selected profile in this sample digest. Switch to All Profiles or Alice Tan to inspect it.',
        citations: [],
      };
    }

    return {
      question: cleanQuestion,
      tone: 'covered',
      label: 'Covered',
      reason:
        'CareShield Life pays monthly cash payouts (currently S$ 662 / mo in this sample) for as long as the insured remains severely disabled and unable to perform at least 3 of 6 Activities of Daily Living.',
      exclusionsTitle: careShield.exclusionsTitle,
      exclusions: careShield.exclusions,
      citations: [
        {
          label: `${careShield.product} · Section 3 · p. 5`,
          title: careShield.product,
          ref: 'Section 3 · Severe Disability Criteria · p. 5',
          text: 'Monthly payouts commence upon certification of severe disability, defined as the inability to perform at least 3 of 6 Activities of Daily Living: washing, dressing, feeding, toileting, walking or moving around, and transferring.',
        },
      ],
    };
  }

  if (low.includes('expire') || low.includes('lapse') || low.includes('soon')) {
    if (expiringOrLapsed.length === 0) {
      return {
        question: cleanQuestion,
        tone: 'covered',
        label: 'Covered',
        reason:
          'No policies for the selected profile are lapsed or expiring within the next 60 days.',
        citations: [],
      };
    }

    return {
      question: cleanQuestion,
      tone: 'caution',
      label: 'Unclear',
      reason: `There ${expiringOrLapsed.length === 1 ? 'is 1 policy' : `are ${expiringOrLapsed.length} policies`} in Expiry Watch: ${expiringOrLapsed.map((p) => `${p.product} (${isDatedExpiry(p.expiry) ? formatSgDateLong(p.expiry) : p.expiry})`).join(', ')}. Review renewal terms carefully before lapse.`,
      citations: expiringOrLapsed.map((p) => ({
        label: `${p.product} · Schedule · p. 1`,
        title: p.product,
        ref: 'Policy Schedule · Period of Cover · p. 1',
        text: `Sample policy ${p.number} has a recorded expiry or review date of ${formatSgDateLong(p.expiry)}.`,
      })),
    };
  }

  return {
    question: cleanQuestion,
    tone: 'caution',
    label: 'Unclear',
    reason:
      'This sample digest cannot confirm that question from the wording currently on file. We never guess coverage — try asking about dental, CareShield Life, or policies expiring soon.',
    citations: policies.slice(0, 1).map((p) => ({
      label: `${p.product} · Policy wording · p. 1`,
      title: p.product,
      ref: 'Policy wording · p. 1',
      text: 'Sample wording shown for illustration; it is not a real policy document.',
    })),
  };
}
