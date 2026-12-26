import type { Metadata } from "next";
import { Suspense } from "react";
import NewsletterTokenAction from "@/components/newsletter/NewsletterTokenAction";
import RouteLoading from "@/components/shared/loading/RouteLoading";

export const metadata: Metadata = {
  title: "Confirm your newsletter subscription | The Startup Lens",
  description: "Confirm your double opt-in subscription to The Startup Lens newsletter.",
  robots: { index: false, follow: false },
};

export default function NewsletterConfirmPage() {
  return (
    <Suspense fallback={<RouteLoading variant="overview" label="Loading confirmation" />}>
      <NewsletterTokenAction mode="confirm" />
    </Suspense>
  );
}
