import { redirect } from "next/navigation";
import SignupClient from "./SignupClient";
import { getServerCurrentUser } from "@/lib/api/authServer";

// Signed-in users cannot create a second account, so the guard runs on the
// server before the signup form renders.
const SignUpPage = async () => {
  const user = await getServerCurrentUser();
  if (user) redirect("/dashboard");

  return <SignupClient />;
};

export default SignUpPage;
