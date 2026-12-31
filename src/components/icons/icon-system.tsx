import type { LucideIcon } from 'lucide-react';
import {
  siAmericanexpress, siApplepay, siFacebook, siGooglepay, siInstagram, siMastercard, siPaypal, siPinterest, siSnapchat, siThreads, siTiktok, siVisa, siX, siYoutube,
  type SimpleIcon,
} from 'simple-icons';
import type { CSSProperties, HTMLAttributes } from 'react';

export type IconScale = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
const ICON_SIZES: Record<IconScale, number> = { xs: 14, sm: 16, md: 20, lg: 24, xl: 32 };

export interface PlatformIconProps extends Omit<HTMLAttributes<SVGElement>, 'color'> {
  glyph: LucideIcon;
  size?: IconScale | number | string;
  color?: string;
  strokeWidth?: number;
  weight?: number;
  variant?: 'outline' | 'filled';
  label?: string;
  hoverColor?: string;
}

/** Shared rendering contract for KwikPages UI and compatible storefront themes. */
export function PlatformIcon({ glyph: Glyph, size = 'md', color = 'currentColor', strokeWidth = 1.8, weight, variant = 'outline', label, hoverColor, className, style, ...props }: PlatformIconProps) {
  const dimension = typeof size === 'number' ? size : typeof size === 'string' && size in ICON_SIZES ? ICON_SIZES[size as IconScale] : size;
  const iconStyle: CSSProperties = {
    width: dimension,
    height: dimension,
    color,
    strokeWidth: weight ?? strokeWidth,
    ...(variant === 'filled' ? { fill: 'currentColor' } : {}),
    ...(hoverColor ? { ['--snap-icon-hover' as string]: hoverColor } : {}),
    ...style,
  };
  const classes = [className, hoverColor ? 'snap-icon-hover' : ''].filter(Boolean).join(' ');
  return <Glyph {...props} className={classes} style={iconStyle} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" />;
}

export function ShoppingBagCountIcon({ count }: { count: number | null }) {
  const text = count === null ? '!' : String(count);
  const compact = text.length > 2;
  return <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="14" rx="2.5"/>
      <path d="M8 8V6a4 4 0 0 1 8 0v2"/>
    </g>
    <text x="12" y="19" textAnchor="middle" fill="currentColor" fontFamily="system-ui, sans-serif"
      fontSize={compact ? 8.5 : 9} fontWeight="700" textLength={compact ? 14 : undefined}
      lengthAdjust={compact ? 'spacingAndGlyphs' : undefined}>{text}</text>
  </svg>;
}

export function SimpleBrandIcon({ icon, size = 20, color, className, label }: { icon: SimpleIcon; size?: number; color?: string; className?: string; label?: string }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill={color ?? `#${icon.hex}`} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false"><path d={icon.path}/></svg>;
}

export const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'pinterest', 'linkedin', 'snapchat', 'threads'] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

const SOCIAL_ICON: Record<Exclude<SocialPlatform, 'linkedin'>, SimpleIcon> = {
  instagram: siInstagram,
  facebook: siFacebook,
  tiktok: siTiktok,
  youtube: siYoutube,
  x: siX,
  pinterest: siPinterest,
  snapchat: siSnapchat,
  threads: siThreads,
};
const SOCIAL_HOSTS: Record<SocialPlatform, string[]> = {
  instagram: ['instagram.com'], facebook: ['facebook.com', 'fb.com'], tiktok: ['tiktok.com'],
  youtube: ['youtube.com', 'youtu.be'], x: ['x.com', 'twitter.com'], pinterest: ['pinterest.com'],
  linkedin: ['linkedin.com'], snapchat: ['snapchat.com'], threads: ['threads.net'],
};
const LINKEDIN_PATH = 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.064 2.063-2.064 1.14 0 2.064.926 2.064 2.064 0 1.139-.924 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

export function parseSocialProfile(platformValue: string, urlValue: string): { platform: SocialPlatform; url: string } | null {
  const platform = platformValue.trim().toLowerCase() as SocialPlatform;
  if (!SOCIAL_PLATFORMS.includes(platform) || !urlValue.trim()) return null;
  try {
    const url = new URL(urlValue.trim());
    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    if (url.protocol !== 'https:' || !SOCIAL_HOSTS[platform].some((host) => hostname === host || hostname.endsWith(`.${host}`))) return null;
    return { platform, url: url.toString() };
  } catch { return null; }
}

export function SocialIcon({ platform, size = 20, color = 'currentColor', className, label }: { platform: SocialPlatform; size?: number; color?: string; className?: string; label?: string }) {
  if (platform === 'linkedin') return <svg viewBox="0 0 24 24" width={size} height={size} fill={color} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false"><path d={LINKEDIN_PATH}/></svg>;
  return <SimpleBrandIcon icon={SOCIAL_ICON[platform] as SimpleIcon} size={size} color={color} className={className} label={label}/>;
}

export function SocialProfileLink({ platform, url, label, className, iconClassName, size = 20 }: { platform: string; url: string; label?: string; className?: string; iconClassName?: string; size?: number }) {
  const profile = parseSocialProfile(platform, url);
  if (!profile) return null;
  const accessibleLabel = label ?? `Visit our ${profile.platform} profile`;
  return <a href={profile.url} target="_blank" rel="noopener noreferrer" aria-label={accessibleLabel} title={profile.platform} className={className}><SocialIcon platform={profile.platform} size={size} className={iconClassName} label={accessibleLabel}/></a>;
}

export type PaymentBrand = 'visa' | 'mastercard' | 'amex' | 'paypal' | 'apple-pay' | 'google-pay';
const PAYMENT_BRANDS: Record<PaymentBrand, { label: string; icon: SimpleIcon }> = {
  visa: { label: 'Visa', icon: siVisa }, mastercard: { label: 'Mastercard', icon: siMastercard },
  amex: { label: 'American Express', icon: siAmericanexpress }, paypal: { label: 'PayPal', icon: siPaypal },
  'apple-pay': { label: 'Apple Pay', icon: siApplepay }, 'google-pay': { label: 'Google Pay', icon: siGooglepay },
};

/** Only render the methods provided by the caller's enabled payment configuration. */
export function PaymentMethodIcons({ enabledBrands, className }: { enabledBrands: readonly PaymentBrand[]; className?: string }) {
  return <ul aria-label="Accepted payment methods" className={className}>{enabledBrands.filter((brand, index) => brand in PAYMENT_BRANDS && enabledBrands.indexOf(brand) === index).map((brand) => {
    const payment = PAYMENT_BRANDS[brand];
    return <li key={brand} className="grid h-8 min-w-11 place-items-center rounded border border-gray-200 bg-white px-2" aria-label={payment.label} title={payment.label}><SimpleBrandIcon icon={payment.icon} size={40} label={payment.label}/></li>;
  })}</ul>;
}
