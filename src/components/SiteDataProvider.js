"use client";

import { createContext, useContext } from "react";

/**
 * Site-wide data from the admin panel (settings, contact/footer and navigation
 * content), loaded once in the root layout and read by the NavBar and Footer.
 */
const SiteDataContext = createContext({ settings: null, contact: null, navigation: null });

export function SiteDataProvider({ value, children }) {
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = () => useContext(SiteDataContext);
