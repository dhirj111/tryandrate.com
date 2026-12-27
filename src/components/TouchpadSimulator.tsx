"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  MicOff,
  Play,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

interface DemoStep {
  id: string;
  chipLabel: string;
  hudText: string;
  activeZone: "brightness" | "volume" | "seek" | "corner";
  fingerX: number;
  fingerY: number;
  brightness: number;
  volume: number;
  seekPercent: number;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: "brightness",
    chipLabel: "Left Edge: Brightness",
    hudText: "Screen Brightness · 86%",
    activeZone: "brightness",
    fingerX: 8,
    fingerY: 28,
    brightness: 86,
    volume: 62,
    seekPercent: 34,
  },
  {
    id: "volume",
    chipLabel: "Right Edge: Volume",
    hudText: "System Volume · 82%",
    activeZone: "volume",
    fingerX: 92,
    fingerY: 30,
    brightness: 74,
    volume: 82,
    seekPercent: 34,
  },
  {
    id: "seek",
    chipLabel: "Bottom Strip: Media Seek",
    hudText: "Video Seek · +15s",
    activeZone: "seek",
    fingerX: 66,
    fingerY: 88,
    brightness: 74,
    volume: 68,
    seekPercent: 68,
  },
  {
    id: "corner",
    chipLabel: "Corner Tap: Quick Action",
    hudText: "Corner Action · Mic Muted",
    activeZone: "corner",
    fingerX: 90,
    fingerY: 12,
    brightness: 74,
    volume: 68,
    seekPercent: 68,
  },
];

export function TouchpadSimulator() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    // Advance cleanly across all 4 gesture demonstrations; CSS transitions handle reduced motion.
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 1900);

    return () => clearInterval(timer);
  }, []);

  const step = DEMO_STEPS[stepIdx];

  return (
    <div
      className={styles.simShell}
      aria-label="Animated preview showing Touchpad Pilot edge controls"
    >
      {/* Compact Windows 11-style HUD Preview */}
      <div
        className={styles.desktopPreview}
        style={{
          filter: `brightness(${0.76 + (step.brightness / 100) * 0.3})`,
        }}
      >
        <div className={styles.previewAppTitle}>
          <img
            src="/touchpadpilot/media/logo.png"
            alt=""
            width={16}
            height={16}
            style={{ borderRadius: "4px", flexShrink: 0 }}
          />
          <span>Touchpad Pilot HUD</span>
        </div>

        <div className={`${styles.hudToast} ${styles.tabular}`}>{step.hudText}</div>

        {/* Left Brightness HUD Bar */}
        <div
          className={`${styles.hudPillLeft} ${
            step.activeZone === "brightness" ? styles.hudVisible : styles.hudHidden
          }`}
          aria-hidden="true"
        >
          <Sun size={13} color="#F5B942" />
          <div className={styles.hudTrack}>
            <div
              className={styles.hudFillBright}
              style={{ height: `${step.brightness}%` }}
            />
          </div>
          <span className={`${styles.hudPct} ${styles.tabular}`}>
            {step.brightness}%
          </span>
        </div>

        {/* Right Volume HUD Bar */}
        <div
          className={`${styles.hudPillRight} ${
            step.activeZone === "volume" ? styles.hudVisible : styles.hudHidden
          }`}
          aria-hidden="true"
        >
          <Volume2 size={13} color="#4F8CFF" />
          <div className={styles.hudTrack}>
            <div
              className={styles.hudFillVol}
              style={{ height: `${step.volume}%` }}
            />
          </div>
          <span className={`${styles.hudPct} ${styles.tabular}`}>
            {step.volume}%
          </span>
        </div>

        {/* Compact Media Preview Inside Screen */}
        <div className={styles.previewMediaBox}>
          <div className={styles.previewMediaMeta}>
            <span>Media Timeline &amp; Status</span>
            <span>{step.activeZone === "corner" ? "Mic: Muted" : "Cursor: Free"}</span>
          </div>
          <div className={styles.previewScrubTrack}>
            <div
              className={styles.previewScrubFill}
              style={{ width: `${step.seekPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Virtual Touchpad Surface with Animated Finger */}
      <div className={styles.touchpadSurface} aria-hidden="true">
        <div
          className={styles.ambientFinger}
          style={{ left: `${step.fingerX}%`, top: `${step.fingerY}%` }}
        />

        {/* Row 1: Top Corners */}
        <div className={styles.cornerBadge}>
          <Camera size={13} />
          <span className={styles.cornerFull}>Screenshot</span>
          <span className={styles.cornerShort}>Shot</span>
        </div>
        <div className={styles.topStripNote}>4 Customizable Corners</div>
        <div
          className={`${styles.cornerBadge} ${
            step.activeZone === "corner" ? styles.zoneActiveBlue : ""
          }`}
        >
          <MicOff size={13} />
          <span className={styles.cornerFull}>Mic Mute</span>
          <span className={styles.cornerShort}>Mic</span>
        </div>

        {/* Row 2: Left Brightness Rail | Center Normal Cursor | Right Volume Rail */}
        <div
          className={`${styles.railZone} ${
            step.activeZone === "brightness" ? styles.zoneActiveAmber : ""
          }`}
        >
          <Sun size={15} color="#F5B942" />
          <span>Bright</span>
        </div>

        <div className={styles.centerZone}>
          <strong>Normal Cursor Zone</strong>
          <span>100% untouched pointer &amp; 2-finger scroll</span>
        </div>

        <div
          className={`${styles.railZone} ${
            step.activeZone === "volume" ? styles.zoneActiveBlue : ""
          }`}
        >
          <Volume2 size={15} color="#4F8CFF" />
          <span>Volume</span>
        </div>

        {/* Row 3: Bottom Corners + Media Seek Strip */}
        <div className={styles.cornerBadge}>
          <Play size={13} />
          <span className={styles.cornerFull}>Play / Pause</span>
          <span className={styles.cornerShort}>Play</span>
        </div>

        <div
          className={`${styles.stripZone} ${
            step.activeZone === "seek" ? styles.zoneActiveGreen : ""
          }`}
        >
          <SkipForward size={14} color="#34D399" />
          <span>Video Seek</span>
        </div>

        <div className={styles.cornerBadge}>
          <VolumeX size={13} />
          <span className={styles.cornerFull}>Mute</span>
          <span className={styles.cornerShort}>Mute</span>
        </div>
      </div>

      {/* Step Legend */}
      <div className={styles.simLegend} aria-hidden="true">
        {DEMO_STEPS.map((item, idx) => (
          <span
            key={item.id}
            className={`${styles.legendPill} ${
              idx === stepIdx ? styles.legendPillActive : ""
            }`}
          >
            {item.chipLabel}
          </span>
        ))}
      </div>
    </div>
  );
}
