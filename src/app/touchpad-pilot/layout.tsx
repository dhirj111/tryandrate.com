import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Touchpad Pilot — Precision Windows Touchpad Edge Controls",
    template: "%s | Touchpad Pilot",
  },
  description:
    "Master your Windows 10 & 11 laptop touchpad — Always-On Edge Brightness, Volume, Video Seek, Mic Mute, and 4 customizable corner buttons.",
  openGraph: {
    title: "Touchpad Pilot — Turn Your Laptop Touchpad Into a Precision Control Surface",
    description:
      "Always-On Edge Brightness, Volume, Video Seek, Mic Mute, and 4 custom corner buttons for Windows 10 & 11. 14-day free trial, $12/year Pro.",
    type: "website",
  },
};

export default function TouchpadPilotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
