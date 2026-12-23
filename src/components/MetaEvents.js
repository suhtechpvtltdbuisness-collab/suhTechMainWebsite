"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Meta Pixel standard events. The base code (and PageView) is in app/layout.js;
// Lead is fired by the contact form after a successful submission.
const CONTACT_LINKS = 'a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me/"], a[href*="api.whatsapp.com/"]';

export default function MetaEvents() {
  const pathname = usePathname();
  const viewed = useRef(null);

  // ViewContent: /services and each service page, once per visit.
  useEffect(() => {
    if (viewed.current === pathname) return;
    viewed.current = pathname;
    if (pathname === "/services" || pathname.startsWith("/services/")) {
      window.fbq?.("track", "ViewContent");
    }
  }, [pathname]);

  // Contact: a click on a phone, email or WhatsApp link.
  useEffect(() => {
    const onClick = (e) => {
      if (window.location.pathname.startsWith("/admin")) return;
      const link = e.target.closest?.(CONTACT_LINKS);
      // Careers "apply" mailto links carry a subject; they are not sales contacts.
      if (!link || link.getAttribute("href").includes("subject=")) return;
      window.fbq?.("track", "Contact");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
