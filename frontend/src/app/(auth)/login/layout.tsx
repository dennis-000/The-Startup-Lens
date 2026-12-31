import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | The Startup Lens",
  description: "Sign in to your The Startup Lens builder account.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
