import { NextResponse } from "next/server";

const MANIFEST = {
  version: "0.1.0",
  downloadUrl:
    "https://tryandrate.com/touchpadpilot/downloads/TouchpadPilot-Setup-0.1.0.exe",
  standaloneUrl:
    "https://tryandrate.com/touchpadpilot/downloads/TouchpadPilot.exe",
  sha256: "e349834b17a944b09f56bed27735a0e2dbc2b774f0c9a859659d8f29c89cd08c",
  standaloneSha256:
    "10c748aa8d3d1d2dc94f83ef1759d795bc3af98b0bd8a790d884f3d81ad44c85",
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
