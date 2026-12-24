import { FormEvent, ReactNode, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Copy01Icon,
  Loading03Icon,
  Tick01Icon,
} from '@hugeicons/core-free-icons';
import { api, type ApiResponse } from '../lib/api';
import ServiceSelect from '../components/ServiceSelect';
import StarFilled from '../components/StarFilled';
import { BusinessBadge, PremiumBadge, VerifiedBadge } from '../components/VerifiedBadge';

const LOGO_DARK =
  'https://res.cloudinary.com/dujux4xcs/image/upload/v1743514302/Group_21_zddu9f.svg';
const LOGO_WHITE =
  'https://res.cloudinary.com/dujux4xcs/image/upload/v1743598694/Group_21_1_j2gixb.svg';

const BRAND = '#019B5F';

type AccountType = 'customer' | 'professional' | 'business';
type TabKey = 'why' | 'how' | 'verification' | 'faq';

/* ------------------------------------------------------------------ */
/* Nigeria tile map                                                    */
/* ------------------------------------------------------------------ */

/**
 * All 36 states plus the FCT, laid out as a tile map: each state is one
 * square placed close to where it sits on the real map (north at the top,
 * Lagos in the south west corner). [code, name, column, row]
 */
const STATES: [string, string, number, number][] = [
  ['SO', 'Sokoto', 1, 0], ['ZA', 'Zamfara', 2, 0], ['KT', 'Katsina', 3, 0], ['KN', 'Kano', 4, 0],
  ['JI', 'Jigawa', 5, 0], ['YO', 'Yobe', 6, 0], ['BO', 'Borno', 7, 0],
  ['KE', 'Kebbi', 1, 1], ['NI', 'Niger', 2, 1], ['KD', 'Kaduna', 3, 1], ['BA', 'Bauchi', 4, 1],
  ['GO', 'Gombe', 5, 1], ['AD', 'Adamawa', 6, 1],
  ['OY', 'Oyo', 0, 2], ['KW', 'Kwara', 1, 2], ['FC', 'FCT, Abuja', 2, 2], ['NA', 'Nasarawa', 3, 2],
  ['PL', 'Plateau', 4, 2], ['TA', 'Taraba', 5, 2],
  ['OG', 'Ogun', 0, 3], ['OS', 'Osun', 1, 3], ['EK', 'Ekiti', 2, 3], ['KO', 'Kogi', 3, 3], ['BE', 'Benue', 4, 3],
  ['LA', 'Lagos', 0, 4], ['ON', 'Ondo', 1, 4], ['ED', 'Edo', 2, 4], ['EN', 'Enugu', 3, 4],
  ['EB', 'Ebonyi', 4, 4], ['CR', 'Cross River', 5, 4],
  ['DE', 'Delta', 1, 5], ['AN', 'Anambra', 2, 5], ['IM', 'Imo', 3, 5], ['AB', 'Abia', 4, 5], ['AK', 'Akwa Ibom', 5, 5],
  ['BY', 'Bayelsa', 2, 6], ['RI', 'Rivers', 3, 6],
];

const STATE_NAMES = STATES.map(([, name]) => name).sort((a, b) => a.localeCompare(b));
/** Where SurePlug opens first. Every other state can still join now. */
const FIRST_STATES = ['Lagos', 'FCT, Abuja'];
const isFirstState = (name: string) => FIRST_STATES.includes(name);

