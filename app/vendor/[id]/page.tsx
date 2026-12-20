"use client";

import { use, useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, ImagePlus, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { findVendor, useVendors, vendorPath } from "../../../lib/vendor-store";

const ALL = "Semua";

export default function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { vendors, ready } = useVendors();
  const vendor = useMemo(() => findVendor(vendors, id), [vendors, id]);
  const [album, setAlbum] = useState(ALL);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const albums = useMemo(
    () => Array.from(new Set((vendor?.photos ?? []).map((p) => p.album.trim()).filter(Boolean))),
    [vendor],
  );
  const activeAlbum = albums.includes(album) ? album : ALL;
  const shown = useMemo(
    () => (vendor ? (activeAlbum === ALL ? vendor.photos : vendor.photos.filter((p) => p.album.trim() === activeAlbum)) : []),
    [vendor, activeAlbum],
  );

  useEffect(() => {
    if (lightbox === null) return;
    const count = shown.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % count));
      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + count) % count));
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [lightbox, shown.length]);

  if (!ready) return <main className="v-root" aria-busy="true" />;

  if (!vendor) {
    return (
      <main className="v-root v-missing">
        <p className="v-mono">Vendor {decodeURIComponent(id)}</p>
        <h1>Halaman ini belum ada.</h1>
        <p>Belum ada vendor dengan nomor tersebut. Daftarkan vendor baru di dashboard dan halamannya langsung aktif.</p>
        <div className="v-actions">
          <Link href="/dashboard" className="v-btn">Buka dashboard</Link>
          <Link href="/" className="v-btn ghost">Ke beranda</Link>
        </div>
      </main>
    );
  }

  const current = lightbox !== null ? shown[lightbox] : null;
  const waLink = vendor.whatsapp
    ? `https://wa.me/${vendor.whatsapp}?text=${encodeURIComponent(`Halo ${vendor.name}, saya ingin tanya soal booking.`)}`
    : "";

  return (
    <MotionConfig reducedMotion="user">
      <main className="v-root">
        <section className="v-hero">
          {vendor.cover && <img className="v-hero-img" src={vendor.cover} alt="" />}
          <div className="v-hero-shade" />
          <header className="v-nav">
            <Link className="brand" href="/">G-larry</Link>
            <Link href="/dashboard" className="v-navlink">Dashboard</Link>
          </header>
          <motion.div className="v-hero-copy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="v-badges">
              <span className="v-badge">VENDOR NO. {vendor.vendorNumber}</span>
              {vendor.status === "draft" && <span className="v-badge v-badge-draft">Draft, belum tampil di beranda</span>}
            </div>
            <h1>{vendor.name}</h1>
            <p className="v-meta">
              <span>{vendor.category}</span>
              {vendor.city && <span>{vendor.city}</span>}
              <span>{vendor.photos.length} foto</span>
            </p>
            {vendor.bio && <p className="v-bio">{vendor.bio}</p>}
            <div className="v-actions">
              {waLink && (
                <a className="v-btn" href={waLink} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden /> Booking via WhatsApp
                </a>
              )}
              {vendor.photos.length > 0 && <a className="v-btn ghost" href="#galeri">Lihat galeri</a>}
            </div>
          </motion.div>
        </section>

        <section className="v-gallery-section" id="galeri">
          <div className="v-gallery-head">
            <h2>Galeri</h2>
            {albums.length > 1 && (
              <div className="v-chips" role="group" aria-label="Filter album">
                {[ALL, ...albums].map((a) => (
                  <button key={a} className="v-chip" aria-pressed={activeAlbum === a} onClick={() => setAlbum(a)}>
                    {a}
                  </button>
                ))}
              </div>
            )}
          </div>

          {vendor.photos.length === 0 ? (
            <div className="v-empty">
              <ImagePlus aria-hidden />
              <h3>Galeri masih kosong</h3>
              <p>{vendor.name} belum mengunggah foto. Tambahkan foto lewat dashboard dan halaman ini akan terisi otomatis.</p>
              <Link href="/dashboard" className="v-btn">Isi galeri di dashboard</Link>
            </div>
          ) : (
            <div className={`v-gallery v-${vendor.theme}`}>
              {shown.map((p, i) => (
                <motion.button
                  key={p.id}
                  className="v-item"
                  onClick={() => setLightbox(i)}
                  aria-label={`Buka foto ${i + 1}${p.caption ? `: ${p.caption}` : ""}`}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: Math.min(i, 12) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <div className="v-frame">
                    <motion.img src={p.src} alt={p.caption || `${vendor.name}, foto ${i + 1}`} loading="lazy" whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />
                  </div>
                  {p.caption && <span className="v-cap">{p.caption}</span>}
                </motion.button>
              ))}
            </div>
          )}
        </section>

        <footer className="v-footer">
          <Link className="brand" href="/">G-larry</Link>
          <span>{vendor.name}, halaman {vendorPath(vendor)}</span>
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Kembali ke atas</a>
        </footer>

        <AnimatePresence>
          {current && lightbox !== null && (
            <motion.div
              className="v-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Penampil foto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightbox(null)}
            >
              <button className="v-lb-close" autoFocus onClick={() => setLightbox(null)}><X aria-hidden /> Tutup</button>
              {shown.length > 1 && (
                <>
                  <button className="v-lb-nav prev" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + shown.length) % shown.length); }}><ArrowLeft aria-hidden /></button>
                  <button className="v-lb-nav next" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % shown.length); }}><ArrowRight aria-hidden /></button>
                </>
              )}
              <motion.img
                key={current.id}
                src={current.src}
                alt={current.caption || vendor.name}
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                onClick={(e) => e.stopPropagation()}
              />
              <div className="v-lb-meta" onClick={(e) => e.stopPropagation()}>
                <span>{current.caption || vendor.name}</span>
                <span aria-live="polite">{lightbox + 1} / {shown.length}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
