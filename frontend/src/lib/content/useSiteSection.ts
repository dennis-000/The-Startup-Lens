"use client";

import { useContext } from "react";
import { SiteContentContext } from "./siteContentContext";
import { resolveContent } from "./siteContent";

/** CMS section content provided by the root server layout with defaults merged. */
export const useSiteSection = <T extends object>(key: string, defaults: T): T => {
  const content = useContext(SiteContentContext);
  return resolveContent(defaults, content[key]);
};
