import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Your Builder Profile | The Startup Lens",
  description: "Join The Startup Lens founding cohort and create your builder profile.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
