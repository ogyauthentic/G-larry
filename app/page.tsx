"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SiteNav } from "./components/site-nav";
import { PORTFOLIOS } from "../lib/portfolios";
import { useVendors, vendorPath } from "../lib/vendor-store";

const collections = [
  { title: "The Quiet Distance", category: "Landscape", href: "/gallery/kenji-arata" },
  { title: "Nocturne, Tokyo", category: "Street", href: "/gallery/kenji-arata" },
  { title: "Concrete Poems", category: "Architecture", href: "/gallery/nora-leclerc" },
  { title: "Human / Nature", category: "Documentary", href: "/gallery/alex-voss" },
];

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.6, ease: [0.22, 0.68, 0.2, 1] as const },
};

export default function Home() {
  const { vendors } = useVendors();
  const featured = vendors.filter((vendor) => vendor.status === "live").slice(0, 4);

  return (
    <main id="main">
      <SiteNav
        items={[
          { label: "Photographers", href: "#photographers" },
          { label: "Studios", href: "#vendors" },
          { label: "Collections", href: "#collections" },
          { label: "About", href: "#about" },
          { label: "Workspace", href: "/dashboard" },
        ]}
      />

      <section className="home-hero" id="top">
        <div className="shell home-hero__grid">
          <motion.div
            className="home-hero__copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 0.68, 0.2, 1] }}
          >
            <p className="eyebrow">Independent photography platform · Volume 01</p>
            <h1 className="display">
              Photography
              <br />
              is a <em>language.</em>
            </h1>
            <p className="home-hero__lede">
              A living archive of moments, stories, and distinct ways of seeing—published by the photographers who made them.
            </p>
            <div className="home-hero__actions">
              <a href="#photographers" className="button button--solid">
                Explore galleries <ArrowUpRight aria-hidden />
              </a>
              <Link href="/dashboard" className="button button--outline">
                Join the platform
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="home-hero__visual"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 0.68, 0.2, 1] }}
          >
            <figure className="home-hero__primary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1800&q=88"
                alt="Editorial portrait from the G-larry archive"
              />
              <figcaption>Archive / Portrait study</figcaption>
            </figure>
            <figure className="home-hero__secondary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=900&q=88"
                alt="Architectural study from the G-larry archive"
              />
            </figure>
          </motion.div>
        </div>
        <a className="home-hero__scroll" href="#photographers">
          Scroll to explore <ArrowDown aria-hidden />
        </a>
      </section>

      <section className="photographers section" id="photographers">
        <div className="shell">
          <div className="section-intro section-intro--row">
            <div>
              <p className="eyebrow">01 / Featured photographers</p>
              <h2>Distinct voices.<br /><em className="serif-italic">Shared vision.</em></h2>
            </div>
            <p>Four editorial practices, each presented as an independent portfolio rather than a gallery template.</p>
          </div>

          <div className="portfolio-grid">
            {PORTFOLIOS.map((portfolio, i) => (
              <motion.article
                className={`portfolio-card portfolio-card--${i}`}
                key={portfolio.slug}
                {...reveal}
                transition={{ ...reveal.transition, delay: (i % 2) * 0.08 }}
              >
                <Link href={`/gallery/${portfolio.slug}`} aria-label={`View ${portfolio.name}'s portfolio`}>
                  <figure className="portfolio-card__frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={portfolio.hero} alt={portfolio.name} loading="lazy" />
                    <figcaption className="portfolio-card__index">{String(i + 1).padStart(2, "0")}</figcaption>
                  </figure>
                  <div className="portfolio-card__meta">
                    <div>
                      <h3>{portfolio.name}</h3>
                      <p>{portfolio.location}</p>
                    </div>
                    <span className="portfolio-card__discipline">{portfolio.discipline}</span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="v-featured section" id="vendors">
          <div className="shell">
            <div className="section-intro section-intro--row">
              <div>
                <p className="eyebrow">02 / Studio directory</p>
                <h2>Published studios</h2>
              </div>
              <p className="meta-text">
                {featured[0].vendorNumber} — {featured[featured.length - 1].vendorNumber} · From the local directory
              </p>
            </div>
            <div className="v-featured-grid">
              {featured.map((vendor, i) => (
                <motion.div key={vendor.id} {...reveal} transition={{ ...reveal.transition, delay: i * 0.06 }}>
                  <Link href={vendorPath(vendor)} className="vc-card" aria-label={`Open ${vendor.name}'s public gallery`}>
                    <div className="vc-cover">
                      {vendor.cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={vendor.cover} alt="" loading="lazy" />
                      )}
                      <span className="vc-num">{vendor.vendorNumber}</span>
                    </div>
                    <div className="vc-body">
                      <div className="vc-title">
                        <h3>{vendor.name}</h3>
                        <ArrowUpRight aria-hidden />
                      </div>
                      <p className="vc-meta">
                        <span>{vendor.category}</span>
                        <span>{vendor.city || "Location pending"}</span>
                        <span>{vendor.photos.length} photographs</span>
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="manifesto" id="about">
        <div className="shell manifesto__inner">
          <p className="eyebrow">03 / The platform</p>
          <h2>Independent eyes.<br /><em>Unfiltered stories.</em></h2>
          <div className="manifesto__copy">
            <p>
              G-larry is a place for photographers who see differently. Each portfolio is its own editorial world, shaped around the work instead of a template.
            </p>
            <p>
              Publish a gallery, arrange a series, and give your photographs a URL that belongs to you. The interface stays quiet so the images can speak.
            </p>
            <Link href="/dashboard" className="text-link">
              Open the workspace <ArrowUpRight aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="collections section" id="collections">
        <div className="shell">
          <div className="section-intro section-intro--row">
            <div>
              <p className="eyebrow">04 / Curated collections</p>
              <h2>Selected stories</h2>
            </div>
            <p className="meta-text">An index of recurring themes across the archive.</p>
          </div>
          <div className="collection-list">
            {collections.map((collection, i) => (
              <motion.a
                className="collection-row"
                href={collection.href}
                key={collection.title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{collection.title}</h3>
                <p>{collection.category}</p>
                <ArrowUpRight aria-hidden />
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <Link className="site-footer__brand" href="/">G-larry</Link>
        <div className="site-footer__links">
          <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
          <a href="mailto:hello@glarry.studio">Contact</a>
          <Link href="/dashboard">For photographers</Link>
        </div>
        <div className="site-footer__legal">
          <span>© 2026 G-larry. All rights reserved.</span>
          <span>Photography first. Interface second.</span>
        </div>
      </footer>
    </main>
  );
}
