"use client";

import React, { useState } from "react";
import {
  Camera,
  MicOff,
  MousePointer,
  Play,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import styles from "@/app/touchpad-pilot/touchpad-pilot.module.css";

type ZoneId =
  | "left-edge"
  | "right-edge"
  | "bottom-strip"
  | "center"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

interface ZoneDetail {
  title: string;
  badge: string;
  badgeColor: string;
  osdPreview: string;
  description: string;
  details: string[];
}

const ZONES: Record<ZoneId, ZoneDetail> = {
  "left-edge": {
    title: "Left Edge Vertical Slide — Brightness",
    badge: "Always-On Edge Slider",
    badgeColor: "#F5B942",
    osdPreview: "Left Edge OSD Pill: Brightness 72%",
    description:
      "Slide your finger up or down along the left edge of your touchpad to adjust screen brightness smoothly via WMI display brightness.",
    details: [
      "Works immediately after install with zero setup",
      "Minimal left-docked OSD pill appears only while sliding",
      "Auto-hides cleanly when you lift your finger",
    ],
  },
  "right-edge": {
    title: "Right Edge Vertical Slide — Volume",
    badge: "Always-On Edge Slider",
    badgeColor: "#4F8CFF",
    osdPreview: "Right Edge OSD Pill: Volume 58%",
    description:
      "Slide up or down along the right edge to control master speaker volume directly through Windows Core Audio.",
    details: [
      "Responsive vertical volume control from any app",
      "Minimal right-docked OSD pill appears only during touch",
      "Can be toggled or tuned in Settings",
    ],
  },
  "bottom-strip": {
    title: "Bottom Strip Horizontal Slide — Video Seek",
    badge: "Always-On Edge Slider",
    badgeColor: "#34D399",
    osdPreview: "Bottom OSD Pill: Seek +15s",
    description:
      "Slide left or right along the bottom strip to scrub backward or forward in YouTube, browsers, and desktop media players.",
    details: [
      "Uses Windows Media Session with smart arrow-key fallback",
      "Bottom-docked OSD pill shows seek feedback while scrubbing",
      "Leaves native cursor and 2-finger scrolling untouched",
    ],
  },
  center: {
    title: "Center Surface — Normal Cursor & Native Scroll",
    badge: "Zero Interference",
    badgeColor: "#34D399",
    osdPreview: "Normal Mousing Active (100%)",
    description:
      "The entire center of your touchpad behaves completely normally—cursor movement, clicks, and native 2-finger scrolling stay untouched.",
    details: [
      "Optional Full Control Mode via double-tap Shift (or custom key)",
      "In Full Control Mode: 1-finger tap Play/Pause, 2-finger tap Speaker Mute, 3-finger tap Mic Mute",
      "Automatically pauses in full-screen games & excluded apps",
    ],
  },
  "top-left": {
    title: "Top-Left Corner — Screenshot (Customizable)",
    badge: "Corner Button",
    badgeColor: "#4F8CFF",
    osdPreview: "Top OSD Pill: Screenshot (Win+PrtScn)",
    description:
      "Tap the top-left corner anytime to capture a screenshot via Win+PrtScn—or reassign it in Settings.",
    details: [
      "Customizable: Fullscreen, Speed +, Speed -, Show Desktop, Task View, Lock PC",
      "Supports custom keyboard shortcuts, launching apps/files, or opening URLs",
      "Supports per-app profiles (Video/Browser vs. Calls & Meetings)",
    ],
  },
  "top-right": {
    title: "Top-Right Corner — Mic Mute/Unmute (Customizable)",
    badge: "Corner Button",
    badgeColor: "#4F8CFF",
    osdPreview: "Top OSD Pill: Microphone Muted",
    description:
      "Tap the top-right corner to toggle your microphone mute state immediately—ideal during Zoom, Teams, or Discord calls.",
    details: [
      "Customizable per-app via Profiles",
      "Top OSD action pill confirms mute/unmute state",
      "Works without stealing window focus",
    ],
  },
  "bottom-left": {
    title: "Bottom-Left Corner — Play / Pause (Customizable)",
    badge: "Corner Button",
    badgeColor: "#4F8CFF",
    osdPreview: "Top OSD Pill: Play / Pause",
    description:
      "Tap the bottom-left corner to play or pause active media in YouTube, Spotify, VLC, or your browser.",
    details: [
      "Customizable to any built-in action or custom shortcut",
      "Per-app profile support",
      "Instant top-edge OSD confirmation",
    ],
  },
  "bottom-right": {
    title: "Bottom-Right Corner — Speaker Mute/Unmute (Customizable)",
    badge: "Corner Button",
    badgeColor: "#4F8CFF",
    osdPreview: "Top OSD Pill: Speaker Muted",
    description:
      "Tap the bottom-right corner to mute or unmute your system speakers in one tap.",
    details: [
      "Controls Windows Core Audio master mute",
      "Fully customizable in Settings",
      "Instant visual OSD confirmation that auto-hides",
    ],
  },
};

export function TouchpadMapInteractive() {
  const [activeZone, setActiveZone] = useState<ZoneId>("left-edge");
  const current = ZONES[activeZone];

  return (
    <div className={styles.diagramWrap}>
      {/* Interactive Touchpad Surface */}
      <div className={styles.touchpadSurface} role="group" aria-label="Interactive Touchpad Control Map">
        {/* Top-Left Corner */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "top-left" ? styles.zoneActive : ""}`}
          onClick={() => setActiveZone("top-left")}
          onMouseEnter={() => setActiveZone("top-left")}
        >
          <Camera size={15} aria-hidden="true" />
          <span>Shot</span>
        </button>

        {/* Top Spacer / Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#9AA3B2",
            fontSize: "0.78rem",
            borderBottom: "1px dashed #2C313A",
          }}
        >
          <span>Top OSD Pill &amp; Edge Zones</span>
        </div>

        {/* Top-Right Corner */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "top-right" ? styles.zoneActive : ""}`}
          onClick={() => setActiveZone("top-right")}
          onMouseEnter={() => setActiveZone("top-right")}
        >
          <MicOff size={15} aria-hidden="true" />
          <span>Mic</span>
        </button>

        {/* Left Edge Brightness */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "left-edge" ? styles.zoneBrightnessActive : ""}`}
          onClick={() => setActiveZone("left-edge")}
          onMouseEnter={() => setActiveZone("left-edge")}
        >
          <Sun size={16} aria-hidden="true" />
          <span>Bright</span>
        </button>

        {/* Center Normal Cursor */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "center" ? styles.zoneSeekActive : ""}`}
          onClick={() => setActiveZone("center")}
          onMouseEnter={() => setActiveZone("center")}
          style={{ fontSize: "0.9rem", padding: "1rem" }}
        >
          <MousePointer size={22} aria-hidden="true" />
          <span style={{ fontWeight: 700, color: "#F2F4F8" }}>Normal Cursor</span>
          <span style={{ fontSize: "0.78rem", color: "#9AA3B2" }}>
            100% normal mousing &amp; 2-finger scroll
          </span>
        </button>

        {/* Right Edge Volume */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "right-edge" ? styles.zoneActive : ""}`}
          onClick={() => setActiveZone("right-edge")}
          onMouseEnter={() => setActiveZone("right-edge")}
        >
          <Volume2 size={16} aria-hidden="true" />
          <span>Vol</span>
        </button>

        {/* Bottom-Left Corner */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "bottom-left" ? styles.zoneActive : ""}`}
          onClick={() => setActiveZone("bottom-left")}
          onMouseEnter={() => setActiveZone("bottom-left")}
        >
          <Play size={15} aria-hidden="true" />
          <span>Play</span>
        </button>

        {/* Bottom Strip Video Seek */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "bottom-strip" ? styles.zoneSeekActive : ""}`}
          onClick={() => setActiveZone("bottom-strip")}
          onMouseEnter={() => setActiveZone("bottom-strip")}
          style={{ flexDirection: "row", gap: "0.45rem" }}
        >
          <SkipForward size={16} aria-hidden="true" />
          <span>Bottom Strip: Video Seek</span>
        </button>

        {/* Bottom-Right Corner */}
        <button
          type="button"
          className={`${styles.zoneBtn} ${activeZone === "bottom-right" ? styles.zoneActive : ""}`}
          onClick={() => setActiveZone("bottom-right")}
          onMouseEnter={() => setActiveZone("bottom-right")}
        >
          <VolumeX size={15} aria-hidden="true" />
          <span>Mute</span>
        </button>
      </div>

      {/* Live Zone Details Panel */}
      <div className={styles.panel}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "0.78rem",
            fontWeight: 700,
            color: current.badgeColor,
            marginBottom: "0.5rem",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "999px",
              background: current.badgeColor,
            }}
          />
          {current.badge}
        </div>
        <h3 className={styles.panelTitle} style={{ fontSize: "1.2rem" }}>
          {current.title}
        </h3>
        <p className={styles.panelText}>{current.description}</p>
        <div
          style={{
            marginTop: "0.9rem",
            padding: "0.55rem 0.75rem",
            borderRadius: "10px",
            background: "#0F1115",
            border: "1px solid #2C313A",
            fontSize: "0.82rem",
            color: "#F2F4F8",
            fontFamily: "var(--font-mono)",
          }}
        >
          {current.osdPreview}
        </div>
        <ul className={styles.featureList}>
          {current.details.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
