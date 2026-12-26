"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMeta } from "@/lib/metaPixel";

// Meta Pixel standard events. The base code in app/layout.js tracks the first PageView;
// Lead is fired by the contact form after a successful submission.
const CONTACT_LINKS = 'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me/"], a[href*="api.whatsapp.com/"]';

export default function MetaEvents() {
  const pathname = usePathname();
  const viewed = useRef(null);

  // PageView on client-side navigation, and ViewContent on /services and each service
  // page. The ref keeps it to one per page view when React runs the effect twice.
  useEffect(() => {
    if (viewed.current === pathname) return;
    const isFirstPage = viewed.current === null;
    viewed.current = pathname;
    if (!isFirstPage) trackMeta("PageView");
    if (pathname === "/services" || pathname.startsWith("/services/")) {
      trackMeta("ViewContent");
    }
  }, [pathname]);

  // Contact: a click on a phone, email or WhatsApp link.
  useEffect(() => {
    const onClick = (e) => {
      if (window.location.pathname.startsWith("/admin")) return;
      const link = e.target.closest?.(CONTACT_LINKS);
      // Careers "apply" mailto links carry a subject; they are not sales contacts.
      if (!link || link.getAttribute("href").includes("subject=")) return;
      trackMeta("Contact");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
