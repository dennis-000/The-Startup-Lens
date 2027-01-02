"use client";

import type { ReactNode } from "react";
import type { SiteContentMap } from "@/lib/content/siteContent";
import { SiteContentContext } from "@/lib/content/siteContentContext";

interface SiteContentProviderProps {
  content: SiteContentMap;
  children: ReactNode;
}

// The root server layout fetches CMS content once per request and hands it to
// client components here, so public pages do not make their own site-content
// requests in the browser.
const SiteContentProvider = ({
  content,
  children,
}: SiteContentProviderProps) => {
  return (
    <SiteContentContext.Provider value={content}>
      {children}
    </SiteContentContext.Provider>
  );
};

export default SiteContentProvider;
