import { redirect } from "next/navigation";
import LoginClient from "./LoginClient";
import { getServerCurrentUser } from "@/lib/api/authServer";

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const resolveNextPath = (value: string | string[] | undefined): string => {
  const redirectUri = Array.isArray(value) ? value[0] : value;
  if (!redirectUri) return "/dashboard";
  if (redirectUri === "dash" || redirectUri === "/dashboard") {
    return "/dashboard";
  }
  // Only same-site relative paths are safe to redirect to after login.
  if (redirectUri.startsWith("/") && !redirectUri.startsWith("//")) {
    return redirectUri;
  }
  return "/dashboard";
};

// Signed-in visitors are redirected on the server before the login form can
// flash. The client form only handles credentials and the Google button.
const LoginPage = async ({ searchParams }: LoginPageProps) => {
  const params = await searchParams;
  const nextPath = resolveNextPath(params.redirect_uri);
  const user = await getServerCurrentUser();

  if (user) redirect(nextPath);

  return <LoginClient nextPath={nextPath} />;
};

export default LoginPage;
