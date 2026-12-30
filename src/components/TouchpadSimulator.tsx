"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  LayoutGrid,
  MicOff,
  Monitor,
  Play,
  Sliders,
  Sun,
  Volume2,
} from "lucide-react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

type PhaseKey = "brightness" | "volume" | "seek" | "top";

const PHASE_ORDER: PhaseKey[] = ["brightness", "volume", "seek", "top"];

const LEGEND_ITEMS: { key: PhaseKey; label: string; dotClass: string }[] = [
  { key: "brightness", label: "Left Edge: Brightness", dotClass: styles.dotYellow },
  { key: "volume", label: "Right Edge: Volume", dotClass: styles.dotTeal },
  { key: "seek", label: "Bottom Edge: Video Seek", dotClass: styles.dotGreen },
  { key: "top", label: "Top Bar: Quick Actions", dotClass: styles.dotOrange },
];

function formatSeconds(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

export function TouchpadSimulator() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [briVal, setBriVal] = useState(20);
  const [volVal, setVolVal] = useState(34);
  const [seekSec, setSeekSec] = useState(72);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activePhase = PHASE_ORDER[phaseIdx];

  const transitionToPhase = useCallback((nextIdx: number) => {
    setPhaseIdx(nextIdx);
    const nextKey = PHASE_ORDER[nextIdx];
    if (nextKey === "brightness") setBriVal(20);
    else if (nextKey === "volume") setVolVal(34);
    else if (nextKey === "seek") setSeekSec(72);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Auto-cycle between the 4 gesture phases every 3.4s
  useEffect(() => {
    const cycleTimer = setInterval(() => {
      const nextIdx = (phaseIdx + 1) % PHASE_ORDER.length;
      transitionToPhase(nextIdx);
    }, 3400);
    return () => clearInterval(cycleTimer);
  }, [phaseIdx, transitionToPhase]);

  // Animate internal slider values per phase via interval callbacks
  useEffect(() => {
    if (reducedMotion || activePhase === "top") return;

    if (activePhase === "brightness") {
      const timer = setInterval(() => {
        setBriVal((prev) => {
          if (prev >= 76) {
            clearInterval(timer);
            return 76;
          }
          return Math.min(76, prev + 2);
        });
      }, 60);
      return () => clearInterval(timer);
    }

    if (activePhase === "volume") {
      const timer = setInterval(() => {
        setVolVal((prev) => {
          if (prev >= 87) {
            clearInterval(timer);
            return 87;
          }
          return Math.min(87, prev + 2);
        });
      }, 60);
      return () => clearInterval(timer);
    }

    if (activePhase === "seek") {
      const timer = setInterval(() => {
        setSeekSec((prev) => {
          if (prev >= 165) {
            clearInterval(timer);
            return 165;
          }
          return Math.min(165, prev + 4);
        });
      }, 65);
      return () => clearInterval(timer);
    }
  }, [activePhase, reducedMotion]);

  const handleSelectPhase = useCallback(
    (key: PhaseKey) => {
      const nextIdx = PHASE_ORDER.indexOf(key);
      if (nextIdx >= 0) transitionToPhase(nextIdx);
    },
    [transitionToPhase]
  );

  const displayBri = reducedMotion ? 76 : briVal;
  const displayVol = reducedMotion ? 87 : volVal;
  const displaySeek = reducedMotion ? 165 : seekSec;
  const seekPct = Math.round((displaySeek / 250) * 100);
  const veilOpacity =
    activePhase === "brightness" ? Math.max(0, ((76 - displayBri) / 56) * 0.48) : 0;

  let stepBadgeText = "Left Edge · Brightness 20% → 76%";
  if (activePhase === "volume") {
    stepBadgeText = "Right Edge · Volume 34% → 87%";
  } else if (activePhase === "seek") {
    stepBadgeText = "Bottom Edge · Video Seek 01:12 → 02:45";
  } else if (activePhase === "top") {
    stepBadgeText = "Top Bar · Mic Mute Triggered";
  }

  return (
    <div className={styles.showcaseCard}>
      {/* Top Frame Header Bar */}
      <div className={styles.showcaseHeader}>
        <div className={styles.showcaseStatus}>
          <span className={styles.statusDot} aria-hidden="true" />
          <span>Live gesture showcase — touchpad motion synced to screen</span>
        </div>
        <span className={`${styles.showcaseStepBadge} ${styles.tabular}`}>
          {stepBadgeText}
        </span>
      </div>

      {/* Laptop & Touchpad Visual Stage */}
      <div className={styles.laptopStage}>
        {/* Floating Windows 11 On-Screen HUD */}
        <div className={styles.hudOverlay} aria-live="off">
          {activePhase !== "seek" ? (
            <div className={styles.hudStandardRow}>
              <div className={styles.hudLeft}>
                <span
                  className={`${styles.hudIconBox} ${
                    activePhase === "brightness"
                      ? styles.hudIconAmber
                      : activePhase === "volume"
                        ? styles.hudIconCyan
                        : styles.hudIconOrange
                  }`}
                  aria-hidden="true"
                >
                  {activePhase === "brightness" && <Sun size={16} />}
                  {activePhase === "volume" && <Volume2 size={16} />}
                  {activePhase === "top" && <MicOff size={16} />}
                </span>
                <div className={styles.hudTextWrap}>
                  <div className={styles.hudEyebrow}>Windows 11 On-Screen HUD</div>
                  <div className={`${styles.hudTitle} ${styles.tabular}`}>
                    {activePhase === "brightness" &&
                      `Screen Brightness · 20% → ${displayBri}%`}
                    {activePhase === "volume" &&
                      `Master Volume · 34% → ${displayVol}%`}
                    {activePhase === "top" && "Microphone · Muted Instantly"}
                  </div>
                </div>
              </div>

              <div className={styles.hudRight}>
                {activePhase !== "top" && (
                  <div className={styles.hudProgressTrack}>
                    <div
                      className={`${styles.hudProgressFill} ${
                        activePhase === "brightness"
                          ? styles.fillAmber
                          : styles.fillCyan
                      }`}
                      style={{
                        width: `${activePhase === "brightness" ? displayBri : displayVol}%`,
                      }}
                    />
                  </div>
                )}
                <span
                  className={`${styles.hudValuePill} ${styles.tabular} ${
                    activePhase === "brightness"
                      ? styles.pillAmber
                      : activePhase === "volume"
                        ? styles.pillCyan
                        : styles.pillOrange
                  }`}
                >
                  {activePhase === "brightness" && `${displayBri}%`}
                  {activePhase === "volume" && `${displayVol}%`}
                  {activePhase === "top" && "Mic: Off"}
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
                  01:12 → {formatSeconds(displaySeek)} / 04:10
                </span>
              </div>
              <div className={styles.hudVideoTrack}>
                <div
                  className={styles.hudVideoFill}
                  style={{ width: `${seekPct}%` }}
                />
                <div
                  className={styles.hudVideoThumb}
                  style={{ left: `${seekPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Zoomed-In Windows 11 Laptop Photo + Perspective Glowing Touchpad Light Bars */}
        <div
          className={styles.laptopVisualBox}
          role="region"
          aria-label="Touchpad Pilot live gesture showcase on a Windows 11 laptop"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/touchpadpilot/media/laptop_zoomed_hero.jpg"
            alt="Zoomed-in Windows 11 laptop showing screen display, keyboard, and large precision touchpad"
            width={1200}
            height={896}
            loading="eager"
            fetchPriority="high"
            className={styles.laptopHeroImg}
          />

          {/* Dynamic Screen Brightness Veil (visually dims/brightens laptop display during Brightness phase) */}
          <div
            className={styles.screenBrightnessVeil}
            style={{ opacity: veilOpacity.toFixed(2) }}
            aria-hidden="true"
          />

          {/* Perspective Touchpad Light Bars Overlay */}
          <div className={styles.touchpadPerspectiveOverlay} aria-hidden="true">
            {/* 1. Top Quick-Action Strip (Warm Orange Glow) */}
            <div
              className={`${styles.tpLightZone} ${styles.tpZoneTop} ${styles.tpGlowOrange} ${
                activePhase === "top" ? styles.tpActive : ""
              }`}
            >
              <span className={styles.tpTopActionItem}>
                <Sliders size={10} />
                <span>Shot</span>
              </span>
              <span className={styles.tpTopActionItem}>
                <Monitor size={10} />
                <span>Desktop</span>
              </span>
              <span className={styles.tpTopActionItem}>
                <LayoutGrid size={10} />
                <span>Tasks</span>
              </span>
              <span className={styles.tpTopActionItem}>
                <Play size={10} />
                <span>Play</span>
              </span>
              <span
                className={`${styles.tpTopMuteItem} ${
                  activePhase === "top" ? styles.tpTopMuteActive : ""
                }`}
              >
                <MicOff size={10} />
                <span className={styles.tpMuteLabel}>Mute</span>
              </span>
            </div>

            {/* 2. Left Edge Bar: Vibrant Yellow Brightness Light Slider */}
            <div
              className={`${styles.tpLightZone} ${styles.tpZoneBrightness} ${styles.tpGlowYellow} ${
                activePhase === "brightness" ? styles.tpActive : ""
              }`}
            >
              <div
                className={styles.tpFillBrightness}
                style={{ height: `${displayBri}%` }}
              >
                <div className={styles.tpDragEdgeYellow} />
              </div>
              <Sun size={12} className={styles.tpZoneIconYellow} />
              <span className={`${styles.tpPillTag} ${styles.tpPillTagLeft} ${styles.tpPillTagYellow}`}>
                Screen brightness
              </span>
            </div>

            {/* 3. Right Edge Bar: Vibrant Teal/Cyan Volume Light Slider */}
            <div
              className={`${styles.tpLightZone} ${styles.tpZoneVolume} ${styles.tpGlowCyan} ${
                activePhase === "volume" ? styles.tpActive : ""
              }`}
            >
              <div
                className={styles.tpFillVolume}
                style={{ height: `${displayVol}%` }}
              >
                <div className={styles.tpDragEdgeCyan} />
              </div>
              <Volume2 size={12} className={styles.tpZoneIconCyan} />
              <span className={`${styles.tpPillTag} ${styles.tpPillTagRight} ${styles.tpPillTagCyan}`}>
                Volume
              </span>
            </div>

            {/* 4. Bottom Edge Bar: Vibrant Green Video Seek Light Slider */}
            <div
              className={`${styles.tpLightZone} ${styles.tpZoneSeek} ${styles.tpGlowGreen} ${
                activePhase === "seek" ? styles.tpActive : ""
              }`}
            >
              <div
                className={styles.tpFillSeek}
                style={{ width: `${seekPct}%` }}
              >
                <div className={styles.tpDragEdgeGreen} />
              </div>
              <span className={styles.tpSeekArrowLeft}>«</span>
              <span className={styles.tpSeekArrowRight}>»</span>
              <span className={`${styles.tpPillTag} ${styles.tpPillTagTop} ${styles.tpPillTagGreen}`}>
                Video seek
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gesture Legend Strip matching Stitch */}
      <div className={styles.legendStrip}>
        {LEGEND_ITEMS.map((item, idx) => {
          const isActive = item.key === activePhase;
          return (
            <React.Fragment key={item.key}>
              {idx > 0 && (
                <span className={styles.legendSep} aria-hidden="true">
                  •
                </span>
              )}
              <button
                type="button"
                onClick={() => handleSelectPhase(item.key)}
                className={`${styles.legendBtn} ${isActive ? styles.legendBtnActive : ""}`}
              >
                <span className={`${styles.legendDot} ${item.dotClass}`} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
