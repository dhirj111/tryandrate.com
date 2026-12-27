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
    "3446825ba92f519ca6736bdfe69715bba13e3d419ec3a8a9a136fe28fd517a33",
  webInstallerUrl:
    process.env.NEXT_PUBLIC_TOUCHPAD_PILOT_WEB_INSTALLER_URL?.trim() ||
    "/touchpadpilot/downloads/TouchpadPilot-WebInstaller.exe",
  webInstallerSize: "50 KB",
  webInstallerSha256:
    "c6d764a36b2be08590c9bce51081afd03b30bfaa2961622ce2bcdd37c64b3266",
  standaloneUrl:
    process.env.NEXT_PUBLIC_TOUCHPAD_PILOT_STANDALONE_URL?.trim() ||
    "/touchpadpilot/downloads/TouchpadPilot.exe",
  standaloneSize: "1.8 MB",
  standaloneSha256:
    "c39bdd20d73917018a4226b44bcd06be3a7e2c108f309632ba388e0cce7f592f",
  dodoCheckoutUrl:
    process.env.NEXT_PUBLIC_DODO_CHECKOUT_URL?.trim() ||
    process.env.DODO_CHECKOUT_URL?.trim() ||
    "",
  paddleCheckoutUrl:
    process.env.NEXT_PUBLIC_PADDLE_CHECKOUT_URL?.trim() || "",
  paddlePriceId:
    process.env.NEXT_PUBLIC_PADDLE_PRICE_ID?.trim() || "",
};
