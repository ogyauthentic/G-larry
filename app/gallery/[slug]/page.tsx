"use client";

import { use, useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PhotoViewer, type ViewerImage } from "../../components/photo-viewer";
import { SiteNav } from "../../components/site-nav";
import { getPortfolio } from "../../../lib/portfolios";

const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.6, ease: [0.22, 0.68, 0.2, 1] as const },
};

export default function GalleryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const portfolio = getPortfolio(slug);
  const [viewer, setViewer] = useState<number | null>(null);
  const closeViewer = useCallback(() => setViewer(null), []);

  const viewerImages = useMemo<ViewerImage[]>(
    () =>
      (portfolio?.works ?? []).map((work) => ({
        id: work.title,
        src: work.image,
        title: work.title,
        alt: `${work.title} — ${work.category} by ${portfolio?.name ?? "G-larry"}`,
      })),
    [portfolio],
  );

  if (!portfolio) {
    return (
      <main id="main" className="portfolio-missing">
        <p className="eyebrow">Portfolio / {decodeURIComponent(slug)}</p>
        <h1 className="display">This portfolio is not published.</h1>
        <p>The address may have changed, or the photographer has not published this page yet.</p>
        <div className="portfolio-missing__actions">
          <Link href="/" className="button button--solid">Return to the archive</Link>
          <Link href="/dashboard" className="button button--outline">Open the workspace</Link>
        </div>
      </main>
    );
  }

  const navItems = [
    { label: "Home", href: "#home" },
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
    { label: "Archive", href: "/" },
  ];

  return (
    <main id="main" className="portfolio-page">
      <SiteNav items={navItems} brand={portfolio.name} brandHref={`/gallery/${portfolio.slug}`} dark />

      <section className="portfolio-hero" id="home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="portfolio-hero__image" src={portfolio.hero} alt={`Work by ${portfolio.name}`} />
        <div className="portfolio-hero__veil" />
        <motion.div
          className="shell portfolio-hero__inner"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 0.68, 0.2, 1] }}
        >
          <p className="eyebrow">{portfolio.discipline}</p>
          <h1 className="display portfolio-hero__title">{portfolio.name}</h1>
          <p className="portfolio-hero__statement">{portfolio.statement}</p>
          <div className="portfolio-hero__meta">
            <span>{portfolio.location}</span>
            <span>{portfolio.works.length} selected works</span>
            {portfolio.previewOnly && <span>Editorial preview</span>}
          </div>
        </motion.div>
      </section>

      <section className="portfolio-work section" id="work">
        <div className="shell">
          <div className="section-intro section-intro--row">
            <div>
              <p className="eyebrow">01 / Selected work</p>
              <h2>An edited archive</h2>
            </div>
            <p className="meta-text">Select any photograph to view it fullscreen.</p>
          </div>
          <div className="work-grid">
            {portfolio.works.map((work, i) => (
              <motion.button
                className={`work-item work-item--${work.shape}`}
                key={work.title}
                onClick={() => setViewer(i)}
                aria-label={`View ${work.title} fullscreen`}
                {...reveal}
                transition={{ ...reveal.transition, delay: (i % 2) * 0.06 }}
              >
                <figure className="work-item__frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={work.image} alt={work.title} loading="lazy" />
                </figure>
                <div className="work-item__meta">
                  <h3>{work.title}</h3>
                  <p>{work.category} / {work.year}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <section className="portfolio-about" id="about">
        <div className="shell portfolio-about__grid">
          <motion.div {...reveal}>
            <p className="eyebrow">02 / About the photographer</p>
            <h2>Light, memory,<br /><em className="serif-italic">and presence.</em></h2>
            <p className="portfolio-about__body">{portfolio.bio}</p>
            <div className="portfolio-about__facts">
              <span>{portfolio.location}</span>
              <span>{portfolio.discipline}</span>
              {portfolio.previewOnly && <span>Editorial preview</span>}
            </div>
          </motion.div>
          <motion.figure className="portfolio-about__portrait" {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portfolio.portrait} alt={`${portfolio.name} portrait`} loading="lazy" />
          </motion.figure>
        </div>
      </section>

      <section className="portfolio-contact" id="contact">
        <p className="eyebrow">03 / Contact</p>
        <h2>Let&apos;s make<br />something real.</h2>
        {portfolio.email ? (
          <a href={`mailto:${portfolio.email}`} className="button button--solid">
            Get in touch <ArrowUpRight aria-hidden />
          </a>
        ) : (
          <Link href="/dashboard" className="button button--solid">
            Publish your own portfolio <ArrowUpRight aria-hidden />
          </Link>
        )}
      </section>

      <footer className="site-footer">
        <Link className="site-footer__brand" href={`/gallery/${portfolio.slug}`}>{portfolio.name}</Link>
        <div className="site-footer__links">
          <a href="#home">Back to top</a>
          <Link href="/">G-larry archive</Link>
        </div>
        <div className="site-footer__legal">
          <span>© 2026 G-larry. All rights reserved.</span>
          <span>Independent photography, published with intention.</span>
        </div>
      </footer>

      <PhotoViewer
        images={viewerImages}
        index={viewer}
        onIndexChange={setViewer}
        onClose={closeViewer}
        label={`${portfolio.name} photo viewer`}
      />
    </main>
  );
}
