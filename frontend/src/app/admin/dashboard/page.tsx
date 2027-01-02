import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getServerCurrentUser } from "@/lib/api/authServer";

export const metadata: Metadata = {
  title: "Admin Dashboard | The Startup Lens",
  description: "Manage The Startup Lens content, submissions, newsletter and analytics.",
  robots: { index: false, follow: false },
};

const AdminDashboardPage = async () => {
  const user = await getServerCurrentUser();

  return <AdminDashboard initialUser={user} />;
};

export default AdminDashboardPage;
