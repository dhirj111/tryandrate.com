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
    id: "general",
    label: "General & HUD",
    title: "Appearance, HUD position & edge control toggles",
    caption:
      "Choose Auto, Precision, or Universal input mode, pick Light or Dark theme, position your edge HUD bars, adjust HUD opacity, and toggle Always-On Edge Controls anytime.",
    bullets: [
      "Switch between EdgeOsdOnly or full center overlay layouts",
      "Adjust live HUD opacity (85%) and click-through behavior",
      "Toggle Launch with Windows and check live microphone status",
    ],
    src: "/touchpadpilot/media/screenshot-general.jpg",
    width: 1024,
    height: 619,
    alt: "Touchpad Pilot General and HUD Settings screen on Windows showing Input Mode, Theme, HUD Opacity slider, and Always-On Edge Controls toggle",
  },
  {
    id: "sensitivity",
    label: "Sensitivity & Zones",
    title: "Fine-tune sliders, swipe direction & edge widths",
    caption:
      "Tune independent sensitivity multipliers for Volume, Brightness, and Media Seek, reverse gesture swipe direction, and resize Left, Right, Top, Bottom, and Dead zones.",
    bullets: [
      "Live color-coded Precision Touchpad Zones preview on the right",
      "Adjust edge percentages cleanly (16% edges, 18% strips, 4% dead zone)",
      "Auto-detected Windows Precision Touchpad (Usage Page 0x0D / 0x05)",
    ],
    src: "/touchpadpilot/media/screenshot-sensitivity.png",
    width: 1024,
    height: 622,
    alt: "Touchpad Pilot Sensitivity and Zones screen showing Volume, Brightness, and Seek sliders alongside the Precision Touchpad Zones map",
  },
  {
    id: "buttons",
    label: "Edge & Top Buttons",
    title: "Customize all 4 corners + 5 top overlay actions",
    caption:
      "Assign Screenshot (Win+PrtScn), Mic Mute, Play/Pause, Speaker Mute, Show Desktop, Task View, Lock PC, custom keyboard shortcuts, apps, or URLs.",
    bullets: [
      "4 always-ready corner buttons (Top-Left, Top-Right, Btm-Left, Btm-Right)",
      "5 customizable top overlay buttons in keyboard-triggered mode",
      "Save or revert configuration instantly without restarting",
    ],
    src: "/touchpadpilot/media/screenshot-buttons.png",
    width: 1024,
    height: 575,
    alt: "Touchpad Pilot Edge and Top Buttons Settings screen showing 4 Customizable Edge Corner Buttons and 5 Default Top Strip Buttons",
  },
  {
    id: "profiles",
    label: "App Profiles",
    title: "Automatic button swaps per focused Windows app",
    caption:
      "Create per-application rules that automatically load tailored top button presets whenever Chrome, Edge, VLC, Zoom, Microsoft Teams, or Discord comes into focus.",
    bullets: [
      "One-click + Video / Browser and + Meetings / Calls presets",
      "Match multiple process names per profile cleanly",
      "Pause automatically inside fullscreen games or excluded apps",
    ],
    src: "/touchpadpilot/media/screenshot-profiles.png",
    width: 1024,
    height: 575,
    alt: "Touchpad Pilot App Profiles screen showing Per-Application Top Button Profiles for Calls and Meetings apps like Zoom, Teams, and Discord",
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
      <div
        className={styles.galleryTabs}
        role="tablist"
        aria-label="Touchpad Pilot app screens"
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

      <div className={styles.gallerySplitCard}>
        <div className={styles.galleryCopy}>
          <h3>{current.title}</h3>
          <p>{current.caption}</p>
          <ul className={styles.galleryBulletList}>
            {current.bullets.map((bullet) => (
              <li key={bullet}>
                <Check size={16} className={styles.checkIcon} aria-hidden="true" />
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
            <img
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              className={styles.screenshotImg}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
