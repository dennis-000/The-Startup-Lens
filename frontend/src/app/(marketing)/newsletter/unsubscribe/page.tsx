import type { Metadata } from "next";
import { Suspense } from "react";
import NewsletterTokenAction from "@/components/newsletter/NewsletterTokenAction";
import RouteLoading from "@/components/shared/loading/RouteLoading";

export const metadata: Metadata = {
  title: "Unsubscribe from the newsletter | The Startup Lens",
  description: "Unsubscribe from The Startup Lens newsletter.",
  robots: { index: false, follow: false },
};

export default function NewsletterUnsubscribePage() {
  return (
    <Suspense fallback={<RouteLoading variant="overview" label="Loading unsubscribe" />}>
      <NewsletterTokenAction mode="unsubscribe" />
    </Suspense>
  );
}
