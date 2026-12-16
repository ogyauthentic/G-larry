"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";

const works = [
  [
    "Silent Body",
    "PORTRAIT / 2025",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1800&q=88",
    "work-tall",
  ],
  [
    "Red Earth",
    "DOCUMENTARY / 2024",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=88",
    "work-wide",
  ],
  [
    "After Hours",
    "STREET / 2025",
    "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=88",
    "work-wide",
  ],
  [
    "Soft Geometry",
    "FASHION / 2024",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=88",
    "work-tall",
  ],
  [
    "Inheritance",
    "PORTRAIT / 2025",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1800&q=88",
    "work-wide",
  ],
];

export default function GalleryPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewer === null) return;
      if (e.key === "Escape") setViewer(null);
      if (e.key === "ArrowRight") setViewer((viewer + 1) % works.length);
      if (e.key === "ArrowLeft")
        setViewer((viewer - 1 + works.length) % works.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer]);

  return (
    <main className="gallery-page">
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="menu-overlay dark"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="menu-head">
              <Link href="/">G-larry</Link>
              <button onClick={() => setMenuOpen(false)}>
                <X />
              </button>
            </div>
            <nav>
              {["Home", "Work", "About", "Collections", "Contact"].map(
                (item, i) => (
                  <motion.a
                    key={item}
                    href={`#${item.toLowerCase()}`}
                    onClick={() => setMenuOpen(false)}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 + i * 0.05 }}
                  >
                    <span>0{i + 1}</span>
                    {item}
                    <ArrowUpRight />
                  </motion.a>
                ),
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="gallery-hero" id="home">
        <img
          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2200&q=90"
          alt="Portrait by Alex Voss"
        />
        <div className="hero-shade" />
        <header className="nav">
          <Link className="photographer-name" href="/gallery/alex-voss">
            ALEX VOSS
          </Link>
          <button className="menu-button" onClick={() => setMenuOpen(true)}>
            <span>MENU</span>
            <Menu />
          </button>
        </header>
        <motion.div
          className="gallery-title"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.15 }}
        >
          <p>BERLIN / GERMANY</p>
          <h1>
            ALEX
            <br />
            VOSS
          </h1>
          <p>
            CAPTURING THE SPACE
            <br />
            BETWEEN PEOPLE.
          </p>
        </motion.div>
      </section>

      <section className="selected-work" id="work">
        <div className="section-heading horizontal">
          <p className="eyebrow">Selected work · 2024—2026</p>
          <h2>01 / The archive</h2>
        </div>
        <div className="work-grid">
          {works.map(([title, meta, src, className], i) => (
            <motion.button
              className={`work-item ${className}`}
              key={title}
              onClick={() => setViewer(i)}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
            >
              <div className="work-image">
                <img src={src} alt={title} />
                <span>VIEW +</span>
              </div>
              <div className="work-meta">
                <h3>{title}</h3>
                <p>{meta}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="photographer-about" id="about">
        <div>
          <p className="eyebrow">About the photographer</p>
          <h2>
            Light, memory,
            <br />
            <em>and human presence.</em>
          </h2>
        </div>
        <div className="about-content">
          <img
            src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=88"
            alt="Alex Voss portrait"
          />
          <p>
            Alex Voss is a Berlin-based photographer working across portraiture,
            documentary, and fashion. His practice explores the quiet tension
            between intimacy and distance.
          </p>
          <div>
            <a href="mailto:studio@alexvoss.com">studio@alexvoss.com</a>
            <a href="#top">Instagram ↗</a>
          </div>
        </div>
      </section>

      <section className="gallery-contact" id="contact">
        <p className="eyebrow">Available worldwide</p>
        <h2>
          LET'S MAKE
          <br />
          SOMETHING REAL.
        </h2>
        <a href="mailto:studio@alexvoss.com" className="button button-light">
          GET IN TOUCH <ArrowUpRight />
        </a>
      </section>
      <footer>
        <Link className="photographer-name" href="/gallery/alex-voss">
          ALEX VOSS
        </Link>
        <div className="footer-links">
          <a href="#top">Instagram</a>
          <a href="#top">Back to top</a>
          <Link href="/">G-larry</Link>
        </div>
      </footer>

      <AnimatePresence>
        {viewer !== null && (
          <motion.div
            className="photo-viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button className="viewer-close" onClick={() => setViewer(null)}>
              <X /> CLOSE
            </button>
            <button
              className="viewer-prev"
              onClick={() =>
                setViewer((viewer - 1 + works.length) % works.length)
              }
            >
              <ArrowLeft />
            </button>
            <motion.img
              key={viewer}
              src={works[viewer][2]}
              alt={works[viewer][0]}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            />
            <button
              className="viewer-next"
              onClick={() => setViewer((viewer + 1) % works.length)}
            >
              <ArrowRight />
            </button>
            <div className="viewer-meta">
              <span>{works[viewer][0]}</span>
              <span>
                {String(viewer + 1).padStart(2, "0")} /{" "}
                {String(works.length).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
