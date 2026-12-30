"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

interface ScreenshotItem {
  id: string;
  label: string;
  title: string;
  caption: string;
  bullets: string[];
  src: string;
  width: number;
  height: number;
  alt: string;
}

const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: "sensitivity",
    label: "Sensitivity & Zones",
    title: "Fine-tune sliders, swipe direction & edge widths",
    caption:
      "Adjust independent sensitivity multipliers for Volume, Brightness, and Media Seek, reverse swipe direction, and resize Left, Right, Top, Bottom, and Dead zones visually so your palms never trigger false inputs.",
    bullets: [
      "Independent multipliers per control (0.25x–3.00x)",
      "Live color-coded zone diagram & dead zones",
      "Optional swipe direction inversion",
    ],
    src: "/touchpadpilot/media/screenshot-sensitivity.png",
    width: 1024,
    height: 622,
    alt: "Touchpad Pilot Sensitivity and Zones screen showing Volume, Brightness, and Seek sliders alongside the Precision Touchpad Zones map",
  },
  {
    id: "buttons",
    label: "Edge & Top Buttons",
    title: "Customize 4 edge corners & 5 overlay action pills",
    caption:
      "Assign instant one-tap triggers to all four touchpad corners, or double-tap Ctrl / hold CapsLock to bring up the Overlay Deck with 5 top shortcuts—Screenshot (Win+PrtScn), Desktop, Task View, Lock, and Settings.",
    bullets: [
      "4 customizable corner edge buttons",
      "Double-tap Ctrl or CapsLock Hold overlay mode",
      "5 customizable top-strip quick action slots",
    ],
    src: "/touchpadpilot/media/screenshot-buttons.png",
    width: 1024,
    height: 575,
    alt: "Touchpad Pilot Edge and Top Buttons Settings screen showing 4 Customizable Edge Corner Buttons and 5 Default Top Strip Buttons",
  },
  {
    id: "profiles",
    label: "App Profiles",
    title: "Automatic per-app layouts & fullscreen game pause",
    caption:
      "Touchpad Pilot detects your active foreground window and swaps top shortcuts automatically for browsers, video players, Zoom, Teams, or Discord. Fullscreen games and excluded apps pause automatically.",
    bullets: [
      "1-click presets for Video / Browser & Meetings",
      "Target by process name (Zoom.exe, Teams.exe, Discord.exe)",
      "Built-in fullscreen game auto-pause",
    ],
    src: "/touchpadpilot/media/screenshot-profiles.png",
    width: 1024,
    height: 575,
    alt: "Touchpad Pilot App Profiles screen showing Per-Application Top Button Profiles for Calls and Meetings apps like Zoom, Teams, and Discord",
  },
  {
    id: "general",
    label: "General & HUD",
    title: "Click-through floating HUD & live mic status",
    caption:
      "Choose Edge OSD bars or Full Touchpad HUD, control screen position and opacity (85%), and keep the overlay click-through so it never steals focus from your active window.",
    bullets: [
      "Click-through HUD that never blocks your mouse",
      "Dark & Light theme with custom HUD opacity",
      "Live microphone status & system tray integration",
    ],
    src: "/touchpadpilot/media/screenshot-general.jpg",
    width: 1024,
    height: 619,
    alt: "Touchpad Pilot General and HUD Settings screen on Windows showing Input Mode, Theme, HUD Opacity slider, and Always-On Edge Controls toggle",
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
    <div className={styles.galleryWrapper}>
      <div className={styles.galleryTabCenter}>
        <div
          className={styles.galleryTabs}
          role="tablist"
          aria-label="Touchpad Pilot settings views"
        >
          {SCREENSHOTS.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.galleryTab} ${
                  active ? styles.galleryTabActive : ""
                }`}
                onClick={() => selectTab(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.gallerySplitCard}>
        <div className={styles.galleryCopy}>
          <h3>{current.title}</h3>
          <p>{current.caption}</p>
          <ul className={styles.galleryBulletList}>
            {current.bullets.map((bullet) => (
              <li key={bullet}>
                <Check size={16} className={styles.galleryCheckIcon} aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.screenshotFrame}>
          <div
            className={`${styles.screenshotStage} ${
              transitioning ? styles.screenshotStageBlur : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              className={styles.screenshotImg}
            />
          </div>
          <div className={styles.screenshotCaptionBar}>
            <span className={styles.screenshotCaptionLeft}>
              Actual app screenshot &middot; {current.label}
            </span>
            <span className={styles.screenshotCaptionRight}>
              Touchpad Pilot v0.1.0
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
