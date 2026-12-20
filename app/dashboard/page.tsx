"use client";

import { useState } from "react";
import {
  BarChart3,
  Bell,
  ChevronRight,
  Folder,
  Grid2X2,
  Image as ImageIcon,
  LayoutTemplate,
  LogOut,
  Search,
  Settings,
  Store,
  Upload,
  Users,
} from "lucide-react";
import Link from "next/link";
import { VendorsView } from "./vendor-admin";

const navItems = [
  ["Vendors", Store],
  ["Overview", Grid2X2],
  ["My Photos", ImageIcon],
  ["Albums", Folder],
  ["Portfolio Editor", LayoutTemplate],
  ["Templates", LayoutTemplate],
  ["Analytics", BarChart3],
  ["Profile", Users],
  ["Settings", Settings],
] as const;

export default function Dashboard() {
  const [active, setActive] = useState("Vendors");
  const [uploading, setUploading] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <main className="dashboard">
      <aside className="dashboard-sidebar">
        <Link className="brand" href="/">
          G-larry
        </Link>
        <nav>
          {navItems.map(([label, Icon]) => (
            <button
              key={label}
              className={active === label ? "active" : ""}
              onClick={() => setActive(label)}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="logout">
          <LogOut />
          <span>Sign out</span>
        </button>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p>WORKSPACE / 2026</p>
            <h1>{active === "Vendors" ? "Vendor Directory & Gallery Hub" : active}</h1>
          </div>
          <div className="header-tools">
            <label>
              <Search />
              <input
                placeholder="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <button>
              <Bell />
            </button>
            <div className="avatar">AV</div>
          </div>
        </header>
        {active === "Vendors" ? (
          <VendorsView query={query} onQuery={setQuery} />
        ) : active === "Overview" ? (
          <>
            <div className="stats-grid">
              {[
                ["TOTAL PHOTOS", "1,248", "+18"],
                ["TOTAL ALBUMS", "24", "+3"],
                ["PORTFOLIO VIEWS", "48.2K", "+22%"],
                ["VISITORS", "12.8K", "+14%"],
              ].map(([label, value, delta]) => (
                <article className="stat-card" key={label}>
                  <p>{label}</p>
                  <strong>{value}</strong>
                  <span>{delta} THIS MONTH</span>
                </article>
              ))}
            </div>
            <div className="dashboard-grid">
              <section className="chart-panel">
                <div className="panel-head">
                  <div>
                    <p>PORTFOLIO ANALYTICS</p>
                    <h2>Visitor growth</h2>
                  </div>
                  <button>THIS MONTH⌄</button>
                </div>
                <div className="chart">
                  <div className="chart-lines">
                    {[1, 2, 3, 4].map((n) => (
                      <i key={n} />
                    ))}
                  </div>
                  <svg viewBox="0 0 700 220" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="0"
                          stopColor="#c7a77a"
                          stopOpacity=".32"
                        />
                        <stop offset="1" stopColor="#c7a77a" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,180 C80,170 100,120 170,132 C250,145 260,80 340,94 C420,108 445,55 520,70 C600,85 625,26 700,38 L700,220 L0,220 Z"
                      fill="url(#fill)"
                    />
                    <path
                      d="M0,180 C80,170 100,120 170,132 C250,145 260,80 340,94 C420,108 445,55 520,70 C600,85 625,26 700,38"
                      fill="none"
                      stroke="#c7a77a"
                      strokeWidth="3"
                    />
                  </svg>
                </div>
              </section>
              <section className="activity-panel">
                <div className="panel-head">
                  <div>
                    <p>RECENT ACTIVITY</p>
                    <h2>Updates</h2>
                  </div>
                </div>
                <div className="activity-list">
                  {[
                    "Portfolio published",
                    "24 photos uploaded",
                    "Album updated",
                    "New visitor milestone",
                  ].map((item, i) => (
                    <div key={item}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <p>
                        {item}
                        <small>{i + 1}h ago</small>
                      </p>
                      <ChevronRight />
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <section className="uploads-panel">
              <div className="panel-head">
                <div>
                  <p>YOUR WORK</p>
                  <h2>Recent uploads</h2>
                </div>
                <button onClick={() => setActive("My Photos")}>
                  VIEW ALL <ChevronRight />
                </button>
              </div>
              <div className="upload-grid">
                {[
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
                  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=80",
                  "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=600&q=80",
                  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
                ].map((src, i) => (
                  <div className="upload-thumb" key={src}>
                    <img src={src} alt={`Upload ${i + 1}`} />
                    <span>{i % 2 ? "DRAFT" : "PUBLIC"}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="tool-placeholder">
            <div className="tool-icon">
              {active === "My Photos" ? (
                <ImageIcon />
              ) : active === "Albums" ? (
                <Folder />
              ) : (
                <LayoutTemplate />
              )}
            </div>
            <p className="eyebrow">PHOTOGRAPHER WORKSPACE</p>
            <h2>{active}</h2>
            <p>
              Manage your portfolio content, publishing settings, and visual
              identity from this workspace.
            </p>
            {active === "My Photos" && (
              <button
                className="upload-button"
                onClick={() => setUploading(true)}
              >
                <Upload /> {uploading ? "UPLOAD READY" : "UPLOAD PHOTOS"}
              </button>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
