"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  Pause,
  Play,
  Settings,
  SkipForward,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

type ControlMode = "always-active" | "keyboard-triggered";

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function TouchpadSimulator() {
  const [mode, setMode] = useState<ControlMode>("always-active");
  const [overlayTriggered, setOverlayTriggered] = useState(false);

  const [brightness, setBrightness] = useState(76);
  const [volume, setVolume] = useState(64);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mediaSeconds, setMediaSeconds] = useState(74); // out of 222s (3:42)
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [hudVisible, setHudVisible] = useState<"brightness" | "volume" | "none">("none");
  const [toast, setToast] = useState<string | null>(null);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [ambientPos, setAmbientPos] = useState<{ x: number; y: number; label: string }>({
    x: 92,
    y: 50,
    label: "Volume Glide",
  });

  const hudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 1800);
  };

  const flashHud = (which: "brightness" | "volume") => {
    setHudVisible(which);
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    hudTimerRef.current = setTimeout(() => setHudVisible("none"), 1600);
  };

  const stopAmbient = () => {
    if (ambientEnabled) setAmbientEnabled(false);
  };

  // Respect prefers-reduced-motion & drive idle ambient demo
  useEffect(() => {
    if (!ambientEnabled) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const t = setTimeout(() => setAmbientEnabled(false), 0);
      return () => clearTimeout(t);
    }

    const steps: Array<{
      x: number;
      y: number;
      label: string;
      run: () => void;
    }> = [
      {
        x: 92,
        y: 68,
        label: "Right Edge: Volume 48%",
        run: () => {
          setVolume(48);
          setHudVisible("volume");
        },
      },
      {
        x: 92,
        y: 28,
        label: "Right Edge: Volume 84%",
        run: () => {
          setVolume(84);
          setHudVisible("volume");
        },
      },
      {
        x: 8,
        y: 65,
        label: "Left Edge: Brightness 55%",
        run: () => {
          setBrightness(55);
          setHudVisible("brightness");
        },
      },
      {
        x: 8,
        y: 26,
        label: "Left Edge: Brightness 90%",
        run: () => {
          setBrightness(90);
          setHudVisible("brightness");
        },
      },
      {
        x: 34,
        y: 86,
        label: "Media Strip: Seek 1:18",
        run: () => {
          setHudVisible("none");
          setMediaSeconds(78);
        },
      },
      {
        x: 68,
        y: 86,
        label: "Media Strip: Seek 2:25",
        run: () => {
          setHudVisible("none");
          setMediaSeconds(145);
        },
      },
    ];

    let idx = 0;
    const interval = setInterval(() => {
      const step = steps[idx % steps.length];
      setAmbientPos({ x: step.x, y: step.y, label: step.label });
      step.run();
      idx += 1;
    }, 1500);

    return () => clearInterval(interval);
  }, [ambientEnabled]);

  const handleBrightnessPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    stopAmbient();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const pct = Math.round(ratio * 100);
    setBrightness(pct);
    flashHud("brightness");
  };

  const handleVolumePointer = (e: React.PointerEvent<HTMLDivElement>) => {
    stopAmbient();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = 1 - Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const pct = Math.round(ratio * 100);
    setVolume(pct);
    if (pct > 0 && speakerMuted) setSpeakerMuted(false);
    flashHud("volume");
  };

  const handleSeekPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    stopAmbient();
    if (mode === "keyboard-triggered" && !overlayTriggered) {
      showToast("Trigger Ctrl x2 or CapsLock Hold first in Keyboard Mode");
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const sec = Math.round(ratio * 222);
    setMediaSeconds(sec);
    showToast(`Seek Media -> ${formatTime(sec)}`);
  };

  const togglePlay = () => {
    stopAmbient();
    setIsPlaying((p) => {
      showToast(p ? "Media Paused" : "Media Playing");
      return !p;
    });
  };

  const toggleMic = () => {
    stopAmbient();
    setMicMuted((m) => {
      showToast(m ? "Microphone Live" : "Microphone Muted");
      return !m;
    });
  };

  const toggleSpeakerMute = () => {
    stopAmbient();
    setSpeakerMuted((m) => {
      showToast(m ? "Speaker Unmuted" : "Speaker Muted");
      return !m;
    });
    flashHud("volume");
  };

  const adjustSpeed = (delta: number) => {
    stopAmbient();
    setPlaybackSpeed((prev) => {
      const next = Math.min(2.0, Math.max(0.5, Number((prev + delta).toFixed(2))));
      showToast(`Playback Speed ${next}x`);
      return next;
    });
  };

  const effectiveBrightness = 0.45 + (brightness / 100) * 0.65;

  return (
    <div
      className={styles.simShell}
      onPointerDown={stopAmbient}
      aria-label="Interactive Virtual Touchpad Simulator"
    >
      {/* Top Mode Switcher */}
      <div className={styles.simTopControls}>
        <div className={styles.modeTabs} role="tablist" aria-label="Touchpad Trigger Mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "always-active"}
            className={`${styles.modeTab} ${
              mode === "always-active" ? styles.modeTabActive : ""
            }`}
            onClick={() => {
              stopAmbient();
              setMode("always-active");
              setOverlayTriggered(false);
              showToast("Always-Active Edge Controls enabled");
            }}
          >
            Always-Active Edge Controls
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "keyboard-triggered"}
            className={`${styles.modeTab} ${
              mode === "keyboard-triggered" ? styles.modeTabActive : ""
            }`}
            onClick={() => {
              stopAmbient();
              setMode("keyboard-triggered");
              showToast("Keyboard-Triggered Mode (Ctrl x2 / CapsLock Hold)");
            }}
          >
            Keyboard-Triggered Mode (Ctrl x2 / CapsLock Hold)
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {mode === "keyboard-triggered" && (
            <button
              type="button"
              className={overlayTriggered ? styles.btnPrimary : styles.btnSecondary}
              style={{ padding: "0.45rem 0.85rem", fontSize: "0.82rem" }}
              onClick={() => {
                stopAmbient();
                setOverlayTriggered((v) => {
                  showToast(
                    !v
                      ? "Overlay Active (Ctrl x2): Cursor frozen for scrubbing"
                      : "Overlay Off: Normal cursor restored"
                  );
                  return !v;
                });
              }}
            >
              {overlayTriggered ? "Overlay Active (Click to Release)" : "Simulate Double-Tap Ctrl"}
            </button>
          )}
          {!ambientEnabled && (
            <button
              type="button"
              className={styles.shortcutPill}
              onClick={() => setAmbientEnabled(true)}
            >
              Replay Auto-Demo
            </button>
          )}
        </div>
      </div>

      {/* Top 5 Customizable Shortcut Pills */}
      <div className={styles.shortcutRow} aria-label="Top 5 Customizable Shortcut Actions">
        {[
          { label: "Screenshot (Win+PrtScn)", icon: Camera, msg: "Screenshot captured (Win+PrtScn)" },
          { label: "Show Desktop", icon: Monitor, msg: "Action: Show Desktop (Win+D)" },
          { label: "Task View", icon: SlidersHorizontal, msg: "Action: Task View (Win+Tab)" },
          { label: "Lock Screen", icon: Lock, msg: "Action: Lock Screen (Win+L)" },
          { label: "Settings", icon: Settings, msg: "Opened Touchpad Pilot Settings" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              className={styles.shortcutPill}
              onClick={() => {
                stopAmbient();
                showToast(item.msg);
              }}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Miniature Windows 11 Desktop Preview */}
      <div
        className={styles.desktopPreview}
        style={{ filter: `brightness(${effectiveBrightness})` }}
      >
        {/* Left Floating Brightness HUD */}
        <div
          className={`${styles.hudPillLeft} ${
            hudVisible === "brightness" ? styles.hudVisible : styles.hudHidden
          }`}
          aria-live="polite"
        >
          <Sun size={14} color="#F5B942" aria-hidden="true" />
          <div className={styles.hudTrack}>
            <div className={styles.hudFillBright} style={{ height: `${brightness}%` }} />
          </div>
          <span style={{ fontSize: "0.68rem", fontWeight: 700 }}>{brightness}</span>
        </div>

        {/* Right Floating Volume HUD */}
        <div
          className={`${styles.hudPillRight} ${
            hudVisible === "volume" ? styles.hudVisible : styles.hudHidden
          }`}
          aria-live="polite"
        >
          {speakerMuted || volume === 0 ? (
            <VolumeX size={14} color="#F87171" aria-hidden="true" />
          ) : (
            <Volume2 size={14} color="#4F8CFF" aria-hidden="true" />
          )}
          <div className={styles.hudTrack}>
            <div
              className={styles.hudFillVol}
              style={{ height: `${speakerMuted ? 0 : volume}%` }}
            />
          </div>
          <span style={{ fontSize: "0.68rem", fontWeight: 700 }}>
            {speakerMuted ? "0" : volume}
          </span>
        </div>

        {/* Top On-Screen HUD Toast */}
        {toast && (
          <div className={styles.hudToast} role="status">
            {toast}
          </div>
        )}

        {/* Desktop Status Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
            fontSize: "0.8rem",
            color: "#9AA3B2",
          }}
        >
          <span>
            Desktop Preview &middot;{" "}
            <strong style={{ color: "#F2F4F8" }}>
              {isFullscreen ? "Fullscreen Player" : "Windowed Mode"}
            </strong>
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "999px",
                background: micMuted ? "#F87171" : "#34D399",
              }}
            />
            Mic: <strong style={{ color: "#F2F4F8" }}>{micMuted ? "Muted" : "Live"}</strong>
            &nbsp;&middot;&nbsp;Speed:{" "}
            <strong style={{ color: "#F2F4F8" }}>{playbackSpeed}x</strong>
          </span>
        </div>

        {/* Sample Media Player Timeline */}
        <div
          style={{
            background: "rgba(15, 17, 21, 0.78)",
            border: "1px solid #2C313A",
            borderRadius: "12px",
            padding: "0.85rem 1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "0.5rem",
              flexWrap: "wrap",
              marginBottom: "0.65rem",
            }}
          >
            <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "#F2F4F8" }}>
              {isPlaying ? "Playing" : "Paused"}: Windows Precision Touchpad Demo
            </div>
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className={styles.shortcutPill}
                onClick={() => adjustSpeed(-0.25)}
                aria-label="Speed Down"
              >
                -0.25x
              </button>
              <button
                type="button"
                className={styles.shortcutPill}
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause Media" : "Play Media"}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                className={styles.shortcutPill}
                onClick={() => adjustSpeed(0.25)}
                aria-label="Speed Up"
              >
                +0.25x
              </button>
              <button
                type="button"
                className={styles.shortcutPill}
                onClick={toggleMic}
                aria-label="Toggle Mic Mute"
              >
                {micMuted ? <MicOff size={13} color="#F87171" /> : <Mic size={13} color="#34D399" />}
              </button>
              <button
                type="button"
                className={styles.shortcutPill}
                onClick={() => {
                  stopAmbient();
                  setIsFullscreen((f) => {
                    showToast(!f ? "Entered Fullscreen (F)" : "Exited Fullscreen");
                    return !f;
                  });
                }}
                aria-label="Toggle Fullscreen"
              >
                <Maximize2 size={13} />
              </button>
            </div>
          </div>

          <div
            style={{
              height: "7px",
              borderRadius: "999px",
              background: "#2C313A",
              overflow: "hidden",
              marginBottom: "0.35rem",
            }}
          >
            <div
              style={{
                width: `${(mediaSeconds / 222) * 100}%`,
                height: "100%",
                background: "#34D399",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.75rem",
              color: "#9AA3B2",
              fontFamily: "var(--font-mono)",
            }}
          >
            <span>{formatTime(mediaSeconds)}</span>
            <span>3:42</span>
          </div>
        </div>
      </div>

      {/* Draggable Virtual Touchpad Surface */}
      <div
        className={styles.touchpadSurface}
        role="application"
        aria-label="Draggable Virtual Touchpad"
      >
        {/* Ambient Idle Finger Indicator */}
        {ambientEnabled && (
          <div
            className={styles.ambientFinger}
            style={{ left: `${ambientPos.x}%`, top: `${ambientPos.y}%` }}
            title={ambientPos.label}
            aria-hidden="true"
          />
        )}

        {/* Top-Left Corner Button */}
        <button
          type="button"
          className={styles.cornerBtn}
          onClick={() => {
            stopAmbient();
            showToast("Corner Button: Screenshot (Win+PrtScn)");
          }}
        >
          <Camera size={14} aria-hidden="true" />
          <span>Shot</span>
        </button>

        {/* Top Info Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.78rem",
            color: "#9AA3B2",
            borderBottom: "1px dashed #2C313A",
          }}
        >
          {ambientEnabled
            ? `Auto-Demo: ${ambientPos.label} (drag any edge to take over)`
            : "Drag Left/Right rails vertically or Bottom strip horizontally"}
        </div>

        {/* Top-Right Corner Button */}
        <button type="button" className={styles.cornerBtn} onClick={toggleMic}>
          {micMuted ? <MicOff size={14} color="#F87171" /> : <Mic size={14} color="#34D399" />}
          <span>{micMuted ? "Mic Off" : "Mic Live"}</span>
        </button>

        {/* Left Edge Brightness Glide Rail */}
        <div
          className={styles.railZone}
          role="slider"
          tabIndex={0}
          aria-label="Left Edge Screen Brightness Slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={brightness}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            handleBrightnessPointer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0) handleBrightnessPointer(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setBrightness((b) => Math.min(100, b + 5));
              flashHud("brightness");
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setBrightness((b) => Math.max(0, b - 5));
              flashHud("brightness");
            }
          }}
        >
          <Sun size={16} color="#F5B942" aria-hidden="true" />
          <span>Bright</span>
          <span style={{ color: "#F5B942", fontSize: "0.72rem" }}>{brightness}%</span>
        </div>

        {/* Center Touchpad Surface (Normal Cursor or Keyboard-Triggered Scrub) */}
        <div
          className={styles.centerZone}
          onPointerDown={(e) => {
            if (mode === "keyboard-triggered" && overlayTriggered) {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleSeekPointer(e);
            }
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0 && mode === "keyboard-triggered" && overlayTriggered) {
              handleSeekPointer(e);
            }
          }}
        >
          {mode === "always-active" ? (
            <>
              <strong style={{ color: "#F2F4F8", marginBottom: "0.25rem" }}>
                Center Area: Normal Mouse Cursor
              </strong>
              <span>
                100% normal cursor movement &amp; native 2-finger scroll. Edges handle Brightness,
                Volume, Seek &amp; 4 Corner Buttons.
              </span>
            </>
          ) : overlayTriggered ? (
            <>
              <strong style={{ color: "#4F8CFF", marginBottom: "0.25rem" }}>
                Control Overlay Active — Drag Here to Scrub Media
              </strong>
              <span>Cursor movement is frozen for precision timeline scrubbing.</span>
            </>
          ) : (
            <>
              <strong style={{ color: "#F2F4F8", marginBottom: "0.25rem" }}>
                Center Area: Normal Cursor (Untouched)
              </strong>
              <span>
                Click &ldquo;Simulate Double-Tap Ctrl&rdquo; above to turn the full pad into a
                media control surface.
              </span>
            </>
          )}
        </div>

        {/* Right Edge Volume Glide Rail */}
        <div
          className={styles.railZone}
          role="slider"
          tabIndex={0}
          aria-label="Right Edge System Volume Slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={speakerMuted ? 0 : volume}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            handleVolumePointer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0) handleVolumePointer(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setVolume((v) => Math.min(100, v + 5));
              flashHud("volume");
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setVolume((v) => Math.max(0, v - 5));
              flashHud("volume");
            }
          }}
        >
          <Volume2 size={16} color="#4F8CFF" aria-hidden="true" />
          <span>Volume</span>
          <span style={{ color: "#4F8CFF", fontSize: "0.72rem" }}>
            {speakerMuted ? "Muted" : `${volume}%`}
          </span>
        </div>

        {/* Bottom-Left Corner Button */}
        <button type="button" className={styles.cornerBtn} onClick={togglePlay}>
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span>{isPlaying ? "Pause" : "Play"}</span>
        </button>

        {/* Bottom Media Scrub Strip */}
        <div
          className={styles.stripZone}
          role="slider"
          tabIndex={0}
          aria-label="Bottom Strip Horizontal Media Scrubber"
          aria-valuemin={0}
          aria-valuemax={222}
          aria-valuenow={mediaSeconds}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            handleSeekPointer(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0) handleSeekPointer(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              setMediaSeconds((s) => Math.min(222, s + 10));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setMediaSeconds((s) => Math.max(0, s - 10));
            }
          }}
        >
          <SkipForward size={15} color="#34D399" aria-hidden="true" />
          <span>Center / Bottom Strip: Drag Horizontally to Seek ({formatTime(mediaSeconds)})</span>
        </div>

        {/* Bottom-Right Corner Button */}
        <button type="button" className={styles.cornerBtn} onClick={toggleSpeakerMute}>
          {speakerMuted ? <VolumeX size={14} color="#F87171" /> : <Volume2 size={14} />}
          <span>Mute</span>
        </button>
      </div>
    </div>
  );
}
