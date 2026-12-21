"use client";

import { use, useCallback, useMemo, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, ImagePlus, MessageCircle } from "lucide-react";
import Link from "next/link";
import { PhotoViewer, type ViewerImage } from "../../components/photo-viewer";
import { findVendor, useVendors, vendorPath } from "../../../lib/vendor-store";

const ALL = "Semua";

export default function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { vendors, ready } = useVendors();
  const vendor = useMemo(() => findVendor(vendors, id), [vendors, id]);
  const [album, setAlbum] = useState(ALL);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const closeViewer = useCallback(() => setLightbox(null), []);

  const albums = useMemo(
    () => Array.from(new Set((vendor?.photos ?? []).map((photo) => photo.album.trim()).filter(Boolean))),
    [vendor],
  );

  const activeAlbum = albums.includes(album) ? album : ALL;
  const shown = useMemo(
    () => (vendor ? (activeAlbum === ALL ? vendor.photos : vendor.photos.filter((photo) => photo.album.trim() === activeAlbum)) : []),
    [vendor, activeAlbum],
  );

  const viewerImages = useMemo<ViewerImage[]>(
    () => shown.map((photo) => ({ id: photo.id, src: photo.src, title: photo.caption || vendor?.name || "Photograph" })),
    [shown, vendor?.name],
  );

  if (!ready) return <main id="main" className="vp-root" aria-busy="true" />;

  if (!vendor) {
    return (
      <main id="main" className="vp-root vp-missing">
        <p className="eyebrow">Studio / {decodeURIComponent(id)}</p>
        <h1 className="display">This studio page does not exist.</h1>
        <p>No studio is registered under that number. Register one in the workspace and its public page is created immediately.</p>
        <div className="vp-actions">
          <Link href="/dashboard" className="button button--solid">Open workspace</Link>
          <Link href="/" className="button button--outline">Return home</Link>
        </div>
      </main>
    );
  }

  const viewerIndex = lightbox !== null && lightbox < shown.length ? lightbox : null;
  const waLink = vendor.whatsapp
    ? `https://wa.me/${vendor.whatsapp}?text=${encodeURIComponent(`Halo ${vendor.name}, saya ingin tanya soal booking.`)}`
    : "";

  return (
    <MotionConfig reducedMotion="user">
      <main id="main" className="vp-root">
        <section className="vp-hero">
          {vendor.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="vp-hero__image" src={vendor.cover} alt="" />
          )}
          <div className="vp-hero__veil" />
          <header className="vp-nav">
            <Link className="site-nav__brand" href="/">G-larry</Link>
            <Link href="/dashboard" className="vp-nav__link">Workspace</Link>
          </header>

          <motion.div
            className="shell vp-hero__inner"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 0.68, 0.2, 1] }}
          >
            <div className="vp-badges">
              <span className="vp-badge">Studio no. {vendor.vendorNumber}</span>
              {vendor.status === "draft" && <span className="vp-badge vp-badge--draft">Draft · hidden from the directory</span>}
            </div>
            <h1 className="display vp-hero__title">{vendor.name}</h1>
            <div className="vp-hero__meta">
              <span>{vendor.category}</span>
              {vendor.city && <span>{vendor.city}</span>}
              <span>{vendor.photos.length} photographs</span>
            </div>
            {vendor.bio && <p className="vp-hero__bio">{vendor.bio}</p>}
            <div className="vp-actions">
              {waLink && (
                <a className="button button--solid" href={waLink} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden /> Booking via WhatsApp
                </a>
              )}
              {vendor.photos.length > 0 && (
                <a className="button button--outline" href="#galeri">
                  View gallery <ArrowUpRight aria-hidden />
                </a>
              )}
            </div>
          </motion.div>
        </section>

        <section className="vp-gallery section" id="galeri">
          <div className="shell">
            <div className="vp-gallery__head">
              <div>
                <p className="eyebrow">01 / {vendor.name}</p>
                <h2 className="display">Selected work</h2>
              </div>
              {albums.length > 1 && (
                <div className="vp-chips" role="group" aria-label="Filter album">
                  {[ALL, ...albums].map((name) => (
                    <button
                      key={name}
                      className="v-chip"
                      aria-pressed={activeAlbum === name}
                      onClick={() => {
                        setAlbum(name);
                        setLightbox(null);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {vendor.photos.length === 0 ? (
              <div className="vp-empty">
                <ImagePlus aria-hidden />
                <h3>The gallery is empty</h3>
                <p>{vendor.name} has not uploaded any photographs yet. Add them from the workspace and this page will update automatically.</p>
                <Link href="/dashboard" className="button button--solid">Add photographs</Link>
              </div>
            ) : (
              <div className={`vp-grid vp-grid--${vendor.theme}`}>
                {shown.map((photo, i) => (
                  <motion.button
                    key={photo.id}
                    className="vp-item"
                    onClick={() => setLightbox(i)}
                    aria-label={`View photograph ${i + 1}${photo.caption ? `: ${photo.caption}` : ""}`}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: Math.min(i, 10) * 0.04, ease: [0.22, 0.68, 0.2, 1] }}
                  >
                    <figure className="vp-frame">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.src} alt={photo.caption || `${vendor.name}, photograph ${i + 1}`} loading="lazy" />
                    </figure>
                    {photo.caption && <span className="vp-cap">{photo.caption}</span>}
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </section>

        <footer className="vp-footer">
          <Link className="site-nav__brand" href="/">G-larry</Link>
          <span>{vendor.name} · {vendorPath(vendor)}</span>
          <a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            Back to top
          </a>
        </footer>

        <PhotoViewer
          images={viewerImages}
          index={viewerIndex}
          onIndexChange={setLightbox}
          onClose={closeViewer}
          label={`${vendor.name} photo viewer`}
        />
      </main>
    </MotionConfig>
  );
}
