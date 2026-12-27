/**
 * Configuration constants for the Touchpad Pilot product landing page.
 * Override via environment variables without editing source code.
 */
export const TOUCHPAD_PILOT_CONFIG = {
  productName: "Touchpad Pilot",
  supportEmail: "support@tryandrate.com",
  priceDisplay: "$12",
  billingPeriod: "year",
  installerUrl:
    process.env.NEXT_PUBLIC_TOUCHPAD_PILOT_INSTALLER_URL?.trim() ||
    "/downloads/TouchpadPilot-Setup.exe",
  dodoCheckoutUrl:
    process.env.NEXT_PUBLIC_DODO_CHECKOUT_URL?.trim() ||
    process.env.DODO_CHECKOUT_URL?.trim() ||
    "#buy-pro-checkout-url-not-configured",
};
