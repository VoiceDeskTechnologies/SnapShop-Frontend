import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import Dashboard from './(app)/dashboard/page';
import AdminOverview from './admin/page';
import PublicCartPage from './shop/[slug]/cart/page';
import { AdminShell } from '@/components/shell/admin-shell';
import OrderDetailPage from './(app)/orders/[orderId]/page';
import OrdersPage from './(app)/orders/page';
import PaymentReview from './(app)/orders/payment-review/page';
import { VisualEditor } from './(app)/online-store/editor/visual-editor';
import { fitPreview } from './(app)/online-store/editor/use-preview-size';
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { positionStorefrontOverlay } from '@/components/storefront/use-storefront-overlay';
import { createFashionThemeSections } from '@/lib/storefront-sections';
import { defaultCatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { defaultStorefrontCartSettings } from '@/lib/storefront-cart';

vi.mock('@/app/admin/actions', () => ({ switchAdminStore: async () => {} }));
vi.mock('@/app/actions', () => ({
  signOut: async () => {},
  fulfillOrder: async () => {}, retryFulfillmentEmail: async () => {},
  createManualOrder: async () => ({}), confirmManualPayment: async () => {},
}));
vi.mock('next/navigation', async importOriginal => ({
  ...await importOriginal<typeof import('next/navigation')>(), useRouter: () => ({ refresh: vi.fn() }),
  usePathname: () => '/admin',
}));
vi.mock('@/lib/session', () => ({ getIdentity: async () => ({ user: { name: 'Admin', email: 'owner@example.test' } }), getContext: async () => ({
  store: { id: 'demo', name: 'A'.repeat(100) }, user: { name: 'Owner' },
}) }));
vi.mock('@/lib/api', () => ({ api: async (path: string) => path === '/platform/me' ? {
  ok: true, data: { authorized: true, role: 'Analyst', permissions: ['platform.dashboard.view', 'platform.merchants.view'] },
} : path === '/me' ? { ok: true, data: { stores: [{ id: '1', name: 'S'.repeat(90), role: 'owner' }] } }
: path.startsWith('/platform/overview?') ? { ok: true, data: {
  metrics: { totalMerchants: 1250, activeStores: 984, newMerchants30d: 12, totalOrders: 25000, domainsPending: 17 },
    series: [{ date: '2026-01-01', merchants: 1, stores: 1 }],
    recentMerchants: [{ id: '1', full_name: 'Merchant', email: 'x'.repeat(60) + '@example.test', created_at: '2026-01-01' }],
} } : path.includes('/orders?') ? {
  ok: true, data: { total: 1, items: [{
    id: 'one', order_number: 1111, currency: 'USD', payment_method: 'Manual', payment_status: 'pending',
    fulfilment_status: 'unfulfilled', status: 'open', placed_at: '2026-01-01', total_cents: 2400,
    email: 'buyer@example.test', customer_note: 'A'.repeat(100),
  }] },
} : path.includes('/orders/payment-review?') ? { ok: true, data: {
  checked: 3, flagged: 1, offset: 0, limit: 20,
  totals: [
    { provider: 'paypal', currency: 'JMD', orders: 1, gross: '9007199254740993', refunds: '0', net: '9007199254740993' },
    { provider: 'stripe', currency: 'USD', orders: 1, gross: '2400', refunds: '600', net: '1800' },
  ],
  items: [{ id: 'example', number: 312, placed: '2026-01-01', provider: 'paypal', issues: ['refund_records'] }],
} } : path.endsWith('/order-products') ? { ok: true, data: { items: [] } } : ({
  ok: true, data: {
    order: {
      id: 'order', order_number: 1234, currency: 'USD', payment_method: 'stripe', payment_status: 'partially_refunded',
      refunded_cents: 600, refund_pending: false,
      fulfilment_status: 'partial', status: 'open', placed_at: '2026-01-01', paid_at: '2026-01-02',
      subtotal_cents: 2400, total_cents: 2400, shipping_cents: 0, tax_cents: 0, discount_cents: 0,
      customer_note: 'N'.repeat(250), email: 'customer@example.test',
    },
    items: [{ id: 'line', title: 'P'.repeat(120), quantity: 2, unit_price_cents: 1200 }],
    fulfillments: [{ id: 'first', created_at: '2026-01-03', tracking_number: 'T'.repeat(120),
      notification_status: 'skipped', items: [{ order_item_id: 'line', quantity: 1 }] }],
    currency: 'USD', setupChecklist: [], series: [], previousSeries: [], topProducts: [],
    metrics: Object.fromEntries(['totalSales','orders','visitors','conversionRate'].map(key =>
      [key, { value: 10, change: null }])),
    recentOrders: [{ id: '1', order_number: 1, email: 'buyer@example.com', total_cents: 2400,
      currency: 'USD', payment_status: 'paid', fulfilment_status: 'unfulfilled', placed_at: '2026-01-01' }],
  },
}) }));

const sections = createFashionThemeSections('New arrivals', 'Our latest collection');
const products = Array.from({ length: 6 }, (_, i) => ({
  id: String(i), title: 'Cotton shirt ' + i, price: '$24', href: '/products/' + i,
}));
const common = { storeName: 'Sample shop', policies: [], pages: [], products };

async function renderFixture() {
  const admin = await AdminShell({ children: await AdminOverview({ searchParams: Promise.resolve({}) }) });
  const review = await PaymentReview({ searchParams: Promise.resolve({}) });
  const orders = await OrdersPage({ searchParams: Promise.resolve({}) });
  const detail = await OrderDetailPage({ params: Promise.resolve({ orderId: 'order' }), searchParams: Promise.resolve({}) });
  const dashboard = await Dashboard({ searchParams: Promise.resolve({ from: '2026-01-01', to: '2026-01-10' }) });
  return renderToStaticMarkup(<>
    <StorefrontCanvas {...common} theme="fashion-snapshop" sections={[...sections, {
      id: 'responsive-message', type: 'rich-text', enabled: true,
      settings: { heading: 'A'.repeat(100), element_heading_mobile_size: 23, element_heading_tablet_size: 31, element_heading_desktop_size: 43 },
    }, {
      id: 'desktop-message', type: 'announcement', enabled: true,
      settings: { text: 'Desktop only', showOnMobile: false, showOnTablet: false },
    }]} base="/shop/sample"/>
    <div className="snap-workspace">
      <main className="p-4">{dashboard}</main>
      <div id="order-list" className="p-4">{orders}</div>
      <div id="review" className="p-4">{review}</div>
      <div id="order-detail" className="p-4">{detail}</div>
      <VisualEditor {...common} storeSlug="sample" storeUrl="/shop/sample" currency="USD"
        customCodeActive={false} design={{ theme: 'fashion-snapshop', layout: 'bold-streetwear' }}
        homeLayoutSaved initialSections={sections} pageSectionLayouts={{}} contentPages={[]}
        catalogFilterSettings={defaultCatalogFilterSettings} cartSettings={defaultStorefrontCartSettings}
        headline="New arrivals" description="Our latest collection"/>
    </div>
    {admin}
  </>);
}

it('renders the editor tools, page selector and accessible product rails', async () => {
  const markup = await renderFixture();
  expect(markup).toContain('aria-label="Search workspace"');
  expect(markup).toContain('href="/admin/merchants"');
  expect(markup).not.toMatch(/href="\/admin\/(support|settings|themes)/);
  expect(markup).toContain('aria-controls="editor-panel"');
  expect(markup).toContain('aria-label="Order history"');
  expect(markup.indexOf('Payment received')).toBeGreaterThan(markup.indexOf('Order placed'));
  expect(markup.indexOf('Shipment created')).toBeGreaterThan(markup.indexOf('Payment received'));
  expect(markup).not.toContain('Shipment email sent');
  expect(markup).toContain('max="18.00"');
  expect(markup).toContain('90,071,992,547,409.93');
  expect(markup).toContain('PayPal refund receipts disagree');
  expect(markup).toContain('href="/orders/example"');
  expect(markup).toContain('aria-haspopup="listbox"');
  expect(markup).toContain('class="ssc-product-grid" role="region"');
});

it('renders the themed storefront header above the full cart on older stores', async () => {
  const request = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({
    name: 'Sample shop', currency: 'USD', products: [],
    theme: {
      design: { theme: 'fashion-snapshop' },
      sections: createFashionThemeSections('New arrivals', 'Our latest collection'),
      cartSettings: { ...defaultStorefrontCartSettings, mode: 'page' },
    },
  }));
  try {
    const markup = renderToStaticMarkup(await PublicCartPage({ params: Promise.resolve({ slug: 'sample' }) }));
    expect(markup).toMatch(/<header[^>]*class="ssc-header"[^>]*>.*<\/header>.*<main class="snap-cart-page">/s);
    expect(markup).toContain('href="/shop/sample/cart"');
  } finally {
    request.mockRestore();
  }
});

// Set CHROME_BIN after next build. Measure the actual generated CSS at CSS pixel widths.
it.runIf(process.env.CHROME_BIN)('keeps swipe gestures inside the rails on narrow screens', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'snapshop-layout-'));
  try {
    const assets = '.next/static';
    const styles = readdirSync(assets, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.css'))
      .map(name => readFileSync(join(assets, name), 'utf8'))
      .sort((a,b) => Number(a.includes('.snap-workspace')) - Number(b.includes('.snap-workspace'))).join('\n');
    const fixture = '<style>' + styles + '</style>' + await renderFixture();
    if (process.env.SNAPSHOP_ADMIN_PREVIEW === '1') {
      const admin = await AdminShell({ children: await AdminOverview({ searchParams: Promise.resolve({}) }) });
      writeFileSync(join(tmpdir(), 'snapshop-admin-preview.html'),
        '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
        styles + '</style><body>' + renderToStaticMarkup(admin));
    }
    if (process.env.SNAPSHOP_PHONE_CHECK === '1') {
      const page = await PaymentReview({ searchParams: Promise.resolve({}) });
      const markup = renderToStaticMarkup(<div className="snap-workspace"><main className="p-4">{page}</main></div>);
      // Standalone fixture for a phone without a development server or merchant credentials.
      writeFileSync('payment-review-phone.html', `<!doctype html><html lang="en"><head>
        <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
        <title>KwikPages phone check</title><style>${styles}</style></head><body>
        <aside class="bg-gray-900 p-4 text-sm text-white"><b>Phone check · sample data</b>
        <p>Swipe between the payment cards. Rotate the phone and check the width again. Links are disabled.</p>
        <output id="result" aria-live="polite"></output></aside>${markup}
        <script>
          const rail = document.querySelector('[aria-label="Totals by provider and currency"]');
          const result = document.getElementById('result');
          document.querySelectorAll('a').forEach(link => link.removeAttribute('href'));
          let touched = false, moved = false, start = 0;
          function measure() {
            const width = document.documentElement.clientWidth;
            const fits = document.documentElement.scrollWidth <= width && window.scrollX === 0;
            const state = rail.scrollWidth <= rail.clientWidth ? 'Cards fit side by side'
              : moved ? 'Touch scroll detected' : 'Waiting for a swipe';
            result.textContent = width + 'px · ' + (fits ? 'Page fits' : 'Page overflows') + ' · ' + state;
          }
          rail.addEventListener('touchstart', () => { touched = true; start = rail.scrollLeft; }, { passive: true });
          rail.addEventListener('scroll', () => {
            if (touched && Math.abs(rail.scrollLeft - start) > 30) moved = true;
            measure();
          }, { passive: true });
          window.addEventListener('resize', () => { touched = moved = false; measure(); });
          measure();
        </script></body></html>`);
    }
    const file = join(dir, 'layout.html');
    writeFileSync(file, `<!doctype html><body><script>
      const failures = [];
      for (const width of [320, 360, 390, 430, 768, 900, 1280]) {
        const frame = document.createElement('iframe');
        frame.width = width;
        frame.height = 780;
        document.body.append(frame);
        const doc = frame.contentDocument;
        doc.open();
        doc.write('<!doctype html>' + ${JSON.stringify(fixture).replaceAll('<', '\\u003c')});
        doc.close();
        const editor = doc.querySelector('.ssc-editor-shell');
        const check = (ok, label) => { if (!ok) failures.push(width + ' ' + label); };
        check(doc.documentElement.scrollWidth <= width, 'page');
        const admin = doc.querySelector('.snap-admin main');
        check(admin.scrollWidth <= admin.clientWidth, 'admin overview');
        if (width < 600) {
          const metrics = admin.querySelector('.snap-admin-metrics');
          metrics.scrollLeft = metrics.scrollWidth;
          check(metrics.scrollLeft > 0, 'admin metrics swipe');

          editor.style.display = 'none';
          const header = admin.previousElementSibling;
          header.scrollIntoView();
          const trigger = header.querySelector('button[aria-label="Open admin navigation menu"]');
          const menu = doc.getElementById(trigger.getAttribute('aria-controls'));
          menu.hidden = false;
          const links = menu.querySelector('ul');
          while (links.children.length < 15) links.append(links.lastElementChild.cloneNode(true));
          const bounds = menu.getBoundingClientRect();
          check(bounds.top >= Math.max(0, header.getBoundingClientRect().bottom) && bounds.bottom <= 780, 'admin menu fits below the header');
          const firstLink = menu.querySelector('a');
          const linkBounds = firstLink.getBoundingClientRect();
          check(linkBounds.top >= bounds.top, 'first admin link visible');
          const chart = admin.querySelector('.recharts-responsive-container').parentElement;
          chart.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;z-index:999" class="test-chart-tooltip"></div>');
          check(firstLink.contains(doc.elementFromPoint(linkBounds.left + 20, linkBounds.top + 20)), 'admin menu above chart');
          chart.querySelector('.test-chart-tooltip').remove();
          menu.scrollTop = menu.scrollHeight;
          check(menu.scrollTop > 0 && links.lastElementChild.getBoundingClientRect().bottom <= bounds.bottom, 'last admin link reachable');
          menu.hidden = true;
          doc.documentElement.scrollTop = 0;
          editor.style.display = '';
        }
        const review = doc.querySelector('#review');
        const totals = review.querySelector('[role="region"]');
        check(review.scrollWidth <= review.clientWidth, 'review width');
        for (const card of totals.children) check(card.scrollWidth <= card.clientWidth, 'payment card');
        if (width < 600) {
          totals.scrollLeft = totals.scrollWidth;
          check(totals.scrollLeft > 0 && doc.documentElement.scrollLeft === 0, 'payment totals swipe');
        }
        const views = doc.querySelector('nav[aria-label="Order views"]');
        check(views.clientWidth > 0 && views.clientWidth <= width, 'order tabs');
        if (width === 320) {
          views.scrollLeft = views.scrollWidth;
          check(views.scrollLeft > 0 && doc.documentElement.scrollLeft === 0, 'order tab swipe');
        }
        for (const el of doc.querySelectorAll('#order-detail, #order-detail [aria-label="Order history"], #order-detail form')) {
          check(el.scrollWidth <= el.clientWidth + 1, 'order ' + el.tagName);
        }
        const heading = doc.querySelector('[data-section-id="responsive-message"] [data-element="heading"]');
        const fontSize = frame.contentWindow.getComputedStyle(heading).fontSize;
        const canvasWidth = heading.closest('.ssc-storefront').clientWidth;
        check(fontSize === (canvasWidth <= 760 ? '23px' : canvasWidth <= 1024 ? '31px' : '43px'), 'font ' + fontSize);
        check(heading.scrollWidth <= heading.clientWidth + 1, 'heading overflow');
        const message = doc.querySelector('[data-section-id="desktop-message"]');
        check(Boolean(message.offsetWidth) === (width > 1024), 'responsive visibility');
        for (const selector of ['.ssc-editor-topbar', '.ssc-editor-device-preview']) {
          const el = doc.querySelector(selector);
          check(el.clientWidth > 0 && el.scrollWidth <= el.clientWidth, selector);
        }
        for (const selector of ['.ssc-editor-rail', '.ssc-product-grid', '.snap-metrics']) {
          if (width > 600) continue;
          const el = doc.querySelector(selector);
          el.scrollLeft = el.scrollWidth;
          check(el.scrollLeft > 0 && doc.documentElement.scrollLeft === 0, selector);
        }
        if (width < 600) {
          const grid = doc.querySelector('.ssc-product-grid');
          grid.closest('.ssc-section-wrap').dataset.mobileGrid = 'true';
          check(grid.scrollWidth <= grid.clientWidth, 'grid override');
        }
        editor.dataset.toolsOpen = 'true';
        const panel = doc.querySelector('#editor-panel');
        check(panel.clientWidth > 0 && panel.scrollWidth <= panel.clientWidth, 'panel');
        frame.remove();
      }
      document.body.textContent = failures.join(', ') || 'layout passed';
    </script>`);
    const html = execFileSync(process.env.CHROME_BIN!, ['--headless', '--disable-gpu',
      '--no-first-run', '--disable-background-networking', '--user-data-dir=' + dir,
      '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', timeout: 45000, windowsHide: true });
    expect(html).toContain('<body>layout passed</body>');
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}, 60000);

