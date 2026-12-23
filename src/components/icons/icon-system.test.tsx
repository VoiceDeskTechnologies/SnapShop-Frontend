import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PaymentMethodIcons, PlatformIcon, SocialIcon, SocialProfileLink, parseSocialProfile } from './icon-system';
import { Search } from 'lucide-react';

describe('central icon system', () => {
  it('renders labeled, size-configured Lucide icons accessibly', () => {
    const html = renderToStaticMarkup(<PlatformIcon glyph={Search} size="lg" label="Search products" color="#c75d42" strokeWidth={2.2} />);
    expect(html).toContain('aria-label="Search products"');
    expect(html).toContain('width:24px');
    expect(html).toContain('color:#c75d42');
  });

  it('accepts only secure profile URLs for the selected social network', () => {
    expect(parseSocialProfile('Instagram', 'https://www.instagram.com/snapshop/')).toEqual({ platform: 'instagram', url: 'https://www.instagram.com/snapshop/' });
    expect(parseSocialProfile('instagram', 'http://instagram.com/snapshop')).toBeNull();
    expect(parseSocialProfile('instagram', 'https://malicious.example/snapshop')).toBeNull();
    expect(parseSocialProfile('threads', 'https://threads.net/@snapshop')).not.toBeNull();
  });

  it('renders supported profiles as linked brand icons and omits unsupported payment brands', () => {
    const social = renderToStaticMarkup(<SocialProfileLink platform="threads" url="https://threads.net/@snapshop" />);
    expect(social).toContain('href="https://threads.net/@snapshop"');
    expect(social).toContain('aria-label="Visit our threads profile"');
    expect(renderToStaticMarkup(<SocialIcon platform="linkedin" label="LinkedIn" />)).toContain('aria-label="LinkedIn"');
    const payment = renderToStaticMarkup(<PaymentMethodIcons enabledBrands={['visa', 'paypal', 'visa'] as const} />);
    expect(payment.match(/<li/g)).toHaveLength(2);
    expect(payment).toContain('Visa');
    expect(payment).toContain('PayPal');
    expect(payment).not.toContain('Mastercard');
  });
});
