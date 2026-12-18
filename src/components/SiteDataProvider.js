"use client";

import { createContext, useContext } from "react";
import { mergeSection } from "@/lib/mergeContent";

/**
 * Site-wide data from the admin panel (settings, contact/footer and navigation
 * content), loaded once in the root layout and read by the NavBar and Footer.
 */
const SiteDataContext = createContext({ settings: null, contact: null, navigation: null, sections: null });

export function SiteDataProvider({ value, children }) {
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = () => useContext(SiteDataContext);

/** Client components: one section from Page content → Other sections. */
export const useSection = (name) => mergeSection(name, useSiteData().sections);
