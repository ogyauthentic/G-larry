"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";

export type SiteNavItem = { label: string; href: string };

export function SiteNav({
  items,
  brand = "G-larry",
  brandHref = "/",
  dark = false,
}: {
  items: SiteNavItem[];
  brand?: string;
  brandHref?: string;
  dark?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header className="site-nav">
        <Link className="site-nav__brand" href={brandHref} aria-label={`${brand} — home`}>
          {brand}
        </Link>
        <button className="menu-trigger" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="site-menu">
          <span>Menu</span>
          <Menu aria-hidden />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className={`menu-overlay${dark ? " menu-overlay--dark" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0, y: "-4%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "-4%" }}
            transition={{ duration: 0.45, ease: [0.22, 0.68, 0.2, 1] }}
          >
            <div className="menu-overlay__head">
              <Link href={brandHref} onClick={() => setOpen(false)}>
                {brand}
              </Link>
              <button className="menu-overlay__close" onClick={() => setOpen(false)} aria-label="Close navigation">
                <X aria-hidden />
              </button>
            </div>
            <nav>
              {items.map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.035, duration: 0.4, ease: [0.22, 0.68, 0.2, 1] }}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                  <ArrowUpRight aria-hidden />
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
