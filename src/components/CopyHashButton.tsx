"use client";

import React, { useState } from "react";
import styles from "@/app/touchpadpilot/touchpadpilot.module.css";

interface CopyHashButtonProps {
  value: string;
  label?: string;
}

export function CopyHashButton({ value, label = "Copy" }: CopyHashButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const finish = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(finish).catch(finish);
    } else {
      finish();
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`${styles.copyHashBtn} ${copied ? styles.copyHashBtnDone : ""}`}
      aria-label={`Copy SHA-256 checksum ${value}`}
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}
