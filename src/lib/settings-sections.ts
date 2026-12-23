export interface SettingsField {
  key: string;
  label: string;
  type: 'text' | 'email' | 'url' | 'number' | 'color' | 'textarea' | 'checkbox' | 'select';
  help?: string;
  placeholder?: string;
  defaultValue?: string | boolean;
  options?: { value: string; label: string }[];
}

export interface SettingsGroup {
  title: string;
  description: string;
  fields: SettingsField[];
}

export interface SettingsSection {
  title: string;
  description: string;
  status: string;
  groups: SettingsGroup[];
  notes: { title: string; body: string }[];
}

const select = (key: string, label: string, options: SettingsField['options'], help: string): SettingsField => ({ key, label, type: 'select', options, help });
const text = (key: string, label: string, help: string, placeholder = ''): SettingsField => ({ key, label, type: 'text', help, placeholder });
const check = (key: string, label: string, help: string): SettingsField => ({ key, label, type: 'checkbox', help, defaultValue: false });

export const SETTINGS_SECTIONS: Record<string, SettingsSection> = {
  billing: {
    title: 'Billing',
    description: 'Manage your billing contact and purchase order details.',
    status: 'No subscription invoices are available because subscription billing is not connected.',
    groups: [
      { title: 'Billing profile', description: 'The business details to use on future billing documents.', fields: [text('billing_name', 'Billing name', 'Name shown on billing documents.'), { key: 'billing_email', label: 'Billing email', type: 'email', help: 'Address for billing correspondence.' }, text('billing_address', 'Billing address', 'Street address and locality.'), text('billing_tax_id', 'Tax or business ID', 'Optional identifier for billing records.')] },
      { title: 'Purchase orders', description: 'Reference details your team uses when tracking expenses.', fields: [text('purchase_order_prefix', 'Purchase order prefix', 'Optional prefix for your own records.', 'e.g. PO-'), text('purchase_order_default', 'Default purchase order', 'Optional reference to apply to future invoices.'), select('billing_currency', 'Preferred billing currency', [{ value: 'USD', label: 'USD — US Dollar' }, { value: 'JMD', label: 'JMD — Jamaican Dollar' }, { value: 'GBP', label: 'GBP — Pound Sterling' }], 'Display preference only; it does not change subscription charges.')] },
    ],
    notes: [{ title: 'Invoice history', body: 'Invoices will appear here after subscription billing is connected.' }, { title: 'Payment method', body: 'No billing payment method is stored in SnapShop.' }],
  },
  payments: {
    title: 'Payments', description: 'Choose which payment methods your store plans to offer and keep provider setup in one place.',
    status: 'Provider choices are saved, but checkout cannot accept payments until Snap Payments, Stripe, or PayPal is connected to verified payment and order services.',
    groups: [
      { title: 'Payment methods', description: 'Select providers you intend to offer. A selected method is a setup preference, not a live connection.', fields: [select('payment_provider', 'Primary provider', [{ value: 'none', label: 'Choose a provider' }, { value: 'snap_payments', label: 'Snap Payments' }, { value: 'stripe', label: 'Stripe' }, { value: 'paypal', label: 'PayPal' }], 'Snap Payments is SnapShop’s in-house gateway; its API contract and credentials must be configured server-side.'), check('payment_snap_enabled', 'Offer Snap Payments', 'In-house gateway; connection is pending.'), check('payment_stripe_enabled', 'Offer Stripe', 'Requires a connected Stripe account and verified webhooks.'), check('payment_paypal_enabled', 'Offer PayPal', 'Requires a connected PayPal merchant account and verified webhooks.'), check('payment_cash_on_delivery', 'Offer cash on delivery', 'Only enable after delivery and order confirmation workflows are available.'), select('capture_method', 'Capture method', [{ value: 'automatic', label: 'Capture automatically' }, { value: 'manual', label: 'Authorize, then capture' }], 'Preference for a future provider connection.'), text('statement_descriptor', 'Statement descriptor', 'A short business name customers may recognize on statements.', 'Your business name')] },
      { title: 'Customer payment support', description: 'Contact details to show in your payment operations checklist.', fields: [{ key: 'payment_support_email', label: 'Support email', type: 'email', help: 'Customer-facing payment questions contact.' }, text('payment_support_phone', 'Support phone', 'Optional customer support contact number.')] },
    ],
    notes: [{ title: 'Snap Payments', body: 'The in-house gateway is listed as the primary option. Live processing requires API documentation, merchant credentials, server-side authorization and capture, signed webhook verification, and refunds before checkout can be enabled.' }, { title: 'Stripe and PayPal', body: 'These options can be configured after merchant OAuth/API credentials and provider callbacks are implemented. Never paste secret keys into store preferences.' }, { title: 'Test transactions', body: 'No test transaction can be accepted until an actual provider adapter and verified callback are connected.' }],
  },
  shipping: {
    title: 'Shipping', description: 'Set your shipping origin and choose the delivery services you plan to offer.',
    status: 'Shipping options are saved as setup preferences. Checkout rates, labels, tracking, and pickup validation are not connected yet.',
    groups: [
      { title: 'Shipping origin', description: 'Where orders are expected to ship from.', fields: [text('shipping_origin_name', 'Origin name', 'Business or warehouse name.'), text('shipping_origin_address', 'Address', 'Street address.'), text('shipping_origin_city', 'City or town', 'Origin locality.'), text('shipping_origin_postal', 'Postal code', 'Postal or ZIP code.'), text('shipping_origin_country', 'Country code', 'Two-letter country code.', 'JM')] },
      { title: 'Delivery services', description: 'Choose the providers you intend to offer. Selecting a service does not claim that its rates or labels are connected.', fields: [check('shipping_usps_enabled', 'Offer USPS', 'Requires a USPS API account.'), check('shipping_ups_enabled', 'Offer UPS', 'Requires a UPS account and API setup.'), check('shipping_fedex_enabled', 'Offer FedEx', 'Requires a FedEx account and API setup.'), check('shipping_tara_enabled', 'Offer TARA Couriers', 'Requires confirmed coverage, merchant rates, and a booking workflow.'), check('shipping_knutsford_enabled', 'Offer Knutsford Express', 'Jamaican courier branch presets are included below.'), check('shipping_local_delivery_enabled', 'Offer local delivery', 'Requires a delivery area and fee.'), check('shipping_store_pickup_enabled', 'Offer store pickup', 'Requires an active store location and pickup-ready workflow.'), select('shipping_rate_mode', 'Rate mode', [{ value: 'carrier', label: 'Carrier calculated (when connected)' }, { value: 'flat', label: 'Flat rate (manual)' }, { value: 'free', label: 'Free shipping' }], 'Saved as a preference; checkout is not yet calculating rates.'), text('shipping_flat_rate', 'Flat rate amount', 'Amount in store currency.', '0.00')] },
      { title: 'Knutsford Express courier branches (Jamaica)', description: 'Preset service locations. Keep the list or edit it to reflect the branches your merchant account serves.', fields: [{ key: 'knutsford_jamaica_locations', label: 'Courier locations', type: 'textarea', help: 'Built-in Jamaica branch list. Checkout selection requires courier quote and booking services.', defaultValue: 'Angels (Spanish Town)\nDrax Hall\nFalmouth\nGutters\nHarbour View\nNew Kingston\nLuana\nLucea\nMandeville\nMay Pen\nMontego Bay Pier 1\nMontego Bay Airport\nNegril\nOcho Rios\nPort Antonio\nPort Maria\nPortmore\nSavanna-la-Mar\nWashington Boulevard' }] },
      { title: 'Delivery preferences', description: 'Record how you plan to fulfill orders.', fields: [text('processing_time', 'Order processing time', 'Typical time before dispatch.', '1–3 business days'), text('free_shipping_threshold', 'Free shipping threshold', 'Optional order total threshold.', '0.00'), text('shipping_zone_notes', 'Shipping regions', 'List the countries or regions you serve.', 'e.g. Jamaica, United States')] },
    ],
    notes: [{ title: 'Carrier setup', body: 'USPS and FedEx need carrier API accounts. TARA and Knutsford need verified merchant rates, service coverage, and booking/label workflows. SnapShop will not show estimated rates as carrier quotes until those services are connected.' }, { title: 'Shipping policy', body: 'Use Policies to publish delivery details customers can read. The saved methods here do not yet create labels or calculate checkout totals.' }],
  },
  taxes: {
    title: 'Taxes & duties', description: 'Record tax collection preferences and registration details.',
    status: 'Checkout uses public country VAT/GST rates and public US state/county rates where available. Product exemptions and tax registration requirements are not resolved.',
    groups: [
      { title: 'Tax preferences', description: 'Set manual rates for checkout destinations.', fields: [check('tax_collection_enabled', 'Collect the configured tax', 'When enabled, checkout applies configured rates.'), text('tax_rate_percent', 'Tax rate (%)', 'Fallback rate applied where no destination-specific rate is set.', '0.00'), text('tax_country_codes', 'Tax countries', 'Selected two-letter country codes.', ''), text('tax_jurisdictions', 'Tax jurisdiction rules', 'Saved country, state, and county rate rules.', ''), select('tax_price_behavior', 'Product price tax behavior', [{ value: 'exclusive', label: 'Prices exclude tax' }, { value: 'inclusive', label: 'Prices include tax' }], 'Checkout currently treats product prices as tax-exclusive.'), text('tax_home_region', 'Home tax region', 'Primary region for tax review.'), text('tax_registration_id', 'Tax registration ID', 'Optional registration reference.')] },
      { title: 'Duties and import taxes', description: 'Keep cross-border tax notes with your store settings.', fields: [check('duties_collection_enabled', 'Plan to collect duties', 'Preference only; duties are not calculated.'), text('tax_advisor_contact', 'Tax advisor contact', 'Optional internal contact for tax questions.'), { key: 'tax_notes', label: 'Tax notes', type: 'textarea', help: 'Internal notes about regions or registrations.' }] },
    ],
    notes: [{ title: 'Tax reports', body: 'SnapShop does not currently generate tax reports.' }, { title: 'Review requirements', body: 'Confirm collection rules with a qualified local tax professional.' }],
  },
  checkout: {
    title: 'Checkout',
    description: 'Customize the shared shipping and payment experience used by every storefront theme.',
    status: 'Your checkout branding and customer information preferences are applied to the live shared checkout.',
    groups: [
      { title: 'Checkout appearance', description: 'Keep the checkout recognizable as your store, with a focused layout that works on phones and desktops.', fields: [check('checkout_show_store_logo', 'Show my store logo', 'Upload or replace the logo in Online Store > Theme editor > Store header.'), { key: 'checkout_logo_width', label: 'Logo width (pixels)', type: 'number', help: 'The logo keeps its original proportions.', defaultValue: '180' }, { key: 'checkout_background_color', label: 'Page background', type: 'color', help: 'Background behind the shipping form and order summary.', defaultValue: '#f5f5f4' }, { key: 'checkout_panel_color', label: 'Order summary background', type: 'color', help: 'Background for the order summary panel.', defaultValue: '#f1f1ef' }, { key: 'checkout_accent_color', label: 'Buttons and links', type: 'color', help: 'Used for the primary checkout action and active step.', defaultValue: '#292929' }, { key: 'checkout_text_color', label: 'Checkout text', type: 'color', help: 'Primary text color for checkout.', defaultValue: '#202124' }] },
      { title: 'Customer information', description: 'Record the details your checkout should request when the shared checkout engine supports these options.', fields: [select('checkout_contact_method', 'Customer contact method', [{ value: 'email', label: 'Email' }, { value: 'phone', label: 'Phone' }], 'Preference only; checkout currently does not apply this setting.'), check('checkout_require_last_name', 'Require last name', 'Preference only; checkout currently does not apply this setting.'), check('checkout_require_shipping_address', 'Require shipping address', 'Physical/digital fulfillment aware checkout is not connected yet.'), check('checkout_company_field', 'Show company field', 'Preference only; checkout currently does not apply this setting.')] },
      { title: 'Checkout behavior', description: 'Save customer-facing preferences for the storefront checkout flow.', fields: [check('checkout_order_notes', 'Allow order notes', 'Customers can add an optional note to their order.'), check('checkout_marketing_consent', 'Offer marketing consent', 'Customers can opt in to email marketing.'), check('checkout_terms_acceptance', 'Require terms acceptance', 'Customers must accept the published terms policy.'), select('checkout_account_requirement', 'Customer account requirement', [{ value: 'optional', label: 'Accounts are optional' }, { value: 'required', label: 'Require an account' }, { value: 'disabled', label: 'Accounts disabled' }], 'Storefront checkout currently supports guest orders.'), select('checkout_inventory_reservation', 'Inventory reservation', [{ value: 'at_order', label: 'At order placement' }, { value: 'at_payment', label: 'After payment' }], 'Physical stock is deducted after Stripe or PayPal payment confirmation, or when you confirm a manual payment.')] },
    ],
    notes: [{ title: 'Shared checkout', body: 'Every SnapShop theme sends customers through the same secure shipping and payment flow. Theme changes do not alter checkout behavior.' }, { title: 'Store logo', body: 'Upload or replace your logo from Online Store > Theme editor > Store header. Publish the storefront after changing it so checkout can display the current logo.' }],
  },
  'gift-cards': {
    title: 'Gift cards', description: 'Set up preferences for a future gift card catalogue.',
    status: 'Gift cards cannot currently be issued or redeemed in SnapShop.',
    groups: [
      { title: 'Gift card defaults', description: 'Save the defaults you want to use if gift cards are enabled.', fields: [check('gift_cards_enabled', 'Enable gift cards when available', 'This preference does not issue gift cards today.'), text('gift_card_default_amount', 'Default amount', 'Suggested amount for a new gift card.', '25.00'), text('gift_card_expiration_days', 'Expiration period in days', 'Leave blank for no planned expiry.', '365')] },
      { title: 'Customer experience', description: 'Document how you want gift cards to work.', fields: [select('gift_card_delivery', 'Delivery preference', [{ value: 'email', label: 'Email' }, { value: 'print', label: 'Printable' }, { value: 'both', label: 'Both' }], 'Delivery options are not available yet.'), { key: 'gift_card_terms', label: 'Gift card terms', type: 'textarea', help: 'Draft terms for a future gift card program.' }] },
    ],
    notes: [{ title: 'Gift card balances', body: 'No gift cards or balances are stored for this store.' }, { title: 'Redemption', body: 'Gift card redemption is not connected to checkout.' }],
  },
  markets: {
    title: 'Markets', description: 'Record your primary and planned international markets.',
    status: 'Market-specific pricing, currencies, and languages are not yet applied to storefront visitors.',
    groups: [
      { title: 'Primary market', description: 'The country and currency you primarily sell in.', fields: [text('primary_market_country', 'Primary country code', 'Two-letter ISO country code.', 'JM'), select('primary_market_currency', 'Primary currency', [{ value: 'USD', label: 'USD — US Dollar' }, { value: 'JMD', label: 'JMD — Jamaican Dollar' }, { value: 'GBP', label: 'GBP — Pound Sterling' }], 'This does not convert product prices.'), text('primary_market_name', 'Market name', 'Name shown to your team.', 'Domestic')] },
      { title: 'International markets', description: 'Keep a list of regions you plan to support.', fields: [text('additional_market_countries', 'Additional country codes', 'Comma-separated two-letter country codes.', 'US, CA, GB'), check('market_currency_conversion', 'Plan local currency display', 'Currency conversion is not available yet.'), check('market_domain_routing', 'Plan market-specific domains', 'Market domain routing is not available yet.')] },
    ],
    notes: [{ title: 'Language and currency', body: 'Manage default language in Languages and connect regional domains in Domains.' }, { title: 'Market availability', body: 'Localized storefront experiences are not connected yet.' }],
  },
  brand: {
    title: 'Brand', description: 'Keep your store identity and visual references in one place.',
    status: 'Brand details are saved for your team. Automated brand application across themes is not connected yet.',
    groups: [
      { title: 'Brand identity', description: 'Core public-facing details for your brand.', fields: [text('brand_display_name', 'Display name', 'Name to use in customer-facing messages.'), text('brand_tagline', 'Tagline', 'Short line that describes your business.'), { key: 'brand_description', label: 'Brand description', type: 'textarea', help: 'A short overview for your team and storefront.' }] },
      { title: 'Brand colors', description: 'Save color references for your storefront theme.', fields: [text('brand_primary_color', 'Primary color', 'Hex color reference.', '#FFA07A'), text('brand_secondary_color', 'Secondary color', 'Hex color reference.', '#202020'), select('brand_tone', 'Brand tone', [{ value: 'warm', label: 'Warm' }, { value: 'minimal', label: 'Minimal' }, { value: 'bold', label: 'Bold' }, { value: 'playful', label: 'Playful' }], 'A planning reference for future theme tools.')] },
    ],
    notes: [{ title: 'Store logo', body: 'Upload your logo as an image in Online Store > Theme editor > Store header.' }, { title: 'Theme colors', body: 'Edit the current theme to change its visible storefront design.' }],
  },
  notifications: {
    title: 'Notifications', description: 'Set notification preferences for your store team.',
    status: 'Email notification delivery is not connected yet. Preferences are saved but will not send messages.',
    groups: [
      { title: 'Recipients', description: 'Choose where future store notifications should go.', fields: [{ key: 'notification_email', label: 'Notification email', type: 'email', help: 'Primary address for future store alerts.' }, text('notification_cc', 'Additional recipients', 'Comma-separated addresses for internal alerts.') ] },
      { title: 'Notification preferences', description: 'Choose the events your team wants to hear about.', fields: [check('notify_new_orders', 'New order alerts', 'Preference only; no email is sent yet.'), check('notify_low_inventory', 'Low inventory alerts', 'Preference only; alerts are not sent yet.'), check('notify_new_customers', 'New customer alerts', 'Preference only; no email is sent yet.'), check('notify_storefront_changes', 'Storefront publish alerts', 'Preference only; no email is sent yet.')] },
    ],
    notes: [{ title: 'Customer notifications', body: 'Order confirmation and shipping emails are not connected.' }, { title: 'Team delivery', body: 'Configure these preferences now; delivery will require an email service integration.' }],
  },
  metafields: {
    title: 'Metafields', description: 'Plan custom fields for products and store records.',
    status: 'Metafield definitions are not yet attached to product or order records.',
    groups: [
      { title: 'Product definitions', description: 'Document the product data your team would like to add.', fields: [text('metafield_product_namespace', 'Namespace', 'A short grouping name.', 'custom'), text('metafield_product_key', 'Key', 'A unique field key.', 'care_instructions'), select('metafield_product_type', 'Value type', [{ value: 'single_line_text', label: 'Single line text' }, { value: 'multi_line_text', label: 'Multi-line text' }, { value: 'number', label: 'Number' }, { value: 'boolean', label: 'True or false' }, { value: 'url', label: 'URL' }], 'Saved as a planning definition only.'), text('metafield_product_label', 'Field label', 'A readable name for your team.')] },
      { title: 'Store definitions', description: 'Record other custom data needs.', fields: [text('metafield_store_namespace', 'Store namespace', 'A short grouping name.', 'custom'), text('metafield_store_key', 'Store key', 'A unique field key.'), { key: 'metafield_notes', label: 'Definition notes', type: 'textarea', help: 'Describe where this data should appear.' }] },
    ],
    notes: [{ title: 'Data integrity', body: 'Creating these notes does not add fields to the product editor.' }, { title: 'Next step', body: 'Metafield storage and storefront rendering need to be connected before definitions become active.' }],
  },
  languages: {
    title: 'Languages', description: 'Set your store language preferences.',
    status: 'The storefront currently uses one language. Translation publishing is not connected.',
    groups: [
      { title: 'Default language', description: 'The language used by the dashboard and storefront by default.', fields: [select('default_language', 'Default language', [{ value: 'en', label: 'English' }, { value: 'es', label: 'Spanish' }, { value: 'fr', label: 'French' }], 'The store locale setting also controls date formatting.'), text('language_locale', 'Language locale', 'Locale tag for formatting.', 'en-US'), text('language_region', 'Regional variant', 'Optional display variant.', 'English (Jamaica)')] },
      { title: 'Additional languages', description: 'List languages you plan to translate the storefront into.', fields: [text('additional_languages', 'Additional languages', 'Comma-separated language codes.', 'es, fr'), check('publish_translations', 'Publish translated content when available', 'Translation publishing is not available yet.'), { key: 'language_notes', label: 'Translation notes', type: 'textarea', help: 'Keep language and translation notes for your team.' }] },
    ],
    notes: [{ title: 'Translations', body: 'Products, policies, and storefront content are not translated automatically.' }, { title: 'Store locale', body: 'The active store locale can be changed under Store details.' }],
  },
};

export type StoreSettingsSection = keyof typeof SETTINGS_SECTIONS;
