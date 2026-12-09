import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export default async function AdminPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return <AdminDashboardClient adminEmail={session.sub} />;
}
