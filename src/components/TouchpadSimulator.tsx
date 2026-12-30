"use client";

import React, { useEffect, useState } from "react";
import { MicOff, Play, Sun, Volume2 } from "lucide-react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

interface GestureStep {
  id: "brightness" | "volume" | "seek" | "mic";
  num: string;
  pillLabel: string;
  headerBadge: string;
  hudTitle: string;
  hudBadge: string;
  hudPct: number;
  tone: "amber" | "cyan" | "blue" | "green";
  zoneTag: string;
  videoTime?: string;
}

const STEPS: GestureStep[] = [
  {
    id: "brightness",
    num: "1",
    pillLabel: "Left Edge Brightness",
    headerBadge: "Left Edge · Brightness 20% → 68%",
    hudTitle: "Screen Brightness · 20% → 68%",
    hudBadge: "68%",
    hudPct: 68,
    tone: "amber",
    zoneTag: "BRIGHTNESS +68%",
  },
  {
    id: "volume",
    num: "2",
    pillLabel: "Right Edge Volume",
    headerBadge: "Right Edge · Volume 34% → 82%",
    hudTitle: "System Volume · 34% → 82%",
    hudBadge: "82%",
    hudPct: 82,
    tone: "cyan",
    zoneTag: "VOLUME 82%",
  },
  {
    id: "seek",
    num: "3",
    pillLabel: "Bottom Media Seek",
    headerBadge: "Bottom Strip · Video Seek +15s",
    hudTitle: "Video Timeline Seek",
    hudBadge: "66%",
    hudPct: 66,
    tone: "blue",
    zoneTag: "SEEK +15s",
    videoTime: "01:12 → 02:45 / 04:10",
  },
  {
    id: "mic",
    num: "4",
    pillLabel: "Top-Right Mic Mute",
    headerBadge: "Top-Right · Microphone Muted",
    hudTitle: "Microphone · Active Muted",
    hudBadge: "MUTED",
    hudPct: 100,
    tone: "green",
    zoneTag: "MIC MUTED",
  },
];

