import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";
import { getServerViewer } from "@/lib/api/authServer";

// The server page owns the auth and onboarding guards so signed-out visitors
// never render the dashboard shell before being redirected.
const DashboardPage = async () => {
  const viewer = await getServerViewer();
  if (!viewer) redirect("/login?redirect_uri=dash");
  if (!viewer.builder) redirect("/onboarding");

  return <DashboardClient initialProfile={viewer.builder} />;
};

export default DashboardPage;
