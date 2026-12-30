"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/food-ingredients-checker", label: "Food Checker" },
  { href: "/pc-game-finder", label: "Game Finder" },
  { href: "/touchpadpilot", label: "Products" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem("tr_theme");
        if (saved === "light" || saved === "dark") {
          setTheme(saved);
          document.documentElement.dataset.theme = saved;
        } else {
          document.documentElement.dataset.theme = "light";
        }
      } catch {
        // Ignore storage access errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("tr_theme", next);
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="wordmark" aria-label="TryAndRate Home">
          <span className="wordmark-mark" aria-hidden="true">
            TR
          </span>
          <span>
            TryAnd<span className="wordmark-accent">Rate</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: "0.42rem 0.68rem", fontSize: "0.84rem", minHeight: "38px" }}
            aria-label={theme === "dark" ? "Switch to day mode" : "Switch to night mode"}
            aria-pressed={theme === "dark"}
            onClick={toggleTheme}
          >
            {theme === "dark" ? (
              <>
                <Sun size={15} aria-hidden="true" />
                <span className="header-btn-label">Day</span>
              </>
            ) : (
              <>
                <Moon size={15} aria-hidden="true" />
                <span className="header-btn-label">Night</span>
              </>
            )}
          </button>

          <Link
            href="/food-ingredients-checker"
            className="btn btn-primary header-tools-cta"
          >
            Tools
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span className="header-btn-label">{open ? "Close" : "Menu"}</span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav-drawer" className="mobile-nav-drawer">
          <nav aria-label="Mobile navigation">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
