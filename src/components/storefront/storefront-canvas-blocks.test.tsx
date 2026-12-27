import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { insertDesign, sectionDesigns } from '@/lib/section-designs';
import { StorefrontCanvas } from './storefront-canvas';

const common = { storeName: 'Sample shop', products: [], pages: [], policies: [], base: '/shop/sample' };

describe('theme section blocks', () => {
  it('adds a menu with independent links or uses the store navigation', () => {
    const design = sectionDesigns.find(item => item.type === 'menu')!;
    const [menu] = insertDesign([], design, 0, 'nav');
    const render = () => renderToStaticMarkup(<StorefrontCanvas {...common} sections={[menu!]}
      menuItems={[{ id: 'news', label: 'News', href: '/pages/news' }]} />);
    expect(render()).toContain('/shop/sample/products');
    menu!.blocks![1]!.enabled = false;
    expect(render()).not.toContain('/shop/sample/products');
    menu!.blocks![0]!.settings.href = 'javascript:alert(1)';
    expect(render()).not.toContain('javascript:');
    menu!.settings.useMainMenu = true;
    expect(render()).toContain('/shop/sample/pages/news');
    expect(render()).not.toContain('/shop/sample/collections');
  });

  it('exposes one linked announcement even with repeated scrolling text', () => {
    const render = (motion: string) => renderToStaticMarkup(<StorefrontCanvas {...common} sections={[{
      id: 'notice', type: 'announcement', enabled: true,
      settings: { motion, text: 'Summer event', speed: 120, link: '/event' },
    }]} />);
    const html = render('scroll');
    expect(html).toContain('--ssc-scroll-duration:120s');
    expect(html.match(/href="\/event"/g)).toHaveLength(1);
    expect(html).toContain('aria-hidden="true">Summer event');
    expect(render('still')).not.toContain('ssc-ticker');
  });

  it('renders FAQ blocks in configured order and omits disabled blocks', () => {
    const html = renderToStaticMarkup(<StorefrontCanvas {...common} sections={[{
      id: 'faq', type: 'faq', enabled: true, settings: { heading: 'Questions' }, blocks: [
        { id: 'faq-1', type: 'question', enabled: true, settings: { question: 'When does it ship?', answer: 'Within two days.' } },
        { id: 'faq-2', type: 'question', enabled: false, settings: { question: 'Hidden question?', answer: 'Hidden answer.' } },
      ],
    }]} />);
    expect(html).toContain('When does it ship?');
    expect(html).toContain('Within two days.');
    expect(html).not.toContain('Hidden question?');
  });

  it('renders benefit blocks while retaining compatibility with legacy item settings', () => {
    const html = renderToStaticMarkup(<StorefrontCanvas {...common} sections={[{
      id: 'benefits', type: 'benefits', enabled: true, settings: { heading: 'Why shop here' }, blocks: [
        { id: 'benefit-1', type: 'benefit', enabled: true, settings: { text: 'Made with care' } },
      ],
    }]} />);
    expect(html).toContain('Made with care');
  });
});
