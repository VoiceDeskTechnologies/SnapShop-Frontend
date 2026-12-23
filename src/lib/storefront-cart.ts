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
  checkoutButtonStyle: 'primary' | 'outline';
}

export const defaultStorefrontCartSettings: StorefrontCartSettings = {
  mode: 'drawer', drawerPosition: 'right', openAnimation: 'slide', overlay: true,
  autoOpenAfterAdd: true, continueShopping: true, showDiscountField: false, showPayPalCheckout: false,
  showShippingEstimate: false, showFreeShippingProgress: false, showRecommendations: true,
  showQuantityControls: true, checkoutButtonStyle: 'primary',
};
