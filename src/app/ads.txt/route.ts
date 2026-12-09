import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";

export async function GET() {
  const env = getEnv();
  if (!env.NEXT_PUBLIC_ADSENSE_ENABLED || !env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID) {
    return new NextResponse("AdSense not enabled", { status: 404 });
  }

  if (env.ADSENSE_ADS_TXT) {
    return new NextResponse(env.ADSENSE_ADS_TXT, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // Standard Google AdSense ads.txt format: pub-<digits>
  const pubNumber = env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID.replace(/^ca-/, "");
  const body = `google.com, ${pubNumber}, DIRECT, f08c47fec0942fa0\n`;
  return new NextResponse(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
