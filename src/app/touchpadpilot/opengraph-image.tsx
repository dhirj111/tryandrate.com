import { ImageResponse } from "next/og";

export const alt =
  "Touchpad Pilot — Turn Your Windows Touchpad into a Smart Control Deck by TryAndRate";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          backgroundColor: "#0F1115",
          color: "#F2F4F8",
          fontFamily: "system-ui, sans-serif",
          border: "1px solid #2C313A",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#4F8CFF",
                color: "#0F1115",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "22px",
              }}
            >
              TP
            </div>
            <div style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Touchpad Pilot
            </div>
          </div>

          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "rgba(52, 211, 153, 0.14)",
              border: "1px solid rgba(52, 211, 153, 0.45)",
              color: "#34D399",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            Windows 10 &amp; 11 · v0.1.0
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Turn Your Windows Touchpad into a Smart Control Deck
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#9AA3B2",
              lineHeight: 1.4,
            }}
          >
            Edge Brightness &amp; Volume sliders, media scrubbing, live mic mute, app profiles, and custom shortcuts.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "24px",
            borderTop: "1px solid #2C313A",
            fontSize: "20px",
            color: "#9AA3B2",
          }}
        >
          <div style={{ display: "flex", gap: "28px" }}>
            <span style={{ color: "#34D399", fontWeight: 600 }}>14-Day Free Trial</span>
            <span>$12 USD / year</span>
            <span>Offline License Key</span>
          </div>
          <div style={{ color: "#4F8CFF", fontWeight: 700 }}>tryandrate.com/touchpadpilot</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
