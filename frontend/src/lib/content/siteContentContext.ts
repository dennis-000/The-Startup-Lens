import { createContext } from "react";
import type { SiteContentMap } from "./siteContent";

export const SiteContentContext = createContext<SiteContentMap>({});
