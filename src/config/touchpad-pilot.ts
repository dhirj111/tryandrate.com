/**
 * Configuration constants for the Touchpad Pilot product showcase & updater.
 * Override checkout or installer URLs via environment variables without editing source code.
 */
export const TOUCHPAD_PILOT_CONFIG = {
  productName: "Touchpad Pilot",
  version: "0.1.0",
  supportEmail: "help@tryandrate.com",
  priceDisplay: "$12",
  billingPeriod: "year",
  installerUrl:
    process.env.NEXT_PUBLIC_TOUCHPAD_PILOT_INSTALLER_URL?.trim() ||
    "/touchpadpilot/downloads/TouchpadPilot-Setup-0.1.0.exe",
  installerSize: "2.7 MB",
  installerSha256:
    "e349834b17a944b09f56bed27735a0e2dbc2b774f0c9a859659d8f29c89cd08c",
  standaloneUrl:
    process.env.NEXT_PUBLIC_TOUCHPAD_PILOT_STANDALONE_URL?.trim() ||
    "/touchpadpilot/downloads/TouchpadPilot.exe",
  standaloneSize: "1.8 MB",
  standaloneSha256:
    "10c748aa8d3d1d2dc94f83ef1759d795bc3af98b0bd8a790d884f3d81ad44c85",
  dodoCheckoutUrl:
    process.env.NEXT_PUBLIC_DODO_CHECKOUT_URL?.trim() ||
    process.env.DODO_CHECKOUT_URL?.trim() ||
    "",
  paddleCheckoutUrl:
    process.env.NEXT_PUBLIC_PADDLE_CHECKOUT_URL?.trim() || "",
  paddlePriceId:
    process.env.NEXT_PUBLIC_PADDLE_PRICE_ID?.trim() || "",
};
