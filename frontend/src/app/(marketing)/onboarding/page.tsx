import { redirect } from "next/navigation";
import OnboardingClient from "./OnboardingClient";
import { getServerViewer } from "@/lib/api/authServer";

// The server page checks the session and existing builder before showing the
// onboarding form, so the client component only owns form interactions.
const OnboardingPage = async () => {
  const viewer = await getServerViewer();
  if (!viewer) redirect("/login");
  if (viewer.builder) redirect("/dashboard");

  return <OnboardingClient initialDisplayName={viewer.user.displayName} />;
};

export default OnboardingPage;
