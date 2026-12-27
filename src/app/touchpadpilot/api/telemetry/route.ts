import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { TouchpadPilotInstall } from "@/models/TouchpadPilotInstall";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const telemetrySchema = z.object({
  installId: z.string().trim().min(1, "installId is required").max(64),
  appVersion: z.string().trim().min(1).max(32),
  os: z.string().trim().min(1).max(64),
  inputMode: z.string().trim().min(1).max(32),
  licenseState: z.string().trim().min(1).max(32),
});

export async function POST(request: Request) {
  try {
    const ipHash = hashIp(getClientIp(request.headers));
    const rl = await checkRateLimit({
      namespace: "tp-telemetry",
      identifier: ipHash,
      limit: 60,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded" },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = telemetrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid telemetry payload" },
        { status: 400 }
      );
    }

    const { installId, appVersion, os, inputMode, licenseState } = parsed.data;
    const now = new Date();

    await connectDB();
    await TouchpadPilotInstall.findOneAndUpdate(
      { install_id: installId },
      {
        $setOnInsert: { first_seen_at: now },
        $set: {
          app_version: appVersion,
          os,
          input_mode: inputMode,
          license_state: licenseState,
          last_seen_at: now,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    logger.error("Touchpad Pilot telemetry error", err);
    return NextResponse.json(
      { error: "Telemetry service temporarily unavailable" },
      { status: 503 }
    );
  }
}
