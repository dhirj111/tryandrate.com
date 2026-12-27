"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

interface ScreenshotItem {
  id: string;
  label: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
}

const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: "sensitivity",
    label: "Sensitivity & Zones",
    title: "Fine-tune sliders, swipe direction & edge widths",
    caption:
      "Adjust independent sensitivity multipliers for Volume, Brightness, and Media Seek, reverse swipe direction, and resize Left, Right, Top, Bottom, and Dead zones visually.",
    src: "/touchpadpilot/media/screenshot-sensitivity.png",
    alt: "Touchpad Pilot Settings showing Sensitivity sliders and Precision Touchpad Zones layout map on Windows",
  },
  {
    id: "buttons",
    label: "Edge & Top Buttons",
    title: "Customize all 4 corners + 5 top overlay actions",
    caption:
      "Bind Screenshot (Win+PrtScn), Mic Mute, Play/Pause, Speaker Mute, Show Desktop, Task View, Lock PC, or custom actions to each touchpad corner and overlay strip button.",
    src: "/touchpadpilot/media/screenshot-buttons.png",
    alt: "Touchpad Pilot Settings showing 4 Customizable Edge Corner Buttons and Default Top 5 Strip Buttons",
  },
  {
    id: "profiles",
    label: "App Profiles",
    title: "Automatic button swaps per focused Windows app",
    caption:
      "Switch layouts automatically between browsers, video players, and meeting tools like Zoom, Microsoft Teams, and Discord while tracking live microphone status in the sidebar.",
    src: "/touchpadpilot/media/screenshot-profiles.png",
    alt: "Touchpad Pilot Settings showing Per-Application Top Button Profiles with Calls and Meetings preset",
  },
];

export function TouchpadPilotScreenshots() {
  const [activeId, setActiveId] = useState(SCREENSHOTS[0].id);
  const [transitioning, setTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = SCREENSHOTS.find((s) => s.id === activeId) ?? SCREENSHOTS[0];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const selectTab = (id: string) => {
    if (id === activeId) return;
    setTransitioning(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setActiveId(id);
      setTransitioning(false);
    }, 90);
  };

  return (
    <div className={styles.galleryShell}>
      <div className={styles.galleryTabs} role="tablist" aria-label="Touchpad Pilot app screens">
        {SCREENSHOTS.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.galleryTab} ${active ? styles.galleryTabActive : ""}`}
              onClick={() => selectTab(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className={styles.screenshotFrame}>
        <div
          className={`${styles.screenshotStage} ${
            transitioning ? styles.screenshotStageBlur : ""
          }`}
        >
          <img
            src={current.src}
            alt={current.alt}
            width={1024}
            height={575}
            className={styles.screenshotImg}
          />
        </div>
        <div className={styles.screenshotMeta}>
          <h3>{current.title}</h3>
          <p>{current.caption}</p>
        </div>
      </div>
    </div>
  );
}
