import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Article } from "@/models/Article";
import { ContactSubmission } from "@/models/ContactSubmission";
import { TouchpadPilotInstall } from "@/models/TouchpadPilotInstall";
import { getGridFSUsageStats } from "@/lib/storage";
import { getLaunchConfigStatus } from "@/lib/env";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const [
    total,
    published,
    draft,
    scheduled,
    unreadContacts,
    touchpadPilotInstalls,
    recentEdits,
    storage,
  ] = await Promise.all([
    Article.countDocuments({}),
    Article.countDocuments({ status: "published" }),
    Article.countDocuments({ status: "draft" }),
    Article.countDocuments({ status: "scheduled" }),
    ContactSubmission.countDocuments({ status: "unread" }),
    TouchpadPilotInstall.countDocuments({}),
    Article.find({})
      .select("title slug status updatedAt publishAt")
      .sort({ updatedAt: -1 })
      .limit(8)
      .lean(),
    getGridFSUsageStats(),
  ]);

  return NextResponse.json({
    counts: {
      total,
      published,
      draft,
      scheduled,
      unreadContacts,
      touchpadPilotInstalls,
    },
    recentEdits: recentEdits.map((a) => ({
      id: String(a._id),
      title: a.title,
      slug: a.slug,
      status: a.status,
      updatedAt: a.updatedAt,
      publishAt: a.publishAt,
    })),
    storage,
    launchConfig: getLaunchConfigStatus(),
  });
}
