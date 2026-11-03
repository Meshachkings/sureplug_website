import { FormEvent, ReactNode, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Copy01Icon,
  Loading03Icon,
  Menu01Icon,
  Tick01Icon,
} from '@hugeicons/core-free-icons';
import { api, type ApiResponse } from '../lib/api';
import ServiceSelect from '../components/ServiceSelect';
import Reveal from '../components/Reveal';
import SlideDeck from '../components/SlideDeck';
import { VerifiedBadge } from '../components/VerifiedBadge';

const LOGO_DARK =
  'https://res.cloudinary.com/dujux4xcs/image/upload/v1743514302/Group_21_zddu9f.svg';
const LOGO_WHITE =
  'https://res.cloudinary.com/dujux4xcs/image/upload/v1743598694/Group_21_1_j2gixb.svg';

type AccountType = 'customer' | 'professional' | 'business';

const navLinks = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Verification', href: '#verification' },
  { label: 'FAQ', href: '#faq' },
];

const contrasts = [
  { pain: 'Unreliable referrals', fix: 'Profiles you can check before you call' },
  { pain: 'No clear proof of experience', fix: 'Work history and customer ratings on the profile' },
  { pain: 'Hard to verify who you are hiring', fix: 'Email, Premium and Business verification' },
  { pain: 'Good professionals are hard to find', fix: 'Search by the service you need and your location' },
];

const heroFacts = [
  { label: 'Launching first in', value: 'Lagos, Nigeria' },
  { label: 'Open to', value: 'Customers, pros & businesses' },
  { label: 'Early members get', value: 'A discount code at launch' },
];

const steps = [
  { num: '01', title: 'Search', body: 'Find the service you need.' },
  { num: '02', title: 'Discover', body: 'Browse relevant professionals.' },
  { num: '03', title: 'Verify', body: 'Review their profile, credentials and work history.' },
  { num: '04', title: 'Connect', body: 'Contact the professional directly.' },
];

const customerPoints = [
  'Compare profiles side by side',
  'See verification badges before you connect',
  'Read ratings from real bookings',
];

const professionalPoints = [
  'Priority onboarding at launch',
  'A profile that shows your work history',
  'Premium and Business verification',
];

const verificationPoints = [
  {
    title: 'Email confirmation',
    body: 'Accounts are verified before professionals can offer services.',
  },
  {
    title: 'Premium badge',
    body: 'Providers can earn a SurePlug premium badge on trusted, active listings.',
  },
  {
    title: 'Business documents',
    body: 'Businesses submit registration documents for a Business verified badge.',
  },
  {
    title: 'Customer feedback',
    body: 'Ratings and reviews from real bookings show reputation before you connect.',
  },
];

const joinSteps = [
  {
    title: 'Tell us who you are',
    body: 'Customer, professional or business. It shapes what we send you.',
  },
  {
    title: 'Get your discount code',
    body: 'Shown as soon as you join, for early-access pricing on Premium.',
  },
  {
    title: 'We email you at launch',
    body: 'One message when SurePlug opens in your city. Nothing else.',
  },
];

const faqs = [
  {
    q: 'What is SurePlug?',
    a: 'SurePlug helps you discover, verify and connect with reliable local professionals. It is built around trust, so you can know more about who you are hiring.',
  },
  {
    q: 'When are you launching?',
    a: 'We are in early access. Join the waitlist and we will email you as soon as SurePlug opens in your city.',
  },
  {
    q: 'Where are you launching first?',
    a: 'We are launching first in Lagos, then expanding to more cities across Nigeria.',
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

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b border-black/[0.08]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span
          className={`text-[15px] font-medium transition-colors sm:text-base ${
            open ? 'text-neutral-950' : 'text-neutral-800 group-hover:text-neutral-950'
          }`}
        >
          {question}
        </span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={18}
          color="currentColor"
          strokeWidth={1.75}
          className={`shrink-0 transition-all duration-300 ${
            open ? 'rotate-180 text-neutral-900' : 'text-neutral-400 group-hover:text-neutral-700'
          }`}
        />
      </button>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-xl pb-5 text-[15px] leading-relaxed text-neutral-500">{answer}</p>
        </div>
      </div>
    </div>
  );
}

