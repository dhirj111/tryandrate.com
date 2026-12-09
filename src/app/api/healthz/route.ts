import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getEnv } from "@/lib/env";

export async function GET() {
  try {
    getEnv();
    await connectDB();
    const dbReady = mongoose.connection.readyState === 1;
    if (!dbReady) {
      return NextResponse.json(
        { ok: false, status: "db_not_ready" },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { ok: true, status: "healthy", timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, status: "unhealthy" },
      { status: 503 }
    );
  }
}
