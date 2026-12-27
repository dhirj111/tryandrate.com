import { NextResponse } from "next/server";

const MANIFEST = {
  version: "0.1.0",
  downloadUrl:
    "https://tryandrate.com/touchpadpilot/downloads/TouchpadPilot-Setup-0.1.0.exe",
  webInstallerUrl:
    "https://tryandrate.com/touchpadpilot/downloads/TouchpadPilot-WebInstaller.exe",
  standaloneUrl:
    "https://tryandrate.com/touchpadpilot/downloads/TouchpadPilot.exe",
  sha256: "3446825ba92f519ca6736bdfe69715bba13e3d419ec3a8a9a136fe28fd517a33",
  webInstallerSha256:
    "c6d764a36b2be08590c9bce51081afd03b30bfaa2961622ce2bcdd37c64b3266",
  standaloneSha256:
    "c39bdd20d73917018a4226b44bcd06be3a7e2c108f309632ba388e0cce7f592f",
  notes:
    "Touchpad Pilot v0.1.0 release with built-in updater, bug report export, and optional anonymous telemetry.",
};

export async function GET() {
  return NextResponse.json(MANIFEST, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