type FieldKey = 'name' | 'email' | 'accountType' | 'location' | 'service';
type FieldErrors = Partial<Record<FieldKey, string>>;

const accountOptions = [
  { value: 'customer', label: 'Customer' },
  { value: 'professional', label: 'Professional' },
  { value: 'business', label: 'Business' },
] as const;

/** The service field reframes itself around who is filling the form. */
const serviceCopy: Record<AccountType | 'none', { label: string; placeholder: string }> = {
  none: { label: 'Service interest', placeholder: 'Search a service' },
  customer: { label: 'Service you need', placeholder: 'e.g. Plumbing' },
  professional: { label: 'Service you offer', placeholder: 'e.g. Plumbing' },
  business: { label: 'Service you offer', placeholder: 'e.g. Plumbing' },
};

const submitLabels: Record<AccountType | 'none', string> = {
  none: 'Get Early Access',
  customer: 'Join as a Customer',
  professional: 'Join as a Professional',
  business: 'Join as a Business',
};

/** Order matters: the first invalid field is the one we focus on submit. */
const fieldOrder: FieldKey[] = ['name', 'email', 'accountType', 'location', 'service'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const labelClass = 'mb-[7px] block text-[12.5px] font-medium text-neutral-600';

/** Compact, crisp, obviously a field: 46px tall with a 10px radius. */
function fieldClass(invalid?: boolean) {
  return `h-[46px] w-full appearance-none rounded-[10px] border bg-white px-3.5 text-[15px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 [-webkit-text-size-adjust:100%] ${
    invalid ? 'border-red-300 focus:border-red-500' : 'border-neutral-200 focus:border-[#019B5F]'
  }`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-red-600">
      <HugeiconsIcon
        icon={AlertCircleIcon}
        size={13}
        color="currentColor"
        strokeWidth={2}
        className="mt-[2px] shrink-0"
      />
      {message}
    </p>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className={labelClass}
    >
      {children}
    </label>
  );
}

