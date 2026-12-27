import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { TouchpadPilotInstall } from "@/models/TouchpadPilotInstall";

interface GroupBucket {
  _id: string;
  count: number;
}

/**
 * Returns aggregated Touchpad Pilot telemetry statistics and recent installs
 * from MongoDB `touchpadpilot_installs` for the admin dashboard.
 */
export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const now = Date.now();
  const since24h = new Date(now - 24 * 60 * 60 * 1000);
  const since7d = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const since30d = new Date(now - 30 * 24 * 60 * 60 * 1000);

  const [
    totalInstalls,
    activeLast24h,
    activeLast7d,
    activeLast30d,
    newLast7d,
    byOs,
    byAppVersion,
    byInputMode,
    byLicenseState,
    recentInstalls,
  ] = await Promise.all([
    TouchpadPilotInstall.countDocuments({}),
    TouchpadPilotInstall.countDocuments({ last_seen_at: { $gte: since24h } }),
    TouchpadPilotInstall.countDocuments({ last_seen_at: { $gte: since7d } }),
    TouchpadPilotInstall.countDocuments({ last_seen_at: { $gte: since30d } }),
    TouchpadPilotInstall.countDocuments({ first_seen_at: { $gte: since7d } }),
    TouchpadPilotInstall.aggregate<GroupBucket>([
      { $group: { _id: "$os", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    TouchpadPilotInstall.aggregate<GroupBucket>([
      { $group: { _id: "$app_version", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: -1 } },
    ]),
    TouchpadPilotInstall.aggregate<GroupBucket>([
      { $group: { _id: "$input_mode", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    TouchpadPilotInstall.aggregate<GroupBucket>([
      { $group: { _id: "$license_state", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    TouchpadPilotInstall.find({})
      .sort({ last_seen_at: -1 })
      .limit(50)
      .lean(),
  ]);

  return NextResponse.json({
    summary: {
      totalInstalls,
      activeLast24h,
      activeLast7d,
      activeLast30d,
      newLast7d,
    },
    breakdowns: {
      os: byOs.map((b) => ({ label: b._id || "Unknown", count: b.count })),
      appVersion: byAppVersion.map((b) => ({
        label: b._id || "Unknown",
        count: b.count,
      })),
      inputMode: byInputMode.map((b) => ({
        label: b._id || "Unknown",
        count: b.count,
      })),
      licenseState: byLicenseState.map((b) => ({
        label: b._id || "Unknown",
        count: b.count,
      })),
    },
    recentInstalls: recentInstalls.map((row) => ({
      installId: row.install_id,
      appVersion: row.app_version,
      os: row.os,
      inputMode: row.input_mode,
      licenseState: row.license_state,
      firstSeenAt: row.first_seen_at,
      lastSeenAt: row.last_seen_at,
    })),
  });
}
