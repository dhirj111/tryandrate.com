"use client";

import React, { useEffect, useRef } from "react";

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  minHeight?: number;
}

/**
 * Fixed-height AdSense slot component.
 * Renders nothing while AdSense is disabled (NEXT_PUBLIC_ADSENSE_ENABLED !== "true"
 * or publisher ID is unset). Prevents CLS when enabled.
 */
export function AdSlot({
  slotId,
  format = "auto",
  minHeight = 100,
}: AdSlotProps) {
  const enabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
  const pushed = useRef(false);

  useEffect(() => {
    if (!enabled || !publisherId || !slotId || pushed.current) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // AdSense script not loaded
    }
  }, [enabled, publisherId, slotId]);

  if (!enabled || !publisherId || !slotId) {
    return null;
  }

  return (
    <div
      className="ad-slot-wrapper"
      style={{ minHeight: `${minHeight}px` }}
      aria-label="Advertisement"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%" }}
        data-ad-client={publisherId}
        data-ad-slot={slotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
