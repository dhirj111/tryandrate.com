import React from "react";
import styles from "./touchpadpilot.module.css";
import { TouchpadPilotTopBar, TouchpadPilotFooter } from "@/components/TouchpadPilotChrome";

export default function TouchpadPilotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.tpShell}>
      <TouchpadPilotTopBar />
      <div className={styles.tpMain}>{children}</div>
      <TouchpadPilotFooter />
    </div>
  );
}
