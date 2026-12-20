"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useVendors, vendorPath } from "../lib/vendor-store";

const photographers = [
  { name: "Mara Voss", place: "Berlin, DE", category: "FASHION / PORTRAIT", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=88" },
  { name: "Kenji Arata", place: "Tokyo, JP", category: "STREET / DOCUMENTARY", image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=88" },
  { name: "Nora Leclerc", place: "Paris, FR", category: "ARCHITECTURE", image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=88" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { vendors } = useVendors();
  const featured = vendors.filter((v) => v.status === "live").slice(0, 4);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <main>
      <AnimatePresence>
        {menuOpen && (
          <motion.div className="menu-overlay" initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}>
            <div className="menu-head"><span>G-larry</span><button aria-label="Close menu" onClick={() => setMenuOpen(false)}><X /></button></div>
            <nav>
              {["Galleries", "Photographers", "Collections", "Journal", "About"].map((item, i) => (
                <motion.a key={item} href={`#${item.toLowerCase()}`} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.06 }} onClick={() => setMenuOpen(false)}>
                  <span>0{i + 1}</span>{item}<ArrowUpRight />
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="hero" id="top">
        <img className="hero-image" src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=2200&q=90" alt="" />
        <div className="hero-shade" />
        <header className="nav">
          <Link className="brand" href="/">G-larry</Link>
          <button className="menu-button" onClick={() => setMenuOpen(true)}><span>MENU</span><Menu /></button>
        </header>
        <motion.div className="hero-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <p className="eyebrow">Independent photography platform · Volume 01</p>
          <h1>PHOTOGRAPHY<br />IS A LANGUAGE.</h1>
          <p className="hero-lede">A visual collection of moments, stories, and perspectives.</p>
        </motion.div>
        <div className="hero-actions">
          <a href="#galleries" className="button button-light">EXPLORE GALLERIES</a>
          <Link href="/dashboard" className="button button-outline">JOIN THE PLATFORM</Link>
        </div>
        <a className="scroll" href="#photographers"><span>SCROLL</span><ArrowDown /></a>
      </section>

      <section className="photographers section" id="photographers">
        <div className="section-heading">
          <p className="eyebrow">01 / Featured photographers</p>
          <h2>Distinct voices.<br /><em>Shared vision.</em></h2>
        </div>
        <div className="editorial-grid" id="galleries">
          {photographers.map((p, i) => (
            <motion.article className={`photographer-card card-${i}`} key={p.name} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7, delay: i * 0.08 }}>
              <Link href="/gallery/alex-voss" aria-label={`View ${p.name}'s portfolio`}>
                <div className="card-image"><img src={p.image} alt={p.name} /><span className="view-mark"><ArrowUpRight /></span></div>
                <div className="card-meta"><div><h3>{p.name}</h3><p>{p.place}</p></div><p>{p.category}</p></div>
              </Link>
            </motion.article>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="v-featured section" id="vendors">
          <div className="section-heading horizontal">
            <p className="eyebrow">{featured[0].vendorNumber} — {featured[featured.length - 1].vendorNumber}</p>
            <h2>Featured vendors</h2>
          </div>
          <div className="v-featured-grid">
            {featured.map((v, i) => (
              <motion.div key={v.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay: i * 0.08 }}>
                <Link href={vendorPath(v)} className="vc-card" aria-label={`Buka halaman ${v.name}`}>
                  <div className="vc-cover">
                    {v.cover && <motion.img src={v.cover} alt={v.name} whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />}
                    <span className="vc-num">{v.vendorNumber}</span>
                  </div>
                  <div className="vc-body">
                    <div className="vc-title"><h3>{v.name}</h3><ArrowUpRight aria-hidden /></div>
                    <p className="vc-meta"><span>{v.category}</span><span>{v.city}</span><span>{v.photos.length} foto</span></p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section className="manifesto section">
        <p className="eyebrow">02 / The platform</p>
        <h2>Independent eyes.<br />Unfiltered stories.</h2>
        <div className="manifesto-copy">
          <p>G-larry is a living archive for photographers who see differently. Every portfolio is a world of its own—built for images, shaped by intention.</p>
          <a href="/gallery/alex-voss" className="text-link">DISCOVER THE PLATFORM <ArrowUpRight /></a>
        </div>
      </section>

      <section className="collections section" id="Collections">
        <div className="section-heading horizontal">
          <p className="eyebrow">03 / Curated collections</p>
          <h2>Selected stories</h2>
        </div>
        <div className="collection-list">
          {["The Quiet Distance", "Nocturne, Tokyo", "Concrete Poems", "Human / Nature"].map((title, i) => (
            <motion.a href="/gallery/alex-voss" className="collection-row" key={title} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
              <span>0{i + 1}</span><h3>{title}</h3><p>{["LANDSCAPE", "STREET", "ARCHITECTURE", "DOCUMENTARY"][i]}</p><ArrowUpRight />
            </motion.a>
          ))}
        </div>
      </section>

      <footer>
        <Link className="brand" href="/">G-larry</Link>
        <div className="footer-links"><a href="#top">Instagram</a><a href="#top">Contact</a><Link href="/dashboard">For photographers</Link></div>
        <p>© 2026 G-larry. ALL RIGHTS RESERVED.</p>
      </footer>
    </main>
  );
}
