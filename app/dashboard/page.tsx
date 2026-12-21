"use client";

import { useState } from "react";
import {
  BarChart3,
  Folder,
  Grid2X2,
  Image as ImageIcon,
  LayoutTemplate,
  Search,
  Settings,
  Store,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useVendors } from "../../lib/vendor-store";
import { VendorsView } from "./vendor-admin";
import { AlbumIndexView, OverviewView, PhotoLibraryView, UnavailableView } from "./workspace-views";

const navItems = [
  ["Vendors", Store],
  ["Overview", Grid2X2],
  ["My Photos", ImageIcon],
  ["Albums", Folder],
  ["Portfolio Editor", LayoutTemplate],
  ["Templates", LayoutTemplate],
  ["Analytics", BarChart3],
  ["Profile", UserRound],
  ["Settings", Settings],
] as const;

const headings: Record<string, string> = {
  Vendors: "Vendor Directory & Gallery Hub",
  Overview: "Studio overview",
  "My Photos": "Photograph library",
  Albums: "Album index",
};

export default function Dashboard() {
  const [active, setActive] = useState<string>("Vendors");
  const [query, setQuery] = useState("");
  const { vendors, ready } = useVendors();

  const viewProps = { vendors, query, onNavigate: setActive };

  return (
    <main id="main" className="workspace">
      <aside className="workspace-sidebar">
        <Link className="workspace-brand" href="/">
          G-larry
          <span>creative workspace</span>
        </Link>
        <p className="workspace-sidebar__label">Index</p>
        <nav aria-label="Workspace sections">
          {navItems.map(([label, Icon], i) => (
            <button
              key={label}
              className="workspace-nav-item"
              aria-current={active === label ? "page" : undefined}
              onClick={() => setActive(label)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <Icon aria-hidden />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <p className="workspace-sidebar__foot">Local session<br />No account connected</p>
      </aside>

      <section className="workspace-main">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Workspace / {active === "Vendors" ? "Studio directory" : "Management"}</p>
            <h1 className="ui-heading">{headings[active] ?? active}</h1>
          </div>
          <div className="workspace-header__tools">
            <label className="workspace-search">
              <Search aria-hidden />
              <input
                placeholder={active === "Vendors" ? "Search studios" : "Search this view"}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search"
              />
            </label>
            <span className="workspace-mark" aria-label="G-larry workspace">GL</span>
          </div>
        </header>

        <div className="workspace-body">
          {active === "Vendors" ? (
            <VendorsView query={query} onQuery={setQuery} />
          ) : !ready ? (
            <p className="meta-text">Loading local directory…</p>
          ) : active === "Overview" ? (
            <OverviewView {...viewProps} />
          ) : active === "My Photos" ? (
            <PhotoLibraryView {...viewProps} />
          ) : active === "Albums" ? (
            <AlbumIndexView {...viewProps} />
          ) : (
            <UnavailableView title={active} onNavigate={setActive} />
          )}
        </div>
      </section>
    </main>
  );
}
