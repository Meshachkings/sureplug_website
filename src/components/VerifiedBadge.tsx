import { ReactNode, useId } from 'react';

interface BadgeProps {
  size?: number;
  className?: string;
}

/**
 * Instagram-style scalloped seal: a 12-bump rounded star generated so the
 * scallops peak at r=11.6 on a 24x24 viewBox. Shared by every badge variant
 * so they read as one family at any size.
 */
const SEAL_PATH =
  'M12.00 1.20 Q15.30 -0.33 17.40 2.65 Q21.03 2.97 21.35 6.60 Q24.33 8.70 22.80 12.00 Q24.33 15.30 21.35 17.40 Q21.03 21.03 17.40 21.35 Q15.30 24.33 12.00 22.80 Q8.70 24.33 6.60 21.35 Q2.97 21.03 2.65 17.40 Q-0.33 15.30 1.20 12.00 Q-0.33 8.70 2.65 6.60 Q2.97 2.97 6.60 2.65 Q8.70 -0.33 12.00 1.20 Z';

function Seal({
  size,
  className,
  label,
  gradientId,
  from,
  to,
  children,
}: BadgeProps & {
  label: string;
  gradientId: string;
  from: string;
  to: string;
  children: ReactNode;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={label}
      className={className}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gradientId} x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d={SEAL_PATH} fill={`url(#${gradientId})`} />
      {children}
    </svg>
  );
}

export function VerifiedBadge({ size = 18, className }: BadgeProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <Seal
      size={size}
      className={className}
      label="Verified Plug"
      gradientId={`vbg${uid}`}
      from="#2DDA89"
      to="#019B5F"
    >
      <path
        d="M8.4 12.1L10.8 14.5L15.7 9.6"
        stroke="white"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Seal>
  );
}

export function VerifiedPill({ label = 'Verified', size = 'sm' }: { label?: string; size?: 'sm' | 'md' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-[#019B5F]/10 text-[#019B5F] ${size === 'sm' ? 'text-[11px]' : 'text-xs'}`}>
      <VerifiedBadge size={size === 'sm' ? 12 : 14} />
      {label}
    </span>
  );
}

export function BusinessBadge({ size = 18, className }: BadgeProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <Seal
      size={size}
      className={className}
      label="Business Verified"
      gradientId={`bbg${uid}`}
      from="#FCD34D"
      to="#D97706"
    >
      <rect x="8.6" y="11" width="6.8" height="5.8" rx="0.6" stroke="white" strokeWidth="1.5" fill="none" />
      <rect x="11" y="13.9" width="2" height="2.9" rx="0.3" fill="white" />
      <path d="M10.6 11V9.6H13.4V11" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </Seal>
  );
}

export function BusinessPill({ label = 'Verified', size = 'sm' }: { label?: string; size?: 'sm' | 'md' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-[#019B5F]/10 text-[#019B5F] ${size === 'sm' ? 'text-[11px]' : 'text-xs'}`}>
      <VerifiedBadge size={size === 'sm' ? 12 : 14} />
      {label}
    </span>
  );
}

export function PremiumBadge({ size = 18, className }: BadgeProps) {
  const uid = useId().replace(/:/g, '');
  return (
    <Seal
      size={size}
      className={className}
      label="Premium provider"
      gradientId={`pbg${uid}`}
      from="#FCD34D"
      to="#D97706"
    >
      <path
        d="M12.00 6.70L13.32 10.18L17.04 10.36L14.14 12.70L15.12 16.29L12.00 14.25L8.88 16.29L9.86 12.70L6.96 10.36L10.68 10.18Z"
        fill="white"
      />
    </Seal>
  );
}

export function PremiumPill({ label = 'Premium', size = 'sm' }: { label?: string; size?: 'sm' | 'md' }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold bg-amber-50 text-amber-700 ${size === 'sm' ? 'text-[11px]' : 'text-xs'}`}>
      <PremiumBadge size={size === 'sm' ? 12 : 14} />
      {label}
    </span>
  );
}

export function ProviderBadges({
  isVerified,
  isPremium,
  size = 18,
  className,
}: {
  isVerified?: boolean;
  isPremium?: boolean;
  size?: number;
  className?: string;
}) {
  if (!isVerified && !isPremium) return null;
  return (
    <span className={`inline-flex items-center gap-1 ${className ?? ''}`}>
      {isVerified && <VerifiedBadge size={size} />}
      {isPremium && <PremiumBadge size={size} />}
    </span>
  );
}