function NigeriaMap({
  selected,
  onPick,
  tone,
  disabled,
}: {
  selected: string;
  onPick: (name: string) => void;
  tone: 'dark' | 'light';
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState('');
  const dark = tone === 'dark';
  const focus = hovered || selected || 'Lagos and Abuja';
  const caption =
    focus === 'Lagos and Abuja' || isFirstState(focus)
      ? selected
        ? 'Opening first'
        : 'Opening first · tap your state'
      : focus === selected
        ? 'Your state · on the list'
        : 'On the list';

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p aria-live="polite" className={`text-[13px] font-semibold ${dark ? 'text-white' : 'text-neutral-950'}`}>
          {focus}
          <span className={`ml-2 font-normal ${dark ? 'text-white/50' : 'text-neutral-500'}`}>{caption}</span>
        </p>
      </div>
      <div
        role="group"
        aria-label="Pick your state"
        className="mt-3 grid grid-cols-8 gap-[5px]"
        onMouseLeave={() => setHovered('')}
      >
        {STATES.map(([code, name, col, row]) => {
          const isFirst = isFirstState(name);
          const isMine = name === selected;
          const base = dark
            ? 'bg-white/[0.06] text-white/45 hover:bg-white/[0.14] hover:text-white'
            : 'bg-black/[0.045] text-neutral-500 hover:bg-black/[0.09] hover:text-neutral-900';
          const mine = dark ? 'bg-white text-forest' : 'bg-neutral-950 text-white';
          return (
            <button
              key={code}
              type="button"
              title={name}
              aria-label={`${name}${isFirst ? ', opening first' : ''}`}
              aria-pressed={isMine}
              disabled={disabled}
              onMouseEnter={() => setHovered(name)}
              onFocus={() => setHovered(name)}
              onBlur={() => setHovered('')}
              onClick={() => onPick(name)}
              style={{ gridColumn: col + 1, gridRow: row + 1 }}
              className={`relative flex aspect-square items-center justify-center rounded-[7px] font-mono text-[10px] font-medium tracking-wide transition-all duration-200 disabled:cursor-default ${
                isMine ? `${mine} scale-[1.06]` : isFirst ? 'bg-[#019B5F] text-white' : base
              }`}
            >
              {isFirst && !isMine && (
                <span
                  className="absolute inset-0 animate-ping rounded-[7px] bg-[#019B5F]/50 [animation-duration:2.4s] motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <span className="relative">{code}</span>
            </button>
          );
        })}
      </div>
      <div className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] ${dark ? 'text-white/50' : 'text-neutral-500'}`}>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px] bg-[#019B5F]" aria-hidden="true" />
          Opening first
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-[2px] ${dark ? 'bg-white' : 'bg-neutral-950'}`} aria-hidden="true" />
          Your state
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const contrasts = [
  { pain: 'Unreliable referrals', fix: 'Profiles you can check before you call' },
  { pain: 'No clear proof of experience', fix: 'Work history and customer ratings on the profile' },
  { pain: 'Hard to verify who you are hiring', fix: 'Email, Premium and Business verification' },
  { pain: 'Good professionals are hard to find', fix: 'Search by the service you need and your location' },
];

const steps = [
  { num: '01', title: 'Search', body: 'Find the service you need.' },
  { num: '02', title: 'Discover', body: 'Browse relevant professionals.' },
  { num: '03', title: 'Verify', body: 'Review their profile, credentials and work history.' },
  { num: '04', title: 'Connect', body: 'Contact the professional directly.' },
];

const verificationPoints = [
  {
    icon: <VerifiedBadge size={20} />,
    title: 'Email confirmation',
    body: 'Accounts are verified before professionals can offer services.',
  },
  {
    icon: <PremiumBadge size={20} />,
    title: 'Premium badge',
    body: 'Providers can earn a SurePlug premium badge on trusted, active listings.',
  },
  {
    icon: <BusinessBadge size={20} />,
    title: 'Business documents',
    body: 'Businesses submit registration documents for a Business verified badge.',
  },
  {
    icon: <StarFilled size={18} color="#1a2e26" />,
    title: 'Customer feedback',
    body: 'Ratings and reviews from real bookings show reputation before you connect.',
  },
];

const faqs = [
  {
    q: 'What is SurePlug?',
    a: 'SurePlug helps you discover, verify and connect with reliable local professionals. It is built around trust, so you can know more about who you are hiring.',
  },
  {
    q: 'When are you launching?',
    a: 'We are in early access. Join the waitlist and we will email you as soon as SurePlug opens in your state.',
  },
  {
    q: 'I am not in Lagos or Abuja. Can I still join?',
    a: 'Yes. Anyone in any of the 36 states or the FCT can join today. Lagos and Abuja open first, and the waitlist helps us decide which states come next.',
  },
  {
    q: 'Who can join?',
    a: 'Customers looking for help, individual professionals, and businesses can all join the waitlist.',
  },
  {
    q: 'How will verification work?',
    a: 'Professionals confirm their email before listing. They can earn a Premium badge, and businesses can submit registration documents for a Business verified badge. Customer ratings add another layer of reputation.',
  },
  {
    q: 'Is SurePlug free?',
    a: 'Joining the waitlist is free. Customers can find and book professionals. Professionals can create profiles; Premium and Business verification have their own fees when you choose them.',
  },
  {
    q: 'How do I become a professional on SurePlug?',
    a: 'Join as a Professional or Business for priority onboarding. After launch, create an account, verify your email, set up your profile, and optionally apply for Premium or Business verification.',
  },
];

const tabs: { key: TabKey; num: string; label: string; hint: string }[] = [
  { key: 'why', num: '01', label: 'Why SurePlug', hint: 'What changes for you' },
  { key: 'how', num: '02', label: 'How it works', hint: 'Four steps from need to trust' },
  { key: 'verification', num: '03', label: 'Verification', hint: 'Who gets the badge' },
  { key: 'faq', num: '04', label: 'FAQ', hint: 'Straight answers' },
];

const accountOptions = [
  { value: 'customer', label: 'Customer' },
  { value: 'professional', label: 'Professional' },
  { value: 'business', label: 'Business' },
] as const;

/** What the person gets, reframed around who is filling the form. */
const perks: Record<AccountType | 'none', { lead: string; points: string[] }> = {
  none: {
    lead: 'Everyone on the list gets',
    points: ['Early access when we open in your state', 'A discount code as soon as you join', 'One email at launch, nothing else'],
  },
  customer: {
    lead: 'Know who you are hiring',
    points: ['Compare profiles side by side', 'See verification badges before you connect', 'Read ratings from real bookings'],
  },
  professional: {
    lead: 'Get discovered with credibility',
    points: ['Priority onboarding at launch', 'A profile that shows your work history', 'Premium and Business verification'],
  },
  business: {
    lead: 'Get discovered with credibility',
    points: ['Priority onboarding at launch', 'A profile that shows your work history', 'A Business verified badge with your documents'],
  },
};

const serviceCopy: Record<AccountType | 'none', { label: string; placeholder: string }> = {
  none: { label: 'Service interest', placeholder: 'Search or type yours' },
  customer: { label: 'Service you need', placeholder: 'Search or type yours' },
  professional: { label: 'Service you offer', placeholder: 'Search or type yours' },
  business: { label: 'Service you offer', placeholder: 'Search or type yours' },
};

const submitLabels: Record<AccountType | 'none', string> = {
  none: 'Get early access',
  customer: 'Join as a customer',
  professional: 'Join as a professional',
  business: 'Join as a business',
};

/* ------------------------------------------------------------------ */
/* Form helpers                                                        */
/* ------------------------------------------------------------------ */

type FieldKey = 'accountType' | 'name' | 'email' | 'location' | 'service';
type FieldErrors = Partial<Record<FieldKey, string>>;

/** Order matters: the first invalid field is the one we focus on submit. */
const fieldOrder: FieldKey[] = ['accountType', 'name', 'email', 'location', 'service'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const labelClass = 'mb-1.5 block text-[12.5px] font-medium text-neutral-600';

function fieldClass(invalid?: boolean, muted?: boolean) {
  return `h-12 w-full appearance-none rounded-xl border bg-neutral-50 px-3.5 text-[15px] outline-none transition-colors placeholder:text-neutral-400 focus:bg-white [-webkit-text-size-adjust:100%] ${
    muted ? 'text-neutral-400' : 'text-neutral-900'
  } ${invalid ? 'border-red-300 focus:border-red-500' : 'border-neutral-200 focus:border-[#019B5F]'}`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-red-600">
      <HugeiconsIcon icon={AlertCircleIcon} size={13} color="currentColor" strokeWidth={2} className="mt-[2px] shrink-0" />
      {message}
    </p>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Details panels                                                      */
/* ------------------------------------------------------------------ */

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-black/[0.07]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full items-center justify-between gap-6 py-4 text-left"
      >
        <span className={`text-[15px] font-medium transition-colors ${open ? 'text-neutral-950' : 'text-neutral-700 group-hover:text-neutral-950'}`}>
          {question}
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={16}
          color="currentColor"
          strokeWidth={1.8}
          className={`shrink-0 transition-transform duration-300 ${open ? 'rotate-180 text-neutral-900' : 'text-neutral-400'}`}
        />
      </button>
      <div id={panelId} className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="max-w-xl pb-5 text-[14.5px] leading-relaxed text-neutral-500">{answer}</p>
        </div>
      </div>
    </div>
  );
}

function DetailPanel({ tab }: { tab: TabKey }) {
  if (tab === 'why') {
    return (
      <div>
        <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-[2rem]">
          Finding the right person shouldn&apos;t feel like gambling.
        </h3>
        <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
          {contrasts.map((row) => (
            <li key={row.pain} className="border-t border-black/[0.07] py-5">
              <p className="text-[13px] text-neutral-400 line-through decoration-neutral-300">{row.pain}</p>
              <p className="mt-2 flex items-start gap-2.5 text-[15.5px] font-medium leading-snug text-neutral-900">
                <HugeiconsIcon icon={Tick01Icon} size={16} color={BRAND} strokeWidth={2.4} className="mt-[2px] shrink-0" />
                {row.fix}
              </p>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (tab === 'how') {
    return (
      <div>
        <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-[2rem]">
          Four steps from need to trust.
        </h3>
        <ol className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.num} className="relative pt-6">
              {/* One route that fills a little more with each step */}
              <span className="absolute left-0 right-0 top-0 h-[3px] overflow-hidden rounded-full bg-black/[0.07]" aria-hidden="true">
                <span className="block h-full rounded-full bg-[#019B5F]" style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
              </span>
              <p className="font-mono text-[11px] tracking-[0.1em] text-neutral-400">{step.num}</p>
              <p className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-neutral-950">{step.title}</p>
              <p className="mt-1.5 pb-4 text-[14px] leading-relaxed text-neutral-500">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (tab === 'verification') {
    return (
      <div>
        <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-[2rem]">
          Not everyone gets the SurePlug badge.
        </h3>
        <p className="mt-3 text-[15px] text-neutral-500">We only show signals we actually support today.</p>
        <ul className="mt-7 grid gap-x-10 sm:grid-cols-2">
          {verificationPoints.map((point) => (
            <li key={point.title} className="flex gap-3.5 border-t border-black/[0.07] py-5">
              <span className="mt-[1px] inline-flex h-6 w-6 shrink-0 items-center justify-center">{point.icon}</span>
              <div>
                <p className="text-[15px] font-semibold text-neutral-900">{point.title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-neutral-500">{point.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-neutral-950 sm:text-[2rem]">
        Frequently asked questions
      </h3>
      <div className="mt-5 border-t border-black/[0.07]">
        {faqs.map((item) => (
          <FaqItem key={item.q} question={item.q} answer={item.a} />
        ))}
      </div>
      <Link
        to="/contact"
        className="group mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-neutral-500 transition-colors hover:text-neutral-900"
      >
        Still have a question?
        <HugeiconsIcon icon={ArrowRight01Icon} size={14} color="currentColor" strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Waitlist = () => {
  const [accountType, setAccountType] = useState<AccountType | ''>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [service, setService] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [joined, setJoined] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState<TabKey>('why');
  const tabsId = useId();

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.backgroundColor;
    const prevBody = body.style.backgroundColor;
    html.style.backgroundColor = '#ffffff';
    body.style.backgroundColor = '#ffffff';
    return () => {
      html.style.backgroundColor = prevHtml;
      body.style.backgroundColor = prevBody;
    };
  }, []);

  const tone = accountType || 'none';
  const opensFirst = isFirstState(location);

  const clearError = (field: FieldKey) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const pickState = (stateName: string) => {
    setLocation(stateName);
    clearError('location');
  };

  /** Map taps on phones: set the state, then bring the form back into view. */
  const pickStateFromMap = (stateName: string) => {
    pickState(stateName);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      document.getElementById('waitlist-location')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!accountType) next.accountType = 'Tell us how you are joining.';
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email address does not look right.';
    if (!location) next.location = 'Pick your state.';
    if (!service) next.service = 'Pick a service or type your own.';
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    const found = validate();
    setErrors(found);
    const firstInvalid = fieldOrder.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(`waitlist-${firstInvalid}`)?.focus();
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<ApiResponse<{ discountCode?: string }>>('/waitlist', {
        name: name.trim(),
        email: email.trim(),
        accountType,
        location,
        service,
      });
      setDiscountCode(res.data?.discountCode ?? 'EARLYACCESS');
      setJoined(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not join the waitlist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!discountCode) return;
    try {
      await navigator.clipboard.writeText(discountCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const statusPill = (dark: boolean) => (
    <p className={`flex items-center gap-2 text-[12.5px] font-medium ${dark ? 'text-white/70' : 'text-neutral-500'}`}>
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2DDA89] opacity-50 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2DDA89]" />
      </span>
      Early access open
    </p>
  );

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-white text-neutral-900 antialiased selection:bg-[#019B5F]/15">
      {/* ============================ First screen ============================ */}
      <div className="lg:grid lg:min-h-[100dvh] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-3 lg:p-3">
        {/* Brand panel */}
        <section className="relative isolate flex flex-col overflow-hidden bg-forest px-5 pb-32 pt-5 text-white sm:px-8 lg:rounded-[28px] lg:p-10 xl:p-12">
          {/* A quiet light source, top right */}
          <div
            className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full opacity-60"
            style={{ background: 'radial-gradient(closest-side, rgba(1,155,95,0.35), transparent)' }}
            aria-hidden="true"
          />

          <div className="flex items-center justify-between">
            <Link to="/" className="shrink-0">
              <img src={LOGO_WHITE} alt="SurePlug" className="h-[22px] w-auto" />
            </Link>
            <div className="lg:hidden">{statusPill(true)}</div>
          </div>

          <div className="deck-rise mt-9 lg:my-auto lg:py-10">
            <p className="text-[12.5px] font-medium text-white/55">
              Opening in Lagos and Abuja first · Join from any state in Nigeria
            </p>
            <h1 className="mt-4 max-w-[16ch] text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-[3.25rem] lg:max-w-[18ch] lg:text-[2.9rem] 2xl:text-[3.75rem]">
              Find skilled professionals <span className="text-white/40">you can actually trust.</span>
            </h1>
            <p className="mt-5 max-w-[44ch] text-[15.5px] leading-relaxed text-white/65 sm:text-base">
              SurePlug helps you discover, verify and connect with reliable local professionals for the jobs that matter. Stop asking, &ldquo;Who knows a good one?&rdquo;
            </p>
          </div>

          {/* Desktop: the map lives in the panel */}
          <div className="mt-9 hidden items-end justify-between gap-10 border-t border-white/10 pt-7 lg:flex">
            <dl className="max-w-[230px] space-y-4">
              {[
                ['Free to join', 'Customers, professionals and businesses'],
                ['36 states and the FCT', 'Lagos and Abuja open first, sign-ups decide what follows'],
                ['A discount code', 'Shown the moment you join'],
              ].map(([title, body]) => (
                <div key={title}>
                  <dt className="text-[14px] font-semibold text-white">{title}</dt>
                  <dd className="mt-0.5 text-[13px] leading-snug text-white/50">{body}</dd>
                </div>
              ))}
            </dl>
            <div className="w-[268px] shrink-0 2xl:w-[320px]">
              <NigeriaMap tone="dark" selected={location} onPick={pickStateFromMap} disabled={joined} />
            </div>
          </div>
        </section>

        {/* Form side */}
        <section
          id="join"
          aria-label="Join the waitlist"
          className="relative z-10 -mt-24 px-4 sm:px-8 lg:mt-0 lg:flex lg:flex-col lg:px-8 xl:px-14"
        >
          <div className="hidden justify-end pt-4 lg:flex">{statusPill(false)}</div>

          <div className="mx-auto w-full max-w-[520px] rounded-[24px] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_60px_-20px_rgba(15,31,26,0.25)] sm:p-7 lg:my-auto lg:max-w-[440px] lg:rounded-none lg:p-0 lg:shadow-none">
            {joined ? (
              <div className="deck-rise py-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#019B5F]/10 text-[#019B5F]">
                  <HugeiconsIcon icon={Tick01Icon} size={22} color="currentColor" strokeWidth={2.6} />
                </span>
                <div className="mt-6">
                  <h2 className="text-[1.85rem] font-semibold leading-tight tracking-[-0.035em] text-neutral-950">
                    You&apos;re on the list{name ? `, ${name.trim().split(' ')[0]}` : ''}.
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-neutral-500">
                    {opensFirst
                      ? `${location === 'Lagos' ? 'Lagos' : 'Abuja'} opens first, so you will be among the first in. `
                      : `${location} is on the list. We'll tell you the moment SurePlug reaches you. `}
                    Watch <span className="font-medium text-neutral-900">{email}</span>.
                  </p>
                </div>

                {discountCode && (
                  /* Perforated ticket: the keepsake for joining */
                  <div className="relative mt-8 rounded-2xl bg-forest p-5 text-white">
                    <span className="absolute -left-2.5 top-[58%] h-5 w-5 rounded-full bg-white" aria-hidden="true" />
                    <span className="absolute -right-2.5 top-[58%] h-5 w-5 rounded-full bg-white" aria-hidden="true" />
                    <p className="text-[12px] font-medium text-white/55">Your early-access code</p>
                    <div className="mt-2 flex items-center justify-between gap-3 border-b border-dashed border-white/20 pb-5">
                      <code className="font-mono text-[1.35rem] font-semibold tracking-[0.1em]">{discountCode}</code>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/20"
                      >
                        <HugeiconsIcon icon={copied ? Tick01Icon : Copy01Icon} size={13} color="currentColor" strokeWidth={2} />
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="pt-5 text-[13px] leading-relaxed text-white/60">
                      Use this on your first Premium subscription for early-access pricing.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h2 className="text-[1.5rem] font-semibold tracking-[-0.035em] text-neutral-950 lg:text-[1.75rem]">
                  Get early access
                </h2>
                <p className="mt-1 text-[14px] text-neutral-500">Free, and it takes under a minute.</p>

                <fieldset className="mt-6">
                  <legend className={labelClass}>I am joining as</legend>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1">
                    {accountOptions.map((option) => {
                      const active = accountType === option.value;
                      return (
                        <label key={option.value} className="cursor-pointer">
                          <input
                            type="radio"
                            name="accountType"
                            id={option.value === 'customer' ? 'waitlist-accountType' : undefined}
                            value={option.value}
                            checked={active}
                            onChange={() => {
                              setAccountType(option.value);
                              clearError('accountType');
                            }}
                            className="peer sr-only"
                          />
                          <span
                            className={`block rounded-[9px] py-2.5 text-center text-[13.5px] font-medium transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#019B5F] ${
                              active
                                ? 'bg-white text-neutral-950 shadow-[0_1px_3px_rgba(0,0,0,0.12)]'
                                : 'text-neutral-500 hover:text-neutral-900'
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <FieldError id="waitlist-accountType-error" message={errors.accountType} />
                </fieldset>

                {/* What they get, reshaped by the choice above */}
                <div key={tone} className="deck-rise mt-4 rounded-xl bg-[#019B5F]/[0.06] px-4 py-3.5">
                  <p className="text-[12.5px] font-semibold text-[#017a4c]">{perks[tone].lead}</p>
                  <ul className="mt-2 space-y-1.5">
                    {perks[tone].points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-[13px] leading-snug text-neutral-700">
                        <HugeiconsIcon icon={Tick01Icon} size={13} color={BRAND} strokeWidth={2.6} className="mt-[2px] shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="waitlist-name">Full name</Label>
                    <input
                      id="waitlist-name"
                      type="text"
                      autoComplete="name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'waitlist-name-error' : undefined}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearError('name');
                      }}
                      placeholder="Ada Okafor"
                      className={fieldClass(!!errors.name)}
                    />
                    <FieldError id="waitlist-name-error" message={errors.name} />
                  </div>

                  <div>
                    <Label htmlFor="waitlist-email">Email</Label>
                    <input
                      id="waitlist-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'waitlist-email-error' : undefined}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearError('email');
                      }}
                      placeholder="you@email.com"
                      className={fieldClass(!!errors.email)}
                    />
                    <FieldError id="waitlist-email-error" message={errors.email} />
                  </div>

                  <div>
                    <Label htmlFor="waitlist-location">State</Label>
                    <div className="relative">
                      <select
                        id="waitlist-location"
                        aria-invalid={!!errors.location}
                        aria-describedby={errors.location ? 'waitlist-location-error' : undefined}
                        value={location}
                        onChange={(e) => pickState(e.target.value)}
                        className={`${fieldClass(!!errors.location, !location)} pr-10`}
                      >
                        <option value="" disabled>
                          Select your state
                        </option>
                        {STATE_NAMES.map((stateName) => (
                          <option key={stateName} value={stateName} className="text-neutral-900">
                            {stateName}
                          </option>
                        ))}
                      </select>
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={18}
                        color="currentColor"
                        strokeWidth={2}
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                      />
                    </div>
                    <FieldError id="waitlist-location-error" message={errors.location} />
                  </div>

                  <div>
                    <Label htmlFor="waitlist-service">{serviceCopy[tone].label}</Label>
                    <div
                      className={`rounded-xl border bg-neutral-50 transition-colors focus-within:bg-white ${
                        errors.service
                          ? 'border-red-300 focus-within:border-red-500'
                          : 'border-neutral-200 focus-within:border-[#019B5F]'
                      }`}
                    >
                      <ServiceSelect
                        value={service}
                        onChange={(value) => {
                          setService(value);
                          clearError('service');
                        }}
                        placeholder={serviceCopy[tone].placeholder}
                        inputClassName="h-[46px] min-w-0 flex-1 appearance-none bg-transparent px-3.5 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400 [-webkit-text-size-adjust:100%]"
                      />
                    </div>
                    <FieldError id="waitlist-service-error" message={errors.service} />
                  </div>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-snug text-red-700"
                  >
                    <HugeiconsIcon icon={AlertCircleIcon} size={14} color="currentColor" strokeWidth={2} className="mt-[2px] shrink-0" />
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="group mt-6 inline-flex h-14 w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-forest text-[15.5px] font-semibold text-white transition-colors hover:bg-forest-dark disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <HugeiconsIcon icon={Loading03Icon} size={16} color="currentColor" strokeWidth={2.4} className="animate-spin" />
                      Joining...
                    </>
                  ) : (
                    <>
                      {submitLabels[tone]}
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        size={16}
                        color="currentColor"
                        strokeWidth={2.4}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-[12.5px] leading-relaxed text-neutral-400">
                  {location && !opensFirst
                    ? `We'll email you when SurePlug reaches ${location}. Nothing else.`
                    : 'One email when we launch in your state. Nothing else.'}
                </p>
              </form>
            )}
          </div>

          <p className="hidden pb-2 text-center text-[12px] text-neutral-400 lg:block">
            Scroll for how it works, verification and FAQ
          </p>
        </section>
      </div>

      {/* Phones: the map follows the form */}
      <section className="mx-auto max-w-[520px] px-5 pt-14 lg:hidden">
        <p className="text-[12.5px] font-medium text-neutral-500">Where we&apos;re opening</p>
        <p className="mt-1 text-[1.35rem] font-semibold leading-tight tracking-[-0.03em] text-neutral-950">
          Lagos and Abuja first. Every state is on the list.
        </p>
        <div className="mt-5">
          <NigeriaMap tone="light" selected={location} onPick={pickStateFromMap} disabled={joined} />
        </div>
      </section>

      {/* ============================ The details ============================ */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 lg:pb-24 lg:pt-24">
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-20">
          <div className="lg:sticky lg:top-10 lg:self-start">
            <p className="text-[12.5px] font-medium text-neutral-500">The details</p>
            <div
              role="tablist"
              aria-label="About SurePlug"
              className="-mx-5 mt-4 flex gap-6 overflow-x-auto border-b border-black/[0.08] px-5 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:mt-6 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-b-0"
            >
              {tabs.map((t) => {
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    id={`${tabsId}-tab-${t.key}`}
                    aria-selected={active}
                    aria-controls={`${tabsId}-panel`}
                    onClick={() => setTab(t.key)}
                    className="group relative shrink-0 whitespace-nowrap pb-3 text-left lg:flex lg:items-start lg:gap-4 lg:border-t lg:border-black/[0.08] lg:py-4"
                  >
                    <span
                      className={`hidden font-mono text-[11px] transition-colors lg:mt-[3px] lg:block ${
                        active ? 'text-[#019B5F]' : 'text-neutral-400'
                      }`}
                    >
                      {t.num}
                    </span>
                    <span className="block">
                      <span
                        className={`block text-[14px] font-medium transition-colors lg:text-[16px] ${
                          active ? 'text-neutral-950' : 'text-neutral-500 group-hover:text-neutral-800'
                        }`}
                      >
                        {t.label}
                      </span>
                      <span className={`hidden text-[13px] lg:mt-0.5 lg:block ${active ? 'text-neutral-500' : 'text-neutral-400'}`}>
                        {t.hint}
                      </span>
                    </span>
                    {active && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-neutral-950 lg:hidden" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id={`${tabsId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabsId}-tab-${tab}`}
            className="min-w-0 lg:min-h-[360px]"
          >
            <div key={tab} className="deck-rise">
              <DetailPanel tab={tab} />
            </div>
          </div>
        </div>
      </section>

      {/* Close: a slim band that sends people back up */}
      {!joined && (
        <section className="px-3 pb-3">
          <div className="mx-auto flex max-w-[calc(72rem+24px)] flex-col items-start justify-between gap-6 rounded-[24px] bg-forest px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10">
            <p className="max-w-[26ch] text-[1.4rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[1.65rem]">
              The right professional should be easier to find.
            </p>
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                window.setTimeout(() => document.getElementById('waitlist-name')?.focus({ preventScroll: true }), 500);
              }}
              className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-semibold text-forest transition-opacity hover:opacity-90"
            >
              Join the waitlist
              <HugeiconsIcon icon={ArrowRight01Icon} size={15} color="currentColor" strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </section>
      )}

      <footer>
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 text-[12.5px] text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <img src={LOGO_DARK} alt="SurePlug" className="h-[16px] w-auto" />
            <span>© {new Date().getFullYear()} · Know who you&apos;re hiring.</span>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <Link to="/about" className="hover:text-neutral-900">About</Link>
            <Link to="/contact" className="hover:text-neutral-900">Contact</Link>
            <a href="mailto:hello@sureplug.com" className="hover:text-neutral-900">hello@sureplug.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Waitlist;
