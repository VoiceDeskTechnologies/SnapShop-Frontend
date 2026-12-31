export interface HelpArticle { slug: string; title: string; category: string; summary: string; sections: { heading: string; body: string }[] }

export const helpArticles: HelpArticle[] = [
  { slug: 'launch-your-store', title: 'Launch your store from setup to publish', category: 'Getting started', summary: 'A step-by-step path from creating a store to sharing its storefront.', sections: [
    { heading: 'Set up your workspace', body: 'Choose your store name, country and currency in Settings. Add a store description and contact address so customers can identify who operates the shop. Invite teammates from Settings → Users and assign only the access they need.' },
    { heading: 'Add products and collections', body: 'Open Products to create products, variants, prices, images and inventory. Keep product titles and variant options clear. Add product tags to group related products; storefront collection links are built from your active catalog and tags.' },
    { heading: 'Design the storefront', body: 'Open Online Store → Themes to preview a theme, then use the editor to arrange sections, upload a logo and hero image, and preview desktop, tablet and mobile layouts. Save the draft, review the public preview, then publish when the pages and policies are ready.' },
    { heading: 'Prepare checkout before launch', body: 'Add shipping zones and rates, set the tax behavior that applies to your business, create any discount codes, and connect the payment account you intend to use. Place a sandbox order before moving payment credentials to live mode.' },
  ] },
  { slug: 'add-products-and-inventory', title: 'Products, variants and inventory', category: 'Products', summary: 'Keep product options, stock and storefront listings in sync.', sections: [
    { heading: 'Product records', body: 'A product has a title, handle, description, product type, vendor, tags, images and one or more variants. A variant carries its own SKU, option values, price and inventory. Use descriptive option names such as Size or Finish.' },
    { heading: 'Availability', body: 'The storefront only enables add-to-bag when a product has a valid price and an available variant. Check the product and inventory location when a variant appears unavailable. Avoid promising stock that is not recorded in the inventory workspace.' },
    { heading: 'Product images', body: 'Use clear, well-lit product photography, consistent crops and descriptive alternative text. Images should show the item customers receive. Avoid uploading material you do not own or have permission to use.' },
  ] },
  { slug: 'edit-and-publish-themes', title: 'Edit, preview and publish a theme', category: 'Storefront', summary: 'Understand how theme drafts, page sections and publishing work.', sections: [
    { heading: 'Choose a theme', body: 'Browse the Theme Store, check its price and features, and open its interactive preview. Free themes can be installed directly. A paid theme must be purchased for the selected store before installation.' },
    { heading: 'Customize sections', body: 'The visual editor lets you reorder, add, edit, duplicate and remove available sections. Upload a store logo and hero image to use your own brand photography. Premium themes include additional section types and niche layouts.' },
    { heading: 'Publish deliberately', body: 'Saving creates a draft. Publishing moves the draft storefront and theme code live. Preview the published pages, product links, mobile layout, policies and checkout before sharing your store URL.' },
  ] },
  { slug: 'connect-payments', title: 'Connect PayPal and prepare checkout', category: 'Payments', summary: 'Connect a merchant PayPal account and verify checkout settings.', sections: [
    { heading: 'Connect your merchant account', body: 'Open Settings → Payments and choose Connect PayPal. Sign in to the PayPal account that should receive your store payments and approve the connection. The platform connection must be configured and approved for merchant onboarding to complete.' },
    { heading: 'Enable the storefront button', body: 'Enable PayPal in Settings → Payments, then open the storefront editor and turn on Show PayPal at checkout. Publish your storefront after saving the editor setting. The button is shown only when the account is connected and eligible.' },
    { heading: 'Card fields and testing', body: 'The PayPal debit or credit card fields appear only when PayPal enables Advanced Card Payments for the connected account and region. Otherwise customers see the regular PayPal checkout. Test with sandbox credentials before enabling live transactions.' },
    { heading: 'Platform purchases', body: 'Paid KwikPages plans renew automatically through Stripe Billing and can be canceled at the end of the current period. Paid theme purchases are one-time PayPal payments. Store order proceeds are processed through the merchant account connected to that storefront.' },
  ] },
  { slug: 'shipping-and-taxes', title: 'Configure shipping, delivery and taxes', category: 'Orders', summary: 'Set realistic checkout options for the regions you serve.', sections: [
    { heading: 'Shipping zones and rates', body: 'Create active shipping zones for the countries or regions you serve, then add flat or free rates and delivery estimates. Checkout displays applicable configured rates after the customer enters an address. Carrier-calculated labels require a separate provider integration.' },
    { heading: 'Tax settings', body: 'Choose tax destinations in Settings. Checkout uses the published country VAT/GST snapshot and public US state/county rates where available, with a merchant fallback rate for countries not covered. Confirm rates, registrations, exemptions, and tax-inclusive versus tax-exclusive pricing with your tax authority or adviser.' },
    { heading: 'Preview the quote', body: 'Use checkout preview to confirm item totals, applied discounts, shipping, tax and final total. Update the quote settings if a delivery destination does not match a configured zone.' },
  ] },
  { slug: 'discount-codes', title: 'Create and manage discount codes', category: 'Marketing', summary: 'Set code rules and see how discounts appear at checkout.', sections: [
    { heading: 'Create a code', body: 'Open Marketing → Discounts. Choose a unique code, percentage or fixed discount, minimum order value, optional usage limit, start time and expiry. Keep the code easy to communicate and hard to confuse with another promotion.' },
    { heading: 'Test eligibility', body: 'The checkout quote validates that a code is active, within its date range, meets its minimum subtotal and is in the store currency where applicable. The eligible discount appears in the order breakdown before payment.' },
  ] },
  { slug: 'manage-orders', title: 'Find, review and fulfill orders', category: 'Orders', summary: 'Follow an order from payment through fulfillment.', sections: [
    { heading: 'Review the order', body: 'Open Orders to search and review the customer, line items, payment status, totals and shipping details. A successful PayPal capture marks the payment as paid; a pending checkout is not a confirmed payment.' },
    { heading: 'Fulfillment', body: 'Confirm stock and delivery details before packing. Update fulfillment status when the order is prepared or shipped and share tracking details through the available order workflow. Keep customer communication attached to the correct order.' },
    { heading: 'Refunds and disputes', body: 'Use PayPal to review and process eligible refunds or disputes under your merchant agreement. Keep the platform order record accurate and retain supporting fulfillment records.' },
  ] },
  { slug: 'custom-domains', title: 'Connect a custom domain', category: 'Storefront', summary: 'Add a domain and complete DNS verification.', sections: [
    { heading: 'Add and verify', body: 'Open Settings → Domains and add a domain you control. Follow the exact DNS records shown for that domain. Verification proves control; DNS propagation and certificate provisioning can take time.' },
    { heading: 'Check the live address', body: 'After verification and activation, open the domain from a private browser window, confirm HTTPS works and check key links. Keep the KwikPages storefront address available as a recovery path.' },
  ] },
  { slug: 'invite-and-manage-team', title: 'Invite teammates and manage access', category: 'Account', summary: 'Give each teammate the right store role.', sections: [
    { heading: 'Invite a teammate', body: 'Open Settings → Users to invite a teammate by email and select a role. The invitation is tied to that store. Ask the teammate to use an individual account rather than sharing a password.' },
    { heading: 'Review access regularly', body: 'Remove access when a teammate no longer needs it, and review permissions after role changes. Store roles limit which operational areas a member can manage.' },
  ] },
  { slug: 'buy-or-renew-a-plan', title: 'Buy or renew a KwikPages plan', category: 'Billing', summary: 'Understand one-time plan payments and renewal.', sections: [
    { heading: 'Choose a plan', body: 'Open Billing Plan to compare available plans and select a monthly or annual term. The plan is paid in one transaction through KwikPages PayPal checkout.' },
    { heading: 'Renewal', body: 'Paid plans renew automatically through Stripe Billing. You can cancel at the end of the current billing period or resume a scheduled cancellation from Billing & plans.' },
  ] },
  { slug: 'forum-guidelines', title: 'Ask a useful community question', category: 'Community', summary: 'Get better answers from other KwikPages merchants.', sections: [
    { heading: 'Search before posting', body: 'Search the help articles and forum first. Include the page or workflow you were using, what you expected, what happened and any error text. Never include passwords, private customer data, payment card details or API secrets.' },
    { heading: 'Reply with context', body: 'Be respectful, explain which steps you tried and distinguish confirmed product behavior from a suggestion. Do not post another merchant’s customer information or confidential business details.' },
  ] },
];

export function getHelpArticle(slug: string) { return helpArticles.find((article) => article.slug === slug); }