const Waitlist = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [accountType, setAccountType] = useState<AccountType | ''>('');
  const [location, setLocation] = useState('Lagos');
  const [service, setService] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [joined, setJoined] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const goToForm = (type?: AccountType) => {
    if (type) setAccountType(type);
    setMobileOpen(false);
    scrollTo('join');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.backgroundColor;
    const prevBody = body.style.backgroundColor;
    html.style.backgroundColor = '#fafafa';
    body.style.backgroundColor = '#fafafa';
    return () => {
      html.style.backgroundColor = prevHtml;
      body.style.backgroundColor = prevBody;
    };
  }, []);

  const clearError = (field: FieldKey) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!name.trim()) next.name = 'Enter your full name.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email address does not look right.';
    if (!accountType) next.accountType = 'Tell us how you are joining.';
    if (!location.trim()) next.location = 'Tell us which city you are in.';
    if (!service) next.service = 'Pick a service or category you are interested in.';
    return next;
  };

  const tone = accountType || 'none';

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
        location: location.trim(),
        service,
      });
      setDiscountCode(res.data?.discountCode ?? 'EARLYACCESS');
      setJoined(true);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not join the waitlist. Please try again.',
      );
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

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fafafa] text-neutral-900 antialiased selection:bg-[#019B5F]/15">
      {/* Nav */}
      <header
        className={`sticky top-0 z-50 transition-colors ${
          scrolled ? 'border-b border-black/[0.06] bg-[#fafafa]/90 backdrop-blur-md' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[4.25rem] max-w-5xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="shrink-0">
            <img src={LOGO_DARK} alt="SurePlug" className="h-[22px] w-auto" />
          </Link>

          <nav className="hidden items-center gap-9 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href.slice(1));
                }}
                className="text-[13px] font-medium text-neutral-500 transition-colors hover:text-neutral-900"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goToForm()}
              className="hidden h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-opacity hover:opacity-80 sm:inline-flex"
            >
              Get Early Access
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center text-neutral-800 md:hidden"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <HugeiconsIcon icon={Menu01Icon} size={22} color="currentColor" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] bg-[#fafafa] md:hidden">
          <div className="flex h-[4.25rem] items-center justify-between px-5">
            <img src={LOGO_DARK} alt="SurePlug" className="h-[22px] w-auto" />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center text-neutral-800"
            >
              <HugeiconsIcon icon={Cancel01Icon} size={20} color="currentColor" strokeWidth={1.8} />
            </button>
          </div>
          <div className="flex flex-col gap-1 px-5 pt-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  scrollTo(link.href.slice(1));
                }}
                className="py-3 text-2xl font-medium tracking-tight text-neutral-900"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => goToForm()}
              className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-neutral-950 text-base font-semibold text-white"
            >
              Get Early Access
            </button>
          </div>
        </div>
      )}

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-14">
          <div className="flex items-baseline justify-between border-b border-black/[0.09] pb-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-900">
              Early access
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-400">
              Lagos, Nigeria
            </p>
          </div>

          <h1 className="mt-10 max-w-[20ch] text-[2.75rem] font-semibold leading-[1.03] tracking-[-0.035em] text-neutral-950 sm:mt-14 sm:text-[3.5rem] lg:max-w-none lg:text-[3.75rem]">
            Find skilled professionals{' '}
            {/* The break is deliberate only where the line actually fits */}
            <br className="hidden lg:block" />
            <span className="text-neutral-400">you can actually trust.</span>
          </h1>

          <div className="mt-14 grid gap-12 border-t border-black/[0.09] pt-10 sm:mt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
            <div>
              <p className="max-w-md text-base leading-relaxed text-neutral-600 sm:text-[17px]">
                SurePlug helps you discover, verify and connect with reliable local professionals for the jobs that matter.
              </p>

              <div className="mt-9">
                <button
                  type="button"
                  onClick={() => goToForm()}
                  className="group inline-flex h-14 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-neutral-950 px-8 text-base font-semibold text-white transition-opacity hover:opacity-85"
                >
                  Get Early Access
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={17}
                    color="currentColor"
                    strokeWidth={2.4}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
                <p className="mt-4 text-sm text-neutral-400">Be among the first when we launch.</p>
              </div>
            </div>

            <dl className="lg:pt-1">
              {heroFacts.map((fact, i) => (
                <div
                  key={fact.label}
                  className={`flex items-baseline justify-between gap-6 py-3.5 ${
                    i === 0 ? '' : 'border-t border-black/[0.07]'
                  }`}
                >
                  <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                    {fact.label}
                  </dt>
                  <dd className="text-right text-[14px] font-medium text-neutral-800">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Product image: framed flat, hairline only */}
        <section className="mx-auto mt-16 max-w-5xl px-5 sm:mt-24 sm:px-8">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-black/[0.09] bg-white p-1.5 sm:p-2">
              <div className="overflow-hidden rounded-xl border border-black/[0.06] sm:rounded-[0.875rem]">
                <img
                  src="/og-image.jpg"
                  alt="SurePlug platform"
                  className="w-full object-cover object-top"
                />
              </div>
            </div>
          </Reveal>
        </section>

        {/* Problem → what changes */}
        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-2xl">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
              Why SurePlug
            </p>
            <h2 className="mt-4 max-w-[20ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
              Finding the right person shouldn&apos;t feel like gambling.
            </h2>
          </div>

          <div className="mt-12 overflow-hidden rounded-2xl border border-black/[0.09] bg-white sm:mt-14">
            <div className="hidden md:grid md:grid-cols-2">
              <div className="border-r border-black/[0.07] bg-neutral-50 px-7 py-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                  The usual way
                </p>
              </div>
              <div className="flex items-center gap-2 px-7 py-4">
                <VerifiedBadge size={14} />
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-500">
                  With SurePlug
                </p>
              </div>
            </div>

            {contrasts.map((row, i) => (
              <Reveal
                key={row.pain}
                delay={i * 70}
                className="grid border-t border-black/[0.07] md:grid-cols-2"
              >
                <div className="flex items-center gap-3 border-black/[0.07] bg-neutral-50 px-6 py-4 md:border-r md:px-7 md:py-5">
                  <span className="h-px w-3 shrink-0 bg-neutral-300" aria-hidden="true" />
                  <p className="text-[14px] text-neutral-400 line-through decoration-neutral-300 decoration-1 sm:text-[15px]">
                    {row.pain}
                  </p>
                </div>
                <div className="flex items-start gap-3 px-6 py-4 md:px-7 md:py-5">
                  <span className="mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#019B5F]/10 text-[#019B5F]">
                    <HugeiconsIcon icon={Tick01Icon} size={11} color="currentColor" strokeWidth={3} />
                  </span>
                  <p className="text-[15px] font-medium leading-snug text-neutral-900 sm:text-base">
                    {row.fix}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
              How it works
            </p>
            <h2 className="mt-4 max-w-[18ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
              Four steps from need to trust.
            </h2>

            <SlideDeck
              className="mt-14 outline-none"
              label="How SurePlug works"
              labels={steps.map((step) => step.title)}
              interval={5000}
              slides={steps.map((step) => (
                <div key={step.num} className="pr-5 sm:pr-10">
                  <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-400">
                    {step.num} / {String(steps.length).padStart(2, '0')}
                  </p>
                  <h3 className="mt-5 text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-neutral-950 sm:text-[2.75rem]">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-500 sm:text-lg">
                    {step.body}
                  </p>
                </div>
              ))}
            />
          </div>
        </section>

        {/* Audiences */}
        <section className="border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
              {/* Customers: light panel */}
              <Reveal className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-black/[0.09] bg-white p-7 transition-colors duration-500 hover:border-black/20 sm:p-9">
                <p className="relative text-[11px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                  For customers
                </p>
                <h3 className="relative mt-4 max-w-[16ch] text-2xl font-semibold tracking-[-0.025em] text-neutral-950 sm:text-[1.75rem]">
                  Know who you&apos;re hiring
                </h3>
                <p className="relative mt-4 text-[15px] leading-relaxed text-neutral-500">
                  Find reliable professionals without relying entirely on word-of-mouth. Compare profiles, badges and reviews before you connect.
                </p>

                <ul className="relative mt-7 space-y-3 border-t border-black/[0.07] pt-6">
                  {customerPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[14px] text-neutral-600">
                      <span className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#019B5F]" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => goToForm('customer')}
                  className="relative mt-8 inline-flex h-12 w-fit items-center justify-center gap-2 whitespace-nowrap rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-opacity hover:opacity-85"
                >
                  Join as a Customer
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    color="currentColor"
                    strokeWidth={2.4}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </Reveal>

              {/* Professionals: dark panel */}
              <Reveal
                delay={90}
                className="group relative flex flex-col overflow-hidden rounded-[1.5rem] bg-neutral-950 p-7 text-white sm:p-9"
              >
                <p className="relative text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  For professionals
                </p>
                <h3 className="relative mt-4 max-w-[16ch] text-2xl font-semibold tracking-[-0.025em] text-white sm:text-[1.75rem]">
                  Get discovered with credibility
                </h3>
                <p className="relative mt-4 text-[15px] leading-relaxed text-white/55">
                  Build your profile, showcase your work, earn verification badges and get priority onboarding when SurePlug launches.
                </p>

                <ul className="relative mt-7 space-y-3 border-t border-white/10 pt-6">
                  {professionalPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[14px] text-white/70">
                      <span className="mt-[7px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#019B5F]" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => goToForm('professional')}
                  className="relative mt-8 inline-flex h-12 w-fit items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition-opacity hover:opacity-90"
                >
                  Join as a Pro
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={16}
                    color="currentColor"
                    strokeWidth={2.4}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Verification */}
        <section id="verification" className="scroll-mt-24 border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="flex items-center gap-2">
              <VerifiedBadge size={18} />
              <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
                Verification
              </p>
            </div>
            <h2 className="mt-4 max-w-[16ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
              Not everyone gets the SurePlug badge.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-500">
              We only surface signals we actually support today.
            </p>

            <SlideDeck
              className="mt-14 outline-none"
              label="How verification works on SurePlug"
              labels={verificationPoints.map((point) => point.title)}
              interval={5800}
              slides={verificationPoints.map((point, i) => (
                <div key={point.title} className="pr-5 sm:pr-10">
                  <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-400">
                    {String(i + 1).padStart(2, '0')} / {String(verificationPoints.length).padStart(2, '0')}
                  </p>
                  <h3 className="mt-5 text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.03em] text-neutral-950 sm:text-[2.25rem]">
                    {point.title}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-500 sm:text-lg">
                    {point.body}
                  </p>
                </div>
              ))}
            />
          </div>
        </section>

        {/* Form */}
        <section id="join" className="scroll-mt-24 bg-forest">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:items-start">
              <div className="lg:sticky lg:top-28">
                <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-white/40">
                  Early access
                </p>
                <h2 className="mt-4 max-w-[14ch] text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                  Join early. Get priority access.
                </h2>
                <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/55">
                  Professionals and businesses also get priority onboarding and profile setup at launch.
                </p>

                <ol className="mt-10 max-w-sm">
                  {joinSteps.map((step, i) => (
                    <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
                      {i < joinSteps.length - 1 && (
                        <span
                          className="absolute left-[13px] top-7 bottom-1 w-px bg-white/15"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 mt-0.5 inline-flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-[11px] font-semibold text-white/70">
                        {i + 1}
                      </span>
                      <div className="pt-1">
                        <p className="text-[14px] font-semibold text-white">{step.title}</p>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-white/50">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="mx-auto w-full max-w-lg rounded-2xl border border-black/[0.06] bg-white p-6 sm:p-7 lg:max-w-none">
                {joined ? (
                  <div className="deck-rise">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#019B5F]/10 text-[#019B5F]">
                      <HugeiconsIcon icon={Tick01Icon} size={18} color="currentColor" strokeWidth={2.6} />
                    </span>
                    <div className="mt-5">
                      <h3 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950">
                        You&apos;re on the list{name ? `, ${name.split(' ')[0]}` : ''}.
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed text-neutral-500">
                        We&apos;ll write to{' '}
                        <span className="font-medium text-neutral-900">{email}</span> when we launch.
                      </p>
                    </div>
                    {discountCode && (
                      <div className="mt-6 rounded-xl border border-dashed border-[#019B5F]/35 bg-[#019B5F]/[0.04] p-4">
                        <p className="text-[12px] font-medium text-neutral-500">Your discount code</p>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <code className="text-xl font-semibold tracking-[0.08em] text-neutral-900">
                            {discountCode}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyCode}
                            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-[12.5px] font-semibold text-neutral-700 transition-colors hover:border-neutral-400"
                          >
                            <HugeiconsIcon
                              icon={copied ? Tick01Icon : Copy01Icon}
                              size={13}
                              color="currentColor"
                              strokeWidth={2}
                            />
                            {copied ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <p className="mt-2.5 text-[13px] leading-relaxed text-neutral-500">
                          Use this on your first Premium subscription for early-access pricing.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-[18px]">
                    {/* One compact control, not three cards competing with the fields */}
                    <fieldset>
                      <legend className={labelClass}>I am joining as</legend>
                      <div className="grid grid-cols-3 gap-1 rounded-[10px] border border-neutral-200 bg-neutral-50 p-1">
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
                                className={`block rounded-[7px] py-[9px] text-center text-[13.5px] font-medium transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#019B5F] ${
                                  active
                                    ? 'bg-[#019B5F] text-white'
                                    : 'text-neutral-600 hover:bg-white hover:text-neutral-900'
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

                    <div>
                      <Label htmlFor="waitlist-name">Full name</Label>
                      <input
                        id="waitlist-name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'waitlist-name-error' : undefined}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          clearError('name');
                        }}
                        placeholder="Jane Doe"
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
                        required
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

                    <div className="grid gap-[18px] sm:grid-cols-2">
                      <div>
                        <Label htmlFor="waitlist-location">Location</Label>
                        <input
                          id="waitlist-location"
                          type="text"
                          autoComplete="address-level2"
                          required
                          aria-invalid={!!errors.location}
                          aria-describedby={errors.location ? 'waitlist-location-error' : undefined}
                          value={location}
                          onChange={(e) => {
                            setLocation(e.target.value);
                            clearError('location');
                          }}
                          placeholder="Lagos"
                          className={fieldClass(!!errors.location)}
                        />
                        <FieldError id="waitlist-location-error" message={errors.location} />
                      </div>

                      <div>
                        <Label htmlFor="waitlist-service">{serviceCopy[tone].label}</Label>
                        <div
                          className={`rounded-[10px] border transition-colors ${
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
                            inputClassName="h-[44px] min-w-0 flex-1 appearance-none bg-transparent px-3.5 text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400 [-webkit-text-size-adjust:100%]"
                          />
                        </div>
                        <FieldError id="waitlist-service-error" message={errors.service} />
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] leading-snug text-red-700"
                      >
                        <HugeiconsIcon
                          icon={AlertCircleIcon}
                          size={14}
                          color="currentColor"
                          strokeWidth={2}
                          className="mt-[2px] shrink-0"
                        />
                        {formError}
                      </p>
                    )}

                    <div className="pt-1.5">
                      <button
                        type="submit"
                        disabled={loading}
                        className="group inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-[#019B5F] text-[15px] font-semibold text-white transition-colors hover:bg-[#017a4c] disabled:opacity-60"
                      >
                        {loading ? (
                          <>
                            <HugeiconsIcon
                              icon={Loading03Icon}
                              size={16}
                              color="currentColor"
                              strokeWidth={2.4}
                              className="animate-spin"
                            />
                            Joining…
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
                      <p className="mt-3 text-center text-[12.5px] text-neutral-400">
                        Free to join. One email when we launch, nothing else.
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <h2 className="max-w-[12ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                  Frequently asked questions
                </h2>
                <Link
                  to="/contact"
                  className="group mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-neutral-500 transition-colors hover:text-neutral-900"
                >
                  Still have a question?
                  <HugeiconsIcon
                    icon={ArrowRight01Icon}
                    size={15}
                    color="currentColor"
                    strokeWidth={2.4}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
              <div className="border-t border-black/[0.08]">
                {faqs.map((item) => (
                  <FaqItem key={item.q} question={item.q} answer={item.a} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Close: dark band running into the footer */}
        <section className="relative bg-neutral-950">
          <div className="relative mx-auto max-w-5xl px-5 py-24 text-center sm:px-8 sm:py-32">
            <Reveal>
              <h2 className="mx-auto max-w-[18ch] text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
                Stop asking, &ldquo;Who knows a good one?&rdquo;
              </h2>
              <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-white/50 sm:text-base">
                The right professional should be easier to find.
              </p>
              <button
                type="button"
                onClick={() => goToForm()}
                className="group mt-11 inline-flex h-14 min-w-[240px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-8 text-base font-semibold text-neutral-950 transition-opacity hover:opacity-85"
              >
                Join the SurePlug Waitlist
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  size={17}
                  color="currentColor"
                  strokeWidth={2.4}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] bg-neutral-950 text-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div>
            <img src={LOGO_WHITE} alt="SurePlug" className="h-[22px] w-auto" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/40">
              SurePlug helps you know who you&apos;re hiring.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/45">
            <Link to="/about" className="hover:text-white">About</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
            <a href="mailto:hello@sureplug.com" className="hover:text-white">hello@sureplug.com</a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-5xl px-5 py-5 text-xs text-white/30 sm:px-8">
            © {new Date().getFullYear()} SurePlug
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Waitlist;
