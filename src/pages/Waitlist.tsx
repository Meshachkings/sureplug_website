import { FormEvent, useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Copy01Icon,
  Menu01Icon,
  Tick01Icon,
} from '@hugeicons/core-free-icons';
import { api, type ApiResponse } from '../lib/api';
import ServiceSelect from '../components/ServiceSelect';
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

const problems = [
  'Unreliable referrals',
  'No clear proof of experience',
  'Difficult to verify who you are hiring',
  'Good professionals are difficult to discover',
];

const steps = [
  { num: '01', title: 'Search', body: 'Find the service you need.' },
  { num: '02', title: 'Discover', body: 'Browse relevant professionals.' },
  { num: '03', title: 'Verify', body: 'Review their profile, credentials and work history.' },
  { num: '04', title: 'Connect', body: 'Contact the professional directly.' },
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
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className="text-[15px] font-medium text-neutral-900 sm:text-base">{question}</span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={18}
          color="currentColor"
          strokeWidth={1.75}
          className={`shrink-0 text-neutral-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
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

const Waitlist = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [accountType, setAccountType] = useState<AccountType | ''>('');
  const [location, setLocation] = useState('');
  const [service, setService] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!accountType) {
      setError('Please tell us if you are a Customer, Professional, or Business.');
      return;
    }
    if (!service) {
      setError('Please pick a service or category of interest.');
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
      setError(err instanceof Error ? err.message : 'Could not join the waitlist. Please try again.');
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
              className="hidden h-11 items-center justify-center rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition-opacity hover:opacity-80 sm:inline-flex"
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
        <section className="mx-auto max-w-5xl px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
          <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
            Early access
          </p>
          <h1 className="mt-5 max-w-[14ch] text-[2.75rem] font-semibold leading-[1.05] tracking-[-0.035em] text-neutral-950 sm:text-6xl lg:text-[4.25rem]">
            Find skilled professionals you can actually trust.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-neutral-500 sm:text-lg">
            SurePlug helps you discover, verify and connect with reliable local professionals for the jobs that matter.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => goToForm()}
              className="inline-flex h-14 min-w-[200px] items-center justify-center gap-2 rounded-full bg-neutral-950 px-8 text-base font-semibold text-white transition-opacity hover:opacity-80"
            >
              Get Early Access
              <HugeiconsIcon icon={ArrowRight01Icon} size={17} color="currentColor" strokeWidth={2.4} />
            </button>
            <p className="text-sm text-neutral-400">
              Be among the first when we launch.
            </p>
          </div>
        </section>

        {/* Product image — full bleed, no card chrome */}
        <section className="mx-auto max-w-5xl px-5 sm:px-8">
          <img
            src="/og-image.jpg"
            alt="SurePlug platform"
            className="w-full rounded-sm object-cover object-top"
          />
        </section>

        {/* Problem */}
        <section className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <div>
              <h2 className="max-w-[16ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                Finding the right person shouldn&apos;t feel like gambling.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-neutral-500">
                SurePlug changes that.
              </p>
            </div>
            <ul className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
              {problems.map((item) => (
                <li key={item} className="py-4 text-[15px] text-neutral-700 sm:text-base">
                  {item}
                </li>
              ))}
            </ul>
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

            <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.num}>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-400">{step.num}</p>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-neutral-950">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-500">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audiences */}
        <section className="border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-16 md:grid-cols-2 md:gap-20">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
                  For customers
                </p>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-neutral-950 sm:text-[1.75rem]">
                  Know who you&apos;re hiring
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-neutral-500">
                  Find reliable professionals without relying entirely on word-of-mouth. Compare profiles, badges and reviews before you connect.
                </p>
                <button
                  type="button"
                  onClick={() => goToForm('customer')}
                  className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-opacity hover:opacity-80"
                >
                  Get Early Access
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} color="currentColor" strokeWidth={2.4} />
                </button>
              </div>

              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
                  For professionals
                </p>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-neutral-950 sm:text-[1.75rem]">
                  Get discovered with credibility
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-neutral-500">
                  Build your profile, showcase your work, earn verification badges and get priority onboarding when SurePlug launches.
                </p>
                <button
                  type="button"
                  onClick={() => goToForm('professional')}
                  className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white transition-opacity hover:opacity-80"
                >
                  Get Early Access
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} color="currentColor" strokeWidth={2.4} />
                </button>
              </div>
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

            <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2">
              {verificationPoints.map((point) => (
                <div key={point.title} className="border-t border-black/[0.08] pt-5">
                  <h3 className="text-[15px] font-semibold text-neutral-950">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-500">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Form */}
        <section id="join" className="scroll-mt-24 border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
            <div className="grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20 lg:items-start">
              <div>
                <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-neutral-400">
                  Early access
                </p>
                <h2 className="mt-4 max-w-[14ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                  Join early. Get priority access.
                </h2>
                <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-neutral-500">
                  Professionals and businesses also get priority onboarding and profile setup at launch.
                </p>
              </div>

              <div>
                {joined ? (
                  <div className="space-y-6">
                    <p className="text-[15px] leading-relaxed text-neutral-600">
                      You&apos;re on the list{name ? `, ${name.split(' ')[0]}` : ''}. We&apos;ll write to{' '}
                      <span className="font-medium text-neutral-900">{email}</span> when we launch.
                    </p>
                    {discountCode && (
                      <div className="space-y-2 border-t border-black/[0.08] pt-6">
                        <p className="text-[12px] font-medium text-neutral-400">Your discount code</p>
                        <div className="flex items-center gap-3">
                          <code className="text-xl font-semibold tracking-[0.06em] text-neutral-900">
                            {discountCode}
                          </code>
                          <button
                            type="button"
                            onClick={handleCopyCode}
                            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-neutral-900 transition-opacity hover:opacity-60"
                          >
                            <HugeiconsIcon
                              icon={copied ? Tick01Icon : Copy01Icon}
                              size={14}
                              color="currentColor"
                              strokeWidth={2}
                            />
                            {copied ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed text-neutral-500">
                          Use this on your first Premium subscription for early-access pricing.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label htmlFor="waitlist-name" className="mb-2 block text-[13px] font-medium text-neutral-700">
                        Full name
                      </label>
                      <input
                        id="waitlist-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Doe"
                        className="w-full appearance-none rounded-xl border border-black/[0.1] bg-white px-4 py-3.5 text-[16px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 [-webkit-text-size-adjust:100%]"
                      />
                    </div>

                    <div>
                      <label htmlFor="waitlist-email" className="mb-2 block text-[13px] font-medium text-neutral-700">
                        Email
                      </label>
                      <input
                        id="waitlist-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full appearance-none rounded-xl border border-black/[0.1] bg-white px-4 py-3.5 text-[16px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 [-webkit-text-size-adjust:100%]"
                      />
                    </div>

                    <fieldset>
                      <legend className="mb-2 block text-[13px] font-medium text-neutral-700">
                        I am joining as
                      </legend>
                      <div className="grid grid-cols-3 gap-2.5">
                        {(
                          [
                            { value: 'customer', label: 'Customer' },
                            { value: 'professional', label: 'Pro' },
                            { value: 'business', label: 'Business' },
                          ] as const
                        ).map((option) => {
                          const active = accountType === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => setAccountType(option.value)}
                              className={`rounded-xl px-2 py-3.5 text-sm font-semibold transition-colors ${
                                active
                                  ? 'bg-neutral-950 text-white'
                                  : 'border border-black/[0.1] bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900'
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="waitlist-location" className="mb-2 block text-[13px] font-medium text-neutral-700">
                        Location
                      </label>
                      <input
                        id="waitlist-location"
                        type="text"
                        autoComplete="address-level2"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Lagos"
                        className="w-full appearance-none rounded-xl border border-black/[0.1] bg-white px-4 py-3.5 text-[16px] text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 [-webkit-text-size-adjust:100%]"
                      />
                    </div>

                    <div>
                      <label htmlFor="waitlist-service" className="mb-2 block text-[13px] font-medium text-neutral-700">
                        Service interest
                      </label>
                      <div className="rounded-xl border border-black/[0.1] bg-white focus-within:border-neutral-900">
                        <ServiceSelect
                          value={service}
                          onChange={setService}
                          placeholder="Search a service"
                          inputClassName="min-w-0 flex-1 appearance-none bg-transparent py-3.5 pl-4 pr-2 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 [-webkit-text-size-adjust:100%]"
                        />
                      </div>
                    </div>

                    {error && <p className="text-sm text-red-600">{error}</p>}

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 text-base font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
                    >
                      {loading ? 'Joining…' : 'Get Early Access'}
                      {!loading && (
                        <HugeiconsIcon icon={ArrowRight01Icon} size={17} color="currentColor" strokeWidth={2.4} />
                      )}
                    </button>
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
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                Frequently asked questions
              </h2>
              <div>
                {faqs.map((item) => (
                  <FaqItem key={item.q} question={item.q} answer={item.a} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Close */}
        <section className="border-t border-black/[0.06]">
          <div className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-8 sm:py-28">
            <h2 className="mx-auto max-w-[18ch] text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
              Stop asking, &ldquo;Who knows a good one?&rdquo;
            </h2>
            <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-neutral-500">
              The right professional should be easier to find.
            </p>
            <button
              type="button"
              onClick={() => goToForm()}
              className="mt-10 inline-flex h-14 min-w-[240px] items-center justify-center gap-2 rounded-full bg-neutral-950 px-8 text-base font-semibold text-white transition-opacity hover:opacity-80"
            >
              Join the SurePlug Waitlist
              <HugeiconsIcon icon={ArrowRight01Icon} size={17} color="currentColor" strokeWidth={2.4} />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.06] bg-neutral-950 text-white">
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
