"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Hides the main TryAndRate.com header/footer chrome when rendering the
 * standalone Touchpad Pilot product microsite (/touchpad-pilot or
 * touchpadpilot.tryandrate.com).
 */
export function MainSiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (
    pathname?.startsWith("/touchpadpilot") ||
    pathname?.startsWith("/touchpad-pilot")
  ) {
    return null;
  }
  return <>{children}</>;
}
