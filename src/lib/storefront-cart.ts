export interface StorefrontCartSettings {
  mode: 'page' | 'drawer' | 'popout';
  drawerPosition: 'left' | 'right';
  openAnimation: 'slide' | 'fade' | 'none';
  overlay: boolean;
  autoOpenAfterAdd: boolean;
  continueShopping: boolean;
  showDiscountField: boolean;
  showPayPalCheckout: boolean;
  showShippingEstimate: boolean;
  showFreeShippingProgress: boolean;
  showRecommendations: boolean;
  showQuantityControls: boolean;
  showCartNote?: boolean;
  showVendor?: boolean;
  freeShippingThresholdCents?: number;
  checkoutButtonStyle: 'primary' | 'outline';
}

export const defaultStorefrontCartSettings: StorefrontCartSettings = {
  mode: 'drawer', drawerPosition: 'right', openAnimation: 'slide', overlay: true,
  autoOpenAfterAdd: true, continueShopping: true, showDiscountField: false, showPayPalCheckout: false,
  showShippingEstimate: false, showFreeShippingProgress: false, showRecommendations: true,
  showQuantityControls: true, checkoutButtonStyle: 'primary',
};

export function cartNoteKey(slug: string, preview = false) {
  return 'snapshop-cart-note:' + (preview ? 'preview:' : '') + slug;
}
export function readCartNote(slug: string, preview = false) {
  try { return sessionStorage.getItem(cartNoteKey(slug, preview))?.slice(0, 500) ?? ''; } catch { return ''; }
}