export function TouchpadSimulator() {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const step = STEPS[stepIdx];

  return (
    <div className={styles.showcaseCard}>
      {/* Top Frame Header Bar */}
      <div className={styles.showcaseHeader}>
        <div className={styles.showcaseStatus}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>Live gesture showcase — touchpad motion synced to screen</span>
        </div>
        <span className={`${styles.showcaseStepBadge} ${styles.tabular}`}>
          {step.headerBadge}
        </span>
      </div>

      {/* Windows 11 Laptop & Touchpad Hardware Stage */}
      <div className={styles.laptopStage}>
        {/* Floating Windows 11 On-Screen HUD */}
        <div className={styles.hudOverlay}>
          {step.id !== "seek" ? (
            <div className={styles.hudStandardRow}>
              <div className={styles.hudLeft}>
                <span
                  className={`${styles.hudIconBox} ${
                    step.tone === "amber"
                      ? styles.hudIconAmber
                      : step.tone === "cyan"
                        ? styles.hudIconCyan
                        : styles.hudIconGreen
                  }`}
                  aria-hidden="true"
                >
                  {step.id === "brightness" && <Sun size={16} />}
                  {step.id === "volume" && <Volume2 size={16} />}
                  {step.id === "mic" && <MicOff size={16} />}
                </span>
                <div className={styles.hudTextWrap}>
                  <div className={styles.hudEyebrow}>Windows 11 On-Screen HUD</div>
                  <div className={`${styles.hudTitle} ${styles.tabular}`}>
                    {step.hudTitle}
                  </div>
                </div>
              </div>
              <div className={styles.hudRight}>
                <div className={styles.hudProgressTrack}>
                  <div
                    className={`${styles.hudProgressFill} ${
                      step.tone === "amber"
                        ? styles.fillAmber
                        : step.tone === "cyan"
                          ? styles.fillCyan
                          : styles.fillGreen
                    }`}
                    style={{ width: `${step.hudPct}%` }}
                  />
                </div>
                <span
                  className={`${styles.hudValuePill} ${styles.tabular} ${
                    step.tone === "amber"
                      ? styles.pillAmber
                      : step.tone === "cyan"
                        ? styles.pillCyan
                        : styles.pillGreen
                  }`}
                >
                  {step.hudBadge}
                </span>
              </div>
            </div>
          ) : (
            <div className={styles.hudVideoRow}>
              <div className={styles.hudVideoTop}>
                <div className={styles.hudVideoLabel}>
                  <span className={styles.hudVideoIcon} aria-hidden="true">
                    <Play size={13} />
                  </span>
                  <span>Video Timeline Seek</span>
                </div>
                <span className={`${styles.hudVideoTime} ${styles.tabular}`}>
                  {step.videoTime}
                </span>
              </div>
              <div className={styles.hudVideoTrack}>
                <div
                  className={styles.hudVideoFill}
                  style={{ width: `${step.hudPct}%` }}
                />
                <div
                  className={styles.hudVideoThumb}
                  style={{ left: `${step.hudPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Crisp Vector Windows 11 Laptop Placeholder Hardware + Animated Touchpad Overlay */}
        <div
          className={styles.laptopVisualBox}
          role="region"
          aria-label="Touchpad Pilot live gesture showcase on a Windows 11 laptop"
        >
          {/* Laptop Screen + Keyboard Placeholder Visual (SVG hardware mockup) */}
          <svg
            viewBox="0 0 800 600"
            className={styles.laptopSvg}
            aria-hidden="true"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="win11bloom" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f2547" />
                <stop offset="48%" stopColor="#173e75" />
                <stop offset="100%" stopColor="#0b1526" />
              </linearGradient>
              <radialGradient id="win11glow" cx="50%" cy="46%" r="55%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#1d4ed8" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#09101c" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#353b46" />
                <stop offset="15%" stopColor="#262b35" />
                <stop offset="100%" stopColor="#181b22" />
              </linearGradient>
            </defs>

            {/* Backdrop */}
            <rect width="800" height="600" fill="#12151c" />

            {/* Open Display Lid */}
            <rect x="64" y="16" width="672" height="270" rx="14" fill="#0b0d12" stroke="#2c3340" strokeWidth="2" />
            <rect x="78" y="28" width="644" height="246" rx="6" fill="url(#win11bloom)" />
            <ellipse cx="400" cy="154" rx="220" ry="120" fill="url(#win11glow)" />
            {/* Stylized Windows 11 Bloom Petals */}
            <path d="M270 215 C325 110, 445 95, 515 170 C455 150, 345 168, 270 215 Z" fill="#60a5fa" opacity="0.34" />
            <path d="M310 230 C370 140, 480 120, 545 190 C480 185, 385 195, 310 230 Z" fill="#38bdf8" opacity="0.24" />
            {/* Taskbar */}
            <rect x="78" y="256" width="644" height="18" fill="#0f172a" opacity="0.82" />
            <rect x="370" y="262" width="60" height="6" rx="3" fill="#4f8cff" opacity="0.7" />

            {/* Hinge + Keyboard Deck */}
            <rect x="190" y="286" width="420" height="8" rx="3" fill="#11141a" />
            <polygon points="56,294 744,294 780,590 20,590" fill="url(#chassisGrad)" stroke="#384050" strokeWidth="1.5" />

            {/* Recessed Keyboard Grid */}
            <rect x="108" y="308" width="584" height="96" rx="6" fill="#11141b" stroke="#2c3240" strokeWidth="1" />
            {[0, 1, 2, 3].map((row) =>
              Array.from({ length: 14 }).map((_, col) => (
                <rect
                  key={`${row}-${col}`}
                  x={118 + col * 40.5}
                  y={316 + row * 21}
                  width={34}
                  height={16}
                  rx="2.5"
                  fill="#1d222d"
                  stroke="#2f3746"
                  strokeWidth="0.75"
                />
              ))
            )}

            {/* Physical Glass Precision Touchpad Base */}
            <rect
              x="212"
              y="420"
              width="376"
              height="156"
              rx="12"
              fill="#14171f"
              stroke="#3b4354"
              strokeWidth="1.75"
            />
          </svg>

          {/* Interactive/Animated Highlight Overlay Mapped Precisely Onto Touchpad Rect (212..588 / 800, 420..576 / 600) */}
          <div className={styles.touchpadOverlayRect} aria-hidden="true">
            {/* Left Edge Brightness Rail */}
            <div
              className={`${styles.zoneRailLeft} ${
                step.id === "brightness" ? styles.zoneActiveAmber : ""
              }`}
            >
              <span className={styles.zonePillTag}>BRIGHTNESS</span>
            </div>

            {/* Right Edge Volume Rail */}
            <div
              className={`${styles.zoneRailRight} ${
                step.id === "volume" ? styles.zoneActiveCyan : ""
              }`}
            >
              <span className={styles.zonePillTag}>VOLUME</span>
            </div>

            {/* Bottom Strip Seek */}
            <div
              className={`${styles.zoneStripBottom} ${
                step.id === "seek" ? styles.zoneActiveBlue : ""
              }`}
            >
              <span className={styles.zonePillTag}>SEEK +15s</span>
            </div>

            {/* Top-Right Corner Mic Mute */}
            <div
              className={`${styles.zoneCornerTopRight} ${
                step.id === "mic" ? styles.zoneActiveGreen : ""
              }`}
            >
              <span className={styles.zonePillTag}>MIC MUTE</span>
            </div>

            {/* Center Untouched Zone Label */}
            <div className={styles.padCenterLabel}>
              Normal Cursor &amp; 2-Finger Scroll
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 4-Gesture Step Switcher Pills */}
      <div className={styles.showcasePills} role="tablist" aria-label="Gesture showcase steps">
        {STEPS.map((item, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStepIdx(idx)}
              className={`${styles.showcasePill} ${active ? styles.showcasePillActive : ""}`}
            >
              <span className={`${styles.showcasePillNum} ${styles.tabular}`}>
                {item.num}
              </span>
              <span>{item.pillLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