it.runIf(process.env.CHROME_BIN)('fits each preview viewport and scrolls inside the iframe', () => {
  const dir = mkdtempSync(join(tmpdir(), 'snapshop-mobile-preview-'));
  try {
    const layoutCss = readFileSync('src/app/responsive.css', 'utf8');
    const cartCss = readFileSync('src/components/theme-demo/shopping-bag.css', 'utf8');
    const storefront = `<!doctype html><style>${layoutCss}${cartCss} body{margin:0}</style>
      <div class="ssc-theme-preview">
        <div style="height:32px">Announcement</div>
        <header style="position:sticky;top:0;height:80px">Store header</header>
        <div style="height:2400px">Storefront content</div>
      </div>`;
    const file = join(dir, 'preview.html');
    writeFileSync(file, `<!doctype html><body><style>${layoutCss}
      .ssc-editor-preview-stage{display:flex;justify-content:center;width:320px;height:520px;padding:8px;overflow:auto}
      .ssc-editor-preview-frame{display:block;width:100%;border:0}
    </style><script>
      const stage = document.createElement('div');
      stage.className = 'ssc-editor-preview-stage';
      stage.innerHTML = '<div class="ssc-editor-device-preview"><div class="ssc-editor-preview-screen"><iframe class="ssc-editor-preview-frame"></iframe></div></div>';
      document.body.append(stage);
      const phone = stage.firstElementChild;
      const iframe = phone.querySelector('iframe');
      const storefront = iframe.contentDocument;
      storefront.open();
      storefront.write(${JSON.stringify(storefront).replaceAll('<', '\\u003c')});
      storefront.close();
      const viewport = iframe.contentWindow;
      storefront.documentElement.setAttribute('data-editor-hide-scrollbar', '');
      const fit = ${fitPreview.toString()};
      const checks = [];
      for (const [device, width] of [['desktop', 1080], ['tablet', 820], ['mobile', 390]]) {
        stage.dataset.device = phone.dataset.device = device;
        fit(phone, stage, device);
        const box = phone.getBoundingClientRect();
        const frame = iframe.getBoundingClientRect();
        checks.push(
          [viewport.innerWidth === width, device + ' iframe viewport ' + viewport.innerWidth],
          [Math.abs(frame.width / box.width - (device === 'mobile' ? 390 / 406 : 1)) < .01, device + ' fills frame width'],
          [Math.abs(frame.height / box.height - (device === 'mobile' ? 844 / 860 : 1)) < .01, device + ' fills frame height'],
          [box.height <= 521 && box.width <= 321, device + ' fits stage'],
          [device === 'mobile' ? viewport.innerHeight === 844 : Math.abs(frame.height - 520) < 1, device + ' uses available height'],
          [viewport.getComputedStyle(storefront.documentElement).scrollbarWidth === 'none', device + ' scrollbar is hidden'],
        );
      }
      viewport.scrollTo(0, 650);
      checks.push([Math.abs(viewport.scrollY - 650) < 1 && stage.scrollTop === 0, 'storefront scroll ' + viewport.scrollY + ' and outer scroll ' + stage.scrollTop]);
      const preview = storefront.querySelector('.ssc-theme-preview');
      preview.insertAdjacentHTML('beforeend', '<div class="snap-cart-surface is-drawer is-editor-mobile-preview" data-animation="slide"><button class="snap-cart-overlay"></button><section class="snap-cart-panel"><div style="height:1500px;flex:none">Cart items</div></section></div>');
      const surface = storefront.querySelector('.snap-cart-surface');
      const panel = surface.querySelector('.snap-cart-panel');
      const header = storefront.querySelector('header');
      const position = ${positionStorefrontOverlay.toString()};
      panel.style.animation = 'none';
      position(surface, header);
      const rect = panel.getBoundingClientRect();
      checks.push(
        [Math.abs(viewport.scrollY - 650) < 1 && rect.top === header.getBoundingClientRect().bottom, 'drawer starts below the sticky header'],
        [rect.bottom === viewport.innerHeight, 'drawer ends at the bottom of the preview'],
        [surface.querySelector('.snap-cart-overlay').getBoundingClientRect().top === rect.top, 'cart backdrop leaves the header uncovered'],
        [rect.width < viewport.innerWidth && rect.left > 0, 'right drawer leaves some of the storefront visible'],
        [panel.scrollHeight > panel.clientHeight, 'cart items can scroll inside the panel'],
      );
      surface.classList.add('is-left');
      checks.push([panel.getBoundingClientRect().left === 0, 'left drawer opens from the selected side']);
      surface.classList.replace('is-drawer', 'is-popout');
      surface.classList.remove('is-left');
      header.style.height = '116px';
      position(surface, header);
      const popout = panel.getBoundingClientRect();
      checks.push(
        [popout.top >= header.getBoundingClientRect().bottom, 'popout follows a taller header'],
        [popout.bottom <= viewport.innerHeight, 'popout fits in the space below the header'],
      );
      document.body.textContent = checks.filter(([pass]) => !pass).map(([, label]) => label).join(', ') || 'phone preview passed';
    </script>`);
    const html = execFileSync(process.env.CHROME_BIN!, ['--headless', '--disable-gpu', '--no-first-run',
      '--disable-background-networking', '--user-data-dir=' + dir, '--dump-dom', pathToFileURL(file).href],
    { encoding: 'utf8', timeout: 45000, windowsHide: true });
    expect(html).toContain('<body>phone preview passed</body>');
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}, 60000);
