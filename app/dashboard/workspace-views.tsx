"use client";

import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { vendorPath, type Vendor } from "../../lib/vendor-store";

type ViewProps = {
  vendors: Vendor[];
  query: string;
  onNavigate: (tab: string) => void;
};

const noteFor: Record<string, string> = {
  "Portfolio Editor": "Hero content, typography, and section ordering need a persisted portfolio schema. Gallery theme, cover, captions, and albums can already be edited from the Vendors tab.",
  Templates: "Three gallery layouts are available today through the vendor editor: Editorial Masonry, Cinematic, and Filmstrip. A template marketplace is not connected.",
  Analytics: "Visitor tracking is not connected, so no traffic numbers or charts are shown. Counts in Overview are derived directly from the local studio directory.",
  Profile: "Photographer profiles are defined by their published gallery. Account profiles require authentication, which is not connected in this front-end build.",
  Settings: "Platform settings require a persisted backend. This build keeps studio data in the browser for local preview.",
};

export function OverviewView({ vendors, onNavigate }: ViewProps) {
  const stats = useMemo(() => {
    const photos = vendors.reduce((total, vendor) => total + vendor.photos.length, 0);
    const albums = new Set(
      vendors.flatMap((vendor) => vendor.photos.map((photo) => photo.album.trim()).filter(Boolean)),
    ).size;
    return {
      studios: vendors.length,
      live: vendors.filter((vendor) => vendor.status === "live").length,
      photos,
      albums,
    };
  }, [vendors]);

  const liveVendors = vendors.filter((vendor) => vendor.status === "live");
  const recentPhotos = useMemo(
    () =>
      vendors
        .flatMap((vendor) => vendor.photos.map((photo) => ({ ...photo, vendor })))
        .reverse()
        .slice(0, 4),
    [vendors],
  );

  return (
    <>
      <div className="workspace-note">
        <span className="data-tag">Derived data</span>
        <span>Counts are calculated from the local studio directory. No visitor tracking is connected.</span>
      </div>

      <div className="overview-stats">
        <article className="overview-stat">
          <p>Studios</p>
          <strong>{stats.studios}</strong>
          <small>Local directory</small>
        </article>
        <article className="overview-stat">
          <p>Live galleries</p>
          <strong>{stats.live}</strong>
          <small>Published pages</small>
        </article>
        <article className="overview-stat">
          <p>Photographs</p>
          <strong>{stats.photos}</strong>
          <small>In published and draft galleries</small>
        </article>
        <article className="overview-stat">
          <p>Albums</p>
          <strong>{stats.albums}</strong>
          <small>Distinct album names</small>
        </article>
      </div>

      <div className="overview-columns">
        <section className="workspace-panel">
          <header className="workspace-panel__head">
            <div>
              <p className="eyebrow">Directory</p>
              <h2>Published galleries</h2>
            </div>
            <button className="text-link" onClick={() => onNavigate("Vendors")}>
              Manage <ArrowUpRight aria-hidden />
            </button>
          </header>
          <div className="workspace-panel__body">
            {liveVendors.length === 0 ? (
              <p className="meta-text">No published galleries yet. Register a studio in the Vendors tab.</p>
            ) : (
              <div className="directory-list">
                {liveVendors.map((vendor) => (
                  <Link className="directory-row" href={vendorPath(vendor)} target="_blank" key={vendor.id}>
                    <span className="directory-row__index">{vendor.vendorNumber}</span>
                    <div>
                      <h3>{vendor.name}</h3>
                      <p>{vendor.category} · {vendor.city || "Location pending"}</p>
                    </div>
                    <span className="directory-row__count">{vendor.photos.length} photographs</span>
                    <ArrowUpRight aria-hidden />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="workspace-panel">
          <header className="workspace-panel__head">
            <div>
              <p className="eyebrow">Library</p>
              <h2>Latest photographs</h2>
            </div>
            <button className="text-link" onClick={() => onNavigate("My Photos")}>
              View all <ArrowUpRight aria-hidden />
            </button>
          </header>
          <div className="workspace-panel__body">
            {recentPhotos.length === 0 ? (
              <p className="meta-text">No photographs in the local directory yet. Add them from the Vendors tab.</p>
            ) : (
              <ul className="recent-list">
                {recentPhotos.map((photo) => (
                  <li key={`${photo.vendor.id}-${photo.id}`}>
                    <Link className="recent-item" href={vendorPath(photo.vendor)} target="_blank">
                      <span className="recent-item__frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo.src} alt={photo.caption || `${photo.vendor.name} photograph`} loading="lazy" />
                      </span>
                      <span className="recent-item__body">
                        <strong>{photo.caption || "Untitled photograph"}</strong>
                        <small>{photo.album || "Unsorted"} · {photo.vendor.name}</small>
                      </span>
                      <ArrowUpRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <p className="meta-text" style={{ marginTop: "var(--space-5)" }}>
              Ordered by the local directory. Images are compressed and stored in this browser.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

export function PhotoLibraryView({ vendors, query, onNavigate }: ViewProps) {
  const photos = useMemo(() => {
    const term = query.trim().toLowerCase();
    return vendors
      .flatMap((vendor) => vendor.photos.map((photo) => ({ ...photo, vendor })))
      .filter((photo) =>
        !term ||
        [photo.caption, photo.album, photo.vendor.name, photo.vendor.city].join(" ").toLowerCase().includes(term),
      );
  }, [vendors, query]);

  return (
    <>
      <div className="workspace-note">
        <span className="data-tag">Derived data</span>
        <span>Every photograph below belongs to a studio in the local directory.</span>
        <button className="text-link" onClick={() => onNavigate("Vendors")}>
          Open gallery manager <ArrowUpRight aria-hidden />
        </button>
      </div>

      {photos.length === 0 ? (
        <WorkspaceEmpty
          title="No photographs found"
          description={query ? "No photograph matches this search. Clear the search field to see the full library." : "Add photographs to a studio gallery, and they will appear here automatically."}
          action="Go to studios"
          onAction={() => onNavigate("Vendors")}
        />
      ) : (
        <div className="library-grid">
          {photos.map((photo) => (
            <Link className="library-item" href={vendorPath(photo.vendor)} target="_blank" key={`${photo.vendor.id}-${photo.id}`}>
              <figure className="library-item__frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.caption || `${photo.vendor.name} photograph`} loading="lazy" />
              </figure>
              <div className="library-item__body">
                <strong>{photo.caption || "Untitled photograph"}</strong>
                <span>{photo.album || "Unsorted"} · {photo.vendor.name}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export function AlbumIndexView({ vendors, query, onNavigate }: ViewProps) {
  const albums = useMemo(() => {
    const term = query.trim().toLowerCase();
    const groups = new Map<string, { name: string; vendor: Vendor; count: number; cover: string }>();
    vendors.forEach((vendor) => {
      vendor.photos.forEach((photo) => {
        const name = photo.album.trim();
        if (!name) return;
        const key = `${vendor.id}:${name}`;
        const existing = groups.get(key);
        if (existing) existing.count += 1;
        else groups.set(key, { name, vendor, count: 1, cover: photo.src });
      });
    });
    return Array.from(groups.values()).filter((album) =>
      !term || `${album.name} ${album.vendor.name}`.toLowerCase().includes(term),
    );
  }, [vendors, query]);

  return (
    <>
      <div className="workspace-note">
        <span className="data-tag">Derived data</span>
        <span>Albums are grouped from the album field on each studio photograph.</span>
      </div>

      {albums.length === 0 ? (
        <WorkspaceEmpty
          title="No albums yet"
          description={query ? "No album matches this search." : "Assign an album name while editing a gallery, and it will appear here."}
          action="Go to studios"
          onAction={() => onNavigate("Vendors")}
        />
      ) : (
        <div className="album-list">
          {albums.map((album, i) => (
            <Link className="album-row" href={vendorPath(album.vendor)} target="_blank" key={`${album.vendor.id}-${album.name}`}>
              <span className="album-row__num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{album.name}</h3>
                <p>{album.vendor.name}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={album.cover} alt="" width={72} height={48} style={{ objectFit: "cover", width: 72, height: 48 }} />
              <span className="album-row__count">{album.count} {album.count === 1 ? "photo" : "photos"}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export function UnavailableView({ title, onNavigate }: { title: string; onNavigate: (tab: string) => void }) {
  return (
    <WorkspaceEmpty
      title={`${title} is not connected`}
      description={noteFor[title] ?? "This tool needs a persisted backend and is not part of the local preview."}
      action="Work with galleries"
      onAction={() => onNavigate("Vendors")}
      tag="Roadmap"
    />
  );
}

function WorkspaceEmpty({
  title,
  description,
  action,
  onAction,
  tag = "Empty state",
}: {
  title: string;
  description: string;
  action: string;
  onAction: () => void;
  tag?: string;
}) {
  return (
    <section className="workspace-empty">
      <span className="data-tag">{tag}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="button button--outline" onClick={onAction}>
        {action} <ArrowUpRight aria-hidden />
      </button>
    </section>
  );
}
