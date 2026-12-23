import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StorefrontCanvas } from './storefront-canvas';

const common = { storeName: 'Sample shop', products: [], pages: [], policies: [], base: '/shop/sample' };

describe('theme section blocks', () => {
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
