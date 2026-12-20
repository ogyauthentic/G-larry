diff --git a/README.md b/README.md
index f888ab4..476b4f8 100644
--- a/README.md
+++ b/README.md
@@ -17,7 +17,8 @@ G-larry is a premium, cinematic photography portfolio platform for independent p
 
 - `/` — Public platform landing page
 - `/gallery/alex-voss` — Personal photographer portfolio
-- `/dashboard` — Photographer dashboard
+- `/dashboard` — Photographer dashboard (tab **Vendors**: Vendor Directory & Gallery Hub)
+- `/vendor/1`, `/vendor/2`, `/vendor/3`, ... — Halaman publik vendor, dibuat otomatis saat vendor didaftarkan (juga menerima `/vendor/vendor-1`)
 
 ## Tech Stack
 
@@ -62,12 +63,19 @@ npm start
 app/
   dashboard/
     page.tsx
+    vendor-admin.tsx
+  vendor/
+    [id]/
+      page.tsx
+  vendor.css
   gallery/
     [slug]/
       page.tsx
   globals.css
   layout.tsx
   page.tsx
+lib/
+  vendor-store.ts
 ```
 
 ## Roadmap
diff --git a/app/dashboard/page.tsx b/app/dashboard/page.tsx
index 765bc65..e46ab3c 100644
--- a/app/dashboard/page.tsx
+++ b/app/dashboard/page.tsx
@@ -12,12 +12,15 @@ import {
   LogOut,
   Search,
   Settings,
+  Store,
   Upload,
   Users,
 } from "lucide-react";
 import Link from "next/link";
+import { VendorsView } from "./vendor-admin";
 
 const navItems = [
+  ["Vendors", Store],
   ["Overview", Grid2X2],
   ["My Photos", ImageIcon],
   ["Albums", Folder],
@@ -29,8 +32,9 @@ const navItems = [
 ] as const;
 
 export default function Dashboard() {
-  const [active, setActive] = useState("Overview");
+  const [active, setActive] = useState("Vendors");
   const [uploading, setUploading] = useState(false);
+  const [query, setQuery] = useState("");
 
   return (
     <main className="dashboard">
@@ -59,12 +63,16 @@ export default function Dashboard() {
         <header className="dashboard-header">
           <div>
             <p>WORKSPACE / 2026</p>
-            <h1>{active}</h1>
+            <h1>{active === "Vendors" ? "Vendor Directory & Gallery Hub" : active}</h1>
           </div>
           <div className="header-tools">
             <label>
               <Search />
-              <input placeholder="Search" />
+              <input
+                placeholder="Search"
+                value={query}
+                onChange={(e) => setQuery(e.target.value)}
+              />
             </label>
             <button>
               <Bell />
@@ -72,7 +80,9 @@ export default function Dashboard() {
             <div className="avatar">AV</div>
           </div>
         </header>
-        {active === "Overview" ? (
+        {active === "Vendors" ? (
+          <VendorsView query={query} onQuery={setQuery} />
+        ) : active === "Overview" ? (
           <>
             <div className="stats-grid">
               {[
diff --git a/app/dashboard/vendor-admin.tsx b/app/dashboard/vendor-admin.tsx
new file mode 100644
index 0000000..cf40905
--- /dev/null
+++ b/app/dashboard/vendor-admin.tsx
@@ -0,0 +1,610 @@
+"use client";
+
+import { useCallback, useEffect, useMemo, useRef, useState } from "react";
+import { AnimatePresence, motion } from "framer-motion";
+import { ArrowUpRight, Copy, Image as ImageIcon, ImagePlus, Plus, Search, Trash2, X } from "lucide-react";
+import Link from "next/link";
+import {
+  CATEGORIES,
+  THEMES,
+  addVendor,
+  fileToDataUrl,
+  getNextVendorNumber,
+  pad,
+  uid,
+  updateVendor,
+  useVendors,
+  vendorPath,
+  type GalleryTheme,
+  type Vendor,
+  type VendorCategory,
+} from "../../lib/vendor-store";
+
+type Toast = { id: number; message: string; path?: string; tone: "ok" | "warn" };
+
+async function copyText(text: string) {
+  try {
+    await navigator.clipboard.writeText(text);
+    return true;
+  } catch {
+    return false;
+  }
+}
+
+const absoluteUrl = (path: string) => `${window.location.origin}${path}`;
+const FULL_STORAGE = " Penyimpanan browser penuh, jadi perubahan ini hanya bertahan selama tab terbuka. Kurangi jumlah foto.";
+
+/* ───────────── Daftar vendor ───────────── */
+
+export function VendorsView({ query, onQuery }: { query: string; onQuery: (v: string) => void }) {
+  const { vendors, ready } = useVendors();
+  const [category, setCategory] = useState<"All" | VendorCategory>("All");
+  const [drawer, setDrawer] = useState<"new" | number | null>(null);
+  const [toast, setToast] = useState<Toast | null>(null);
+
+  const notify = useCallback((t: Omit<Toast, "id">) => setToast({ ...t, id: Date.now() }), []);
+  const closeDrawer = useCallback(() => setDrawer(null), []);
+
+  useEffect(() => {
+    if (!toast) return;
+    const timer = setTimeout(() => setToast(null), toast.path ? 10000 : 3500);
+    return () => clearTimeout(timer);
+  }, [toast]);
+
+  const filtered = useMemo(() => {
+    const q = query.trim().toLowerCase();
+    return vendors.filter(
+      (v) =>
+        (category === "All" || v.category === category) &&
+        (!q || [v.name, v.city, v.category, v.vendorNumber, `vendor ${v.id}`].join(" ").toLowerCase().includes(q)),
+    );
+  }, [vendors, category, query]);
+
+  const editing = typeof drawer === "number" ? vendors.find((v) => v.id === drawer) : undefined;
+
+  async function copyLink(v: Vendor) {
+    const ok = await copyText(absoluteUrl(vendorPath(v)));
+    notify(
+      ok
+        ? { message: `Link vendor ${v.vendorNumber} disalin.`, tone: "ok" }
+        : { message: `Browser memblokir penyalinan. Buka ${vendorPath(v)} lalu salin dari address bar.`, tone: "warn" },
+    );
+  }
+
+  return (
+    <div className="vd-view">
+      <div className="vd-toolbar">
+        <label className="vd-search">
+          <Search aria-hidden />
+          <input
+            value={query}
+            onChange={(e) => onQuery(e.target.value)}
+            placeholder="Cari nama, kota, atau nomor vendor"
+            aria-label="Cari vendor"
+          />
+        </label>
+        <div className="vd-chips" role="group" aria-label="Filter kategori">
+          {(["All", ...CATEGORIES] as const).map((c) => (
+            <button key={c} className="vd-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
+              {c}
+            </button>
+          ))}
+        </div>
+        <button className="vd-primary" onClick={() => setDrawer("new")}>
+          <Plus aria-hidden /> Daftarkan Vendor Baru
+        </button>
+      </div>
+
+      {!ready ? (
+        <p className="vd-note">Memuat vendor…</p>
+      ) : filtered.length === 0 ? (
+        <p className="vd-note">Tidak ada vendor yang cocok. Ubah kata kunci atau kategori.</p>
+      ) : (
+        <div className="vd-grid">
+          {filtered.map((v, i) => (
+            <motion.article
+              key={v.id}
+              className="vc-card"
+              initial={{ opacity: 0, y: 24 }}
+              animate={{ opacity: 1, y: 0 }}
+              transition={{ duration: 0.55, delay: Math.min(i, 8) * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
+            >
+              <div className={`vc-cover${v.status === "draft" ? " is-draft" : ""}`}>
+                {v.cover ? (
+                  <motion.img src={v.cover} alt={v.name} whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />
+                ) : (
+                  <div className="vc-placeholder"><ImageIcon aria-hidden /></div>
+                )}
+                <span className="vc-num">{v.vendorNumber}</span>
+              </div>
+              <div className="vc-body">
+                <div className="vc-title">
+                  <h3>{v.name}</h3>
+                  <button
+                    role="switch"
+                    aria-checked={v.status === "live"}
+                    className="vd-switch"
+                    onClick={() => {
+                      updateVendor(v.id, { status: v.status === "live" ? "draft" : "live" });
+                    }}
+                  >
+                    <i />
+                    <span>{v.status === "live" ? "Live" : "Draft"}</span>
+                  </button>
+                </div>
+                <p className="vc-meta">
+                  <span>{v.category}</span>
+                  <span>{v.city || "Kota belum diisi"}</span>
+                  <span>{v.photos.length} foto</span>
+                </p>
+                <div className="vd-actions">
+                  <button className="vd-btn" onClick={() => setDrawer(v.id)}>Edit Galeri</button>
+                  <button className="vd-btn" onClick={() => copyLink(v)}>
+                    <Copy aria-hidden /> Salin URL
+                  </button>
+                  <Link className="vd-btn vd-btn-wide" href={vendorPath(v)} target="_blank">
+                    Lihat Halaman Publik <ArrowUpRight aria-hidden />
+                  </Link>
+                </div>
+              </div>
+            </motion.article>
+          ))}
+        </div>
+      )}
+
+      <AnimatePresence>
+        {drawer === "new" && (
+          <RegisterDrawer
+            key="new"
+            vendors={vendors}
+            onClose={closeDrawer}
+            onCreated={({ vendor, persisted }) => {
+              setDrawer(null);
+              notify({
+                message: `Vendor ${vendor.vendorNumber} dibuat. Halamannya sudah aktif.${persisted ? "" : FULL_STORAGE}`,
+                path: vendorPath(vendor),
+                tone: persisted ? "ok" : "warn",
+              });
+            }}
+          />
+        )}
+        {editing && (
+          <EditorDrawer
+            key={`edit-${editing.id}`}
+            vendor={editing}
+            onClose={closeDrawer}
+            onSaved={(persisted) => {
+              setDrawer(null);
+              notify(
+                persisted
+                  ? { message: `Galeri vendor ${editing.vendorNumber} disimpan.`, tone: "ok" }
+                  : { message: `Galeri disimpan.${FULL_STORAGE}`, tone: "warn" },
+              );
+            }}
+          />
+        )}
+      </AnimatePresence>
+
+      <AnimatePresence>
+        {toast && (
+          <motion.div
+            key={toast.id}
+            className={`vd-toast${toast.tone === "warn" ? " warn" : ""}`}
+            role="status"
+            initial={{ opacity: 0, y: 16 }}
+            animate={{ opacity: 1, y: 0 }}
+            exit={{ opacity: 0, y: 16 }}
+          >
+            <p>{toast.message}</p>
+            {toast.path && (
+              <div className="vd-toast-actions">
+                <Link href={toast.path} target="_blank" className="vd-btn vd-btn-light">
+                  Buka Halaman {toast.path} <ArrowUpRight aria-hidden />
+                </Link>
+                <button
+                  className="vd-btn"
+                  onClick={async () => {
+                    const ok = await copyText(absoluteUrl(toast.path!));
+                    notify({ message: ok ? "Link disalin." : "Browser memblokir penyalinan.", tone: ok ? "ok" : "warn" });
+                  }}
+                >
+                  <Copy aria-hidden /> Salin Link
+                </button>
+              </div>
+            )}
+            <button className="vd-toast-close" aria-label="Tutup notifikasi" onClick={() => setToast(null)}>
+              <X aria-hidden />
+            </button>
+          </motion.div>
+        )}
+      </AnimatePresence>
+    </div>
+  );
+}
+
+/* ───────────── Drawer dasar ───────────── */
+
+function Drawer({
+  title,
+  onClose,
+  children,
+  footer,
+}: {
+  title: string;
+  onClose: () => void;
+  children: React.ReactNode;
+  footer: React.ReactNode;
+}) {
+  const closeRef = useRef(onClose);
+  useEffect(() => {
+    closeRef.current = onClose;
+  });
+
+  useEffect(() => {
+    const onKey = (e: KeyboardEvent) => {
+      if (e.key === "Escape") closeRef.current();
+    };
+    window.addEventListener("keydown", onKey);
+    const previous = document.body.style.overflow;
+    document.body.style.overflow = "hidden";
+    return () => {
+      window.removeEventListener("keydown", onKey);
+      document.body.style.overflow = previous;
+    };
+  }, []);
+
+  return (
+    <motion.div className="vd-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
+      <div className="vd-overlay" onClick={onClose} />
+      <motion.aside
+        className="vd-drawer"
+        role="dialog"
+        aria-modal="true"
+        aria-label={title}
+        initial={{ x: "100%" }}
+        animate={{ x: 0 }}
+        exit={{ x: "100%" }}
+        transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
+      >
+        <header className="vd-drawer-head">
+          <h2>{title}</h2>
+          <button aria-label="Tutup panel" onClick={onClose}><X aria-hidden /></button>
+        </header>
+        <div className="vd-drawer-body">{children}</div>
+        <footer className="vd-drawer-foot">{footer}</footer>
+      </motion.aside>
+    </motion.div>
+  );
+}
+
+/* ───────────── Pendaftaran vendor ───────────── */
+
+type Pending = { id: string; preview: string; data?: string; failed?: boolean };
+
+function usePending(single: boolean) {
+  const [items, setItems] = useState<Pending[]>([]);
+  const urls = useRef<string[]>([]);
+
+  useEffect(() => {
+    const list = urls.current;
+    return () => list.forEach((u) => URL.revokeObjectURL(u));
+  }, []);
+
+  const add = (files: FileList | null) => {
+    if (!files) return;
+    let picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
+    if (single) picked = picked.slice(0, 1);
+    const fresh = picked.map((file) => {
+      const preview = URL.createObjectURL(file); // preview instan
+      urls.current.push(preview);
+      return { file, item: { id: uid(), preview } as Pending };
+    });
+    setItems((prev) => (single ? fresh.map((f) => f.item) : [...prev, ...fresh.map((f) => f.item)]));
+    fresh.forEach(({ file, item }) => {
+      fileToDataUrl(file)
+        .then((data) => setItems((p) => p.map((i) => (i.id === item.id ? { ...i, data } : i))))
+        .catch(() => setItems((p) => p.map((i) => (i.id === item.id ? { ...i, failed: true } : i))));
+    });
+  };
+
+  const remove = (id: string) => setItems((p) => p.filter((i) => i.id !== id));
+  return { items, add, remove };
+}
+
+function RegisterDrawer({
+  vendors,
+  onClose,
+  onCreated,
+}: {
+  vendors: Vendor[];
+  onClose: () => void;
+  onCreated: (r: { vendor: Vendor; persisted: boolean }) => void;
+}) {
+  const nextNumber = useMemo(() => getNextVendorNumber(vendors), [vendors]);
+  const path = `/vendor/${nextNumber}`;
+
+  const [name, setName] = useState("");
+  const [category, setCategory] = useState<VendorCategory>("Wedding");
+  const [city, setCity] = useState("");
+  const [bio, setBio] = useState("");
+  const [whatsapp, setWhatsapp] = useState("");
+  const [theme, setTheme] = useState<GalleryTheme>("masonry");
+  const [error, setError] = useState("");
+  const [copied, setCopied] = useState(false);
+  const cover = usePending(true);
+  const photos = usePending(false);
+
+  const all = [...cover.items, ...photos.items];
+  const processing = all.some((i) => !i.data && !i.failed);
+  const failedCount = all.filter((i) => i.failed).length;
+
+  function submit(e: React.FormEvent) {
+    e.preventDefault();
+    if (!name.trim()) {
+      setError("Nama studio wajib diisi.");
+      return;
+    }
+    onCreated(
+      addVendor({
+        name,
+        category,
+        city,
+        bio,
+        whatsapp,
+        theme,
+        cover: cover.items[0]?.data ?? "",
+        photos: photos.items
+          .filter((i) => i.data)
+          .map((i) => ({ id: uid(), src: i.data as string, caption: "", album: "Utama" })),
+      }),
+    );
+  }
+
+  return (
+    <Drawer
+      title="Daftarkan Vendor Baru"
+      onClose={onClose}
+      footer={
+        <>
+          <button type="button" className="vd-btn" onClick={onClose}>Batal</button>
+          <button type="submit" form="vendor-register" className="vd-primary" disabled={processing}>
+            {processing ? "Memproses foto…" : "Simpan & Buat Halaman"}
+          </button>
+        </>
+      }
+    >
+      <div className="vd-urlbadge">
+        <div>
+          <small>Halaman otomatis akan dibuat di:</small>
+          <code>{path}</code>
+        </div>
+        <span className="vd-urlnum">#{pad(nextNumber)}</span>
+        <button
+          type="button"
+          aria-label="Salin alamat halaman"
+          onClick={async () => {
+            setCopied(await copyText(absoluteUrl(path)));
+            setTimeout(() => setCopied(false), 1800);
+          }}
+        >
+          {copied ? "Tersalin" : <Copy aria-hidden />}
+        </button>
+      </div>
+
+      <form id="vendor-register" onSubmit={submit} className="vd-form">
+        <div className="vd-field">
+          <label htmlFor="vn-name">Nama studio / vendor</label>
+          <input id="vn-name" autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "vn-err" : undefined} />
+          {error && <p id="vn-err" className="vd-error">{error}</p>}
+        </div>
+
+        <div className="vd-row">
+          <div className="vd-field">
+            <label htmlFor="vn-cat">Kategori</label>
+            <select id="vn-cat" value={category} onChange={(e) => setCategory(e.target.value as VendorCategory)}>
+              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
+            </select>
+          </div>
+          <div className="vd-field">
+            <label htmlFor="vn-city">Kota</label>
+            <input id="vn-city" value={city} onChange={(e) => setCity(e.target.value)} />
+          </div>
+        </div>
+
+        <div className="vd-field">
+          <label htmlFor="vn-bio">Bio singkat</label>
+          <textarea id="vn-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={240} />
+        </div>
+
+        <div className="vd-field">
+          <label htmlFor="vn-wa">WhatsApp (opsional, untuk tombol booking)</label>
+          <input id="vn-wa" inputMode="tel" placeholder="0812xxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
+        </div>
+
+        <fieldset className="vd-field vd-themes">
+          <legend>Tema galeri</legend>
+          <div>
+            {THEMES.map((t) => (
+              <button type="button" key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
+                <strong>{t.label}</strong>
+                <span>{t.hint}</span>
+              </button>
+            ))}
+          </div>
+        </fieldset>
+
+        <div className="vd-field">
+          <span className="vd-label">Foto sampul</span>
+          <div className="vd-tiles">
+            {cover.items.map((i) => (
+              <Tile key={i.id} item={i} onRemove={() => cover.remove(i.id)} />
+            ))}
+            {cover.items.length === 0 && <AddTile label="Pilih sampul" onFiles={cover.add} />}
+          </div>
+        </div>
+
+        <div className="vd-field">
+          <span className="vd-label">Foto awal (boleh lebih dari satu)</span>
+          <div className="vd-tiles">
+            {photos.items.map((i) => (
+              <Tile key={i.id} item={i} onRemove={() => photos.remove(i.id)} />
+            ))}
+            <AddTile label="Tambah foto" multiple onFiles={photos.add} />
+          </div>
+          {failedCount > 0 && <p className="vd-error">{failedCount} file gagal dibaca. Pastikan formatnya gambar (JPG, PNG, WebP).</p>}
+        </div>
+      </form>
+    </Drawer>
+  );
+}
+
+function AddTile({ label, multiple, onFiles }: { label: string; multiple?: boolean; onFiles: (f: FileList | null) => void }) {
+  return (
+    <label className="vd-tile vd-tile-add">
+      <ImagePlus aria-hidden />
+      <span>{label}</span>
+      <input
+        type="file"
+        accept="image/*"
+        multiple={multiple}
+        onChange={(e) => {
+          onFiles(e.target.files);
+          e.target.value = "";
+        }}
+      />
+    </label>
+  );
+}
+
+function Tile({ item, onRemove }: { item: Pending; onRemove: () => void }) {
+  return (
+    <div className={`vd-tile${item.failed ? " failed" : ""}`}>
+      {/* eslint-disable-next-line @next/next/no-img-element */}
+      <img src={item.preview} alt="" />
+      {!item.data && !item.failed && <span className="vd-tile-state">Memproses…</span>}
+      {item.failed && <span className="vd-tile-state">Gagal</span>}
+      <button type="button" aria-label="Hapus foto" onClick={onRemove}><X aria-hidden /></button>
+    </div>
+  );
+}
+
+/* ───────────── Editor galeri ───────────── */
+
+function EditorDrawer({
+  vendor,
+  onClose,
+  onSaved,
+}: {
+  vendor: Vendor;
+  onClose: () => void;
+  onSaved: (persisted: boolean) => void;
+}) {
+  const [theme, setTheme] = useState(vendor.theme);
+  const [cover, setCover] = useState(vendor.cover);
+  const [photos, setPhotos] = useState(vendor.photos);
+  const [busy, setBusy] = useState(0);
+  const [failed, setFailed] = useState(0);
+
+  function readFiles(files: FileList | null, onData: (data: string) => void) {
+    if (!files) return;
+    Array.from(files)
+      .filter((f) => f.type.startsWith("image/"))
+      .forEach(async (f) => {
+        setBusy((b) => b + 1);
+        try {
+          onData(await fileToDataUrl(f));
+        } catch {
+          setFailed((n) => n + 1);
+        } finally {
+          setBusy((b) => b - 1);
+        }
+      });
+  }
+
+  const patchPhoto = (id: string, patch: Partial<Vendor["photos"][number]>) =>
+    setPhotos((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
+
+  return (
+    <Drawer
+      title={`Edit Galeri ${vendor.vendorNumber}: ${vendor.name}`}
+      onClose={onClose}
+      footer={
+        <>
+          <button className="vd-btn" onClick={onClose}>Batal</button>
+          <button
+            className="vd-primary"
+            disabled={busy > 0}
+            onClick={() => onSaved(updateVendor(vendor.id, { theme, cover, photos }))}
+          >
+            {busy > 0 ? "Memproses foto…" : "Simpan Galeri"}
+          </button>
+        </>
+      }
+    >
+      <div className="vd-field">
+        <span className="vd-label">Foto sampul</span>
+        <div className="vd-cover-edit">
+          {cover ? <img src={cover} alt="Sampul saat ini" /> : <div className="vc-placeholder"><ImageIcon aria-hidden /></div>}
+          <label className="vd-btn">
+            Ganti sampul
+            <input
+              type="file"
+              accept="image/*"
+              hidden
+              onChange={(e) => {
+                readFiles(e.target.files, setCover);
+                e.target.value = "";
+              }}
+            />
+          </label>
+        </div>
+      </div>
+
+      <fieldset className="vd-field vd-themes">
+        <legend>Tema galeri</legend>
+        <div>
+          {THEMES.map((t) => (
+            <button type="button" key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
+              <strong>{t.label}</strong>
+              <span>{t.hint}</span>
+            </button>
+          ))}
+        </div>
+      </fieldset>
+
+      <div className="vd-field">
+        <span className="vd-label">Foto ({photos.length})</span>
+        <p className="vd-hint">Isi nama album yang sama untuk mengelompokkan foto. Filter album muncul di halaman publik jika ada lebih dari satu album.</p>
+        <ul className="vd-photolist">
+          {photos.map((p) => (
+            <li key={p.id}>
+              <img src={p.src} alt="" />
+              <div>
+                <input aria-label="Keterangan foto" placeholder="Keterangan" value={p.caption} onChange={(e) => patchPhoto(p.id, { caption: e.target.value })} />
+                <input aria-label="Album" placeholder="Album" value={p.album} onChange={(e) => patchPhoto(p.id, { album: e.target.value })} />
+                <div>
+                  <button type="button" onClick={() => setCover(p.src)} disabled={cover === p.src}>
+                    {cover === p.src ? "Sampul saat ini" : "Jadikan sampul"}
+                  </button>
+                </div>
+              </div>
+              <button type="button" aria-label="Hapus foto" className="vd-del" onClick={() => setPhotos((x) => x.filter((y) => y.id !== p.id))}>
+                <Trash2 aria-hidden />
+              </button>
+            </li>
+          ))}
+        </ul>
+        <div className="vd-tiles">
+          <AddTile
+            label="Tambah foto"
+            multiple
+            onFiles={(files) =>
+              readFiles(files, (data) => setPhotos((p) => [...p, { id: uid(), src: data, caption: "", album: "Utama" }]))
+            }
+          />
+        </div>
+        {failed > 0 && <p className="vd-error">{failed} file gagal dibaca. Pastikan formatnya gambar.</p>}
+      </div>
+    </Drawer>
+  );
+}
diff --git a/app/layout.tsx b/app/layout.tsx
index 3b0a7ad..38b98c1 100644
--- a/app/layout.tsx
+++ b/app/layout.tsx
@@ -1,5 +1,6 @@
 import type { Metadata } from "next";
 import "./globals.css";
+import "./vendor.css";
 
 export const metadata: Metadata = {
   title: "G-larry — Photography Platform",
diff --git a/app/page.tsx b/app/page.tsx
index 6dfb2e9..558c4fa 100644
--- a/app/page.tsx
+++ b/app/page.tsx
@@ -4,6 +4,7 @@ import { useEffect, useState } from "react";
 import { AnimatePresence, motion } from "framer-motion";
 import { ArrowDown, ArrowUpRight, Menu, X } from "lucide-react";
 import Link from "next/link";
+import { useVendors, vendorPath } from "../lib/vendor-store";
 
 const photographers = [
   { name: "Mara Voss", place: "Berlin, DE", category: "FASHION / PORTRAIT", image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=88" },
@@ -13,6 +14,8 @@ const photographers = [
 
 export default function Home() {
   const [menuOpen, setMenuOpen] = useState(false);
+  const { vendors } = useVendors();
+  const featured = vendors.filter((v) => v.status === "live").slice(0, 4);
 
   useEffect(() => {
     document.body.style.overflow = menuOpen ? "hidden" : "";
@@ -72,6 +75,31 @@ export default function Home() {
         </div>
       </section>
 
+      {featured.length > 0 && (
+        <section className="v-featured section" id="vendors">
+          <div className="section-heading horizontal">
+            <p className="eyebrow">{featured[0].vendorNumber} — {featured[featured.length - 1].vendorNumber}</p>
+            <h2>Featured vendors</h2>
+          </div>
+          <div className="v-featured-grid">
+            {featured.map((v, i) => (
+              <motion.div key={v.id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, delay: i * 0.08 }}>
+                <Link href={vendorPath(v)} className="vc-card" aria-label={`Buka halaman ${v.name}`}>
+                  <div className="vc-cover">
+                    {v.cover && <motion.img src={v.cover} alt={v.name} whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />}
+                    <span className="vc-num">{v.vendorNumber}</span>
+                  </div>
+                  <div className="vc-body">
+                    <div className="vc-title"><h3>{v.name}</h3><ArrowUpRight aria-hidden /></div>
+                    <p className="vc-meta"><span>{v.category}</span><span>{v.city}</span><span>{v.photos.length} foto</span></p>
+                  </div>
+                </Link>
+              </motion.div>
+            ))}
+          </div>
+        </section>
+      )}
+
       <section className="manifesto section">
         <p className="eyebrow">02 / The platform</p>
         <h2>Independent eyes.<br />Unfiltered stories.</h2>
diff --git a/app/vendor.css b/app/vendor.css
new file mode 100644
index 0000000..3dcce86
--- /dev/null
+++ b/app/vendor.css
@@ -0,0 +1,208 @@
+/* Multi-Vendor Hub: Cinematic Dark Editorial */
+:root {
+  --v-bg: #09090b;
+  --v-surface: #121215;
+  --v-line: rgba(255, 255, 255, 0.08);
+  --v-text: #f4f4f5;
+  --v-muted: #a1a1aa;
+  --v-gold: #d4af37;
+}
+.v-root :focus-visible, .vd-view :focus-visible, .vd-drawer :focus-visible, .vd-toast :focus-visible, .v-featured :focus-visible { outline: 2px solid var(--v-gold); outline-offset: 3px; }
+.v-root button, .vd-view button, .vd-drawer button { font-family: inherit; }
+
+/* ── Kartu vendor (dashboard + beranda) ── */
+.vc-card { display: block; background: var(--v-surface); border: 1px solid var(--v-line); color: var(--v-text); }
+.vc-cover { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: #0d0d10; }
+.vc-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
+.vc-cover.is-draft img { filter: grayscale(1) brightness(.7); }
+.vc-cover::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(9,9,11,.55), transparent 45%); pointer-events: none; }
+.vc-placeholder { width: 100%; height: 100%; display: grid; place-items: center; color: #3f3f46; }
+.vc-placeholder svg { width: 36px; height: 36px; }
+.vc-num { position: absolute; z-index: 1; left: 16px; top: 12px; font-family: "DM Mono", monospace; font-size: 38px; line-height: 1; color: var(--v-gold); }
+.vc-body { padding: 16px 16px 18px; }
+.vc-title { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
+.vc-title h3 { margin: 0; font-family: "Space Grotesk", sans-serif; font-size: 19px; letter-spacing: -.02em; }
+.vc-title svg { width: 18px; flex: none; color: var(--v-muted); }
+.vc-meta { display: flex; flex-wrap: wrap; margin: 10px 0 0; font-family: "DM Mono", monospace; font-size: 10px; letter-spacing: .08em; color: var(--v-muted); }
+.vc-meta span + span { margin-left: 12px; padding-left: 12px; border-left: 1px solid var(--v-line); }
+
+/* ── Beranda ── */
+.v-featured { background: var(--v-bg); }
+.v-featured-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
+.v-featured .vc-card:hover .vc-title svg { color: var(--v-text); }
+
+/* ── Dashboard ── */
+.vd-view { padding-top: 24px; }
+.vd-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
+.vd-search { display: none; height: 44px; flex: 1 1 100%; border: 1px solid var(--v-line); align-items: center; gap: 8px; padding: 0 12px; }
+.vd-search svg { width: 15px; color: var(--v-muted); }
+.vd-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--v-text); }
+.vd-chips { display: flex; flex-wrap: wrap; gap: 6px; flex: 1; }
+.vd-chip { height: 40px; padding: 0 16px; border: 1px solid var(--v-line); background: none; color: var(--v-muted); font-size: 13px; }
+.vd-chip[aria-pressed="true"] { background: var(--v-text); color: #09090b; border-color: var(--v-text); }
+.vd-primary { height: 46px; padding: 0 20px; border: 0; background: var(--v-text); color: #09090b; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; }
+.vd-primary svg { width: 16px; }
+.vd-primary:disabled { opacity: .55; cursor: progress; }
+.vd-note { margin: 60px 0; color: var(--v-muted); text-align: center; }
+.vd-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; margin-top: 24px; }
+.vd-btn { height: 40px; padding: 0 14px; border: 1px solid var(--v-line); background: none; color: var(--v-text); display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 13px; }
+.vd-btn:hover { border-color: rgba(255,255,255,.3); }
+.vd-btn svg { width: 14px; height: 14px; }
+.vd-btn-light { background: var(--v-text); color: #09090b; border-color: var(--v-text); }
+.vd-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 16px; }
+.vd-btn-wide { grid-column: 1 / 3; }
+.vd-switch { flex: none; height: 28px; display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; color: var(--v-muted); font-family: "DM Mono", monospace; font-size: 11px; padding: 0; }
+.vd-switch i { width: 30px; height: 16px; border-radius: 8px; background: #3f3f46; position: relative; transition: background .25s; }
+.vd-switch i::after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--v-text); transition: transform .25s; }
+.vd-switch[aria-checked="true"] i { background: var(--v-gold); }
+.vd-switch[aria-checked="true"] i::after { transform: translateX(14px); background: #09090b; }
+.vd-switch[aria-checked="true"] { color: var(--v-text); }
+
+/* Drawer */
+.vd-layer { position: fixed; inset: 0; z-index: 400; }
+.vd-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.62); }
+.vd-drawer { position: absolute; top: 0; right: 0; bottom: 0; width: min(540px, 100vw); display: flex; flex-direction: column; background: #0e0e11; border-left: 1px solid var(--v-line); color: var(--v-text); }
+.vd-drawer-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px 24px; border-bottom: 1px solid var(--v-line); }
+.vd-drawer-head h2 { margin: 0; font-family: "Space Grotesk", sans-serif; font-size: 20px; letter-spacing: -.02em; }
+.vd-drawer-head button { width: 40px; height: 40px; flex: none; border: 1px solid var(--v-line); background: none; color: inherit; display: grid; place-items: center; }
+.vd-drawer-head svg { width: 16px; }
+.vd-drawer-body { flex: 1; overflow-y: auto; padding: 22px 24px 32px; }
+.vd-drawer-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid var(--v-line); background: #0e0e11; }
+.vd-urlbadge { display: flex; align-items: center; gap: 14px; padding: 14px 16px; margin-bottom: 24px; border: 1px solid rgba(212,175,55,.45); background: rgba(212,175,55,.06); }
+.vd-urlbadge > div { flex: 1; min-width: 0; }
+.vd-urlbadge small { display: block; color: var(--v-muted); font-size: 12px; margin-bottom: 4px; }
+.vd-urlbadge code { font-family: "DM Mono", monospace; font-size: 16px; color: var(--v-gold); }
+.vd-urlnum { font-family: "DM Mono", monospace; font-size: 22px; color: var(--v-gold); }
+.vd-urlbadge button { min-width: 36px; height: 36px; border: 1px solid var(--v-line); background: none; color: var(--v-text); display: grid; place-items: center; font-size: 11px; padding: 0 8px; }
+.vd-urlbadge button svg { width: 14px; }
+.vd-form, .vd-drawer-body { --gap: 20px; }
+.vd-form { display: flex; flex-direction: column; gap: var(--gap); }
+.vd-field { border: 0; margin: 0 0 var(--gap); padding: 0; min-width: 0; }
+.vd-form .vd-field { margin: 0; }
+.vd-field label, .vd-label, .vd-field legend { display: block; margin-bottom: 8px; padding: 0; color: var(--v-muted); font-size: 12px; }
+.vd-field input:not([type="file"]), .vd-field select, .vd-field textarea { width: 100%; height: 46px; padding: 0 12px; background: var(--v-bg); border: 1px solid var(--v-line); color: var(--v-text); border-radius: 0; outline: 0; }
+.vd-field textarea { height: 92px; padding: 12px; resize: vertical; }
+.vd-field input:focus, .vd-field select:focus, .vd-field textarea:focus { border-color: rgba(255,255,255,.4); }
+.vd-field [aria-invalid="true"] { border-color: #f87171; }
+.vd-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
+.vd-error { margin: 8px 0 0; color: #fca5a5; font-size: 13px; }
+.vd-hint { margin: 0 0 12px; color: var(--v-muted); font-size: 13px; line-height: 1.5; }
+.vd-themes > div { display: grid; gap: 8px; }
+.vd-themes button { text-align: left; padding: 12px 14px; border: 1px solid var(--v-line); background: var(--v-bg); color: var(--v-text); display: flex; flex-direction: column; gap: 3px; }
+.vd-themes button span { color: var(--v-muted); font-size: 12px; }
+.vd-themes button[aria-pressed="true"] { border-color: var(--v-text); background: var(--v-surface); }
+.vd-tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
+.vd-tile { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--v-bg); border: 1px solid var(--v-line); }
+.vd-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
+.vd-tile button { position: absolute; top: 6px; right: 6px; width: 28px; height: 28px; border: 0; background: rgba(9,9,11,.85); color: #fff; display: grid; place-items: center; }
+.vd-tile button svg { width: 14px; }
+.vd-tile-state { position: absolute; left: 6px; bottom: 6px; padding: 3px 7px; background: rgba(9,9,11,.85); font-size: 11px; }
+.vd-tile.failed { border-color: #f87171; }
+.vd-tile-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border-style: dashed; border-color: rgba(255,255,255,.22); color: var(--v-muted); cursor: pointer; font-size: 12px; margin: 0; }
+.vd-tile-add:hover { color: var(--v-text); border-color: rgba(255,255,255,.45); }
+.vd-tile-add:focus-within { outline: 2px solid var(--v-gold); outline-offset: 3px; }
+.vd-tile-add svg { width: 20px; }
+.vd-tile-add input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
+.vd-cover-edit { display: flex; align-items: center; gap: 14px; }
+.vd-cover-edit img, .vd-cover-edit .vc-placeholder { width: 140px; aspect-ratio: 4 / 3; object-fit: cover; border: 1px solid var(--v-line); }
+.vd-cover-edit label { margin: 0; cursor: pointer; color: var(--v-text); }
+.vd-photolist { list-style: none; margin: 0 0 12px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
+.vd-photolist li { display: grid; grid-template-columns: 76px 1fr 36px; gap: 12px; padding: 10px; border: 1px solid var(--v-line); background: var(--v-surface); align-items: start; }
+.vd-photolist img { width: 76px; height: 76px; object-fit: cover; }
+.vd-photolist li > div { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
+.vd-photolist li input { height: 36px !important; font-size: 13px; }
+.vd-photolist li > div > div button { border: 0; background: none; padding: 0; color: var(--v-muted); font-size: 12px; text-decoration: underline; text-underline-offset: 3px; }
+.vd-photolist li > div > div button:disabled { text-decoration: none; color: var(--v-gold); cursor: default; }
+.vd-del { width: 36px; height: 36px; border: 1px solid var(--v-line); background: none; color: var(--v-muted); display: grid; place-items: center; }
+.vd-del svg { width: 15px; }
+
+/* Toast */
+.vd-toast { position: fixed; z-index: 500; right: 24px; bottom: 24px; width: min(400px, calc(100vw - 28px)); padding: 16px 44px 16px 16px; background: var(--v-surface); border: 1px solid rgba(255,255,255,.16); border-left: 3px solid var(--v-gold); color: var(--v-text); }
+.vd-toast.warn { border-left-color: #f59e0b; }
+.vd-toast p { margin: 0; font-size: 14px; line-height: 1.5; }
+.vd-toast-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
+.vd-toast-close { position: absolute; top: 8px; right: 8px; width: 32px; height: 32px; border: 0; background: none; color: var(--v-muted); display: grid; place-items: center; }
+.vd-toast-close svg { width: 15px; }
+
+/* ── Halaman vendor ── */
+.v-root { min-height: 100vh; background: var(--v-bg); color: var(--v-text); }
+.v-mono { font-family: "DM Mono", monospace; font-size: 11px; letter-spacing: .14em; color: var(--v-muted); }
+.v-hero { position: relative; min-height: 100svh; display: flex; align-items: flex-end; overflow: hidden; background: var(--v-surface); }
+.v-hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: grayscale(.25) brightness(.85); }
+.v-hero-shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(9,9,11,.96), rgba(9,9,11,.3) 58%, rgba(9,9,11,.6)); }
+.v-nav { position: absolute; z-index: 3; top: 0; left: 0; right: 0; height: 84px; padding: 0 5vw; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,.1); }
+.v-navlink { font-family: "DM Mono", monospace; font-size: 11px; letter-spacing: .12em; }
+.v-hero-copy { position: relative; z-index: 2; width: 100%; max-width: 1180px; padding: 0 5vw 9vh; }
+.v-badges { display: flex; flex-wrap: wrap; gap: 8px; }
+.v-badge { display: inline-block; padding: 8px 12px; border: 1px solid var(--v-gold); color: var(--v-gold); font-family: "DM Mono", monospace; font-size: 11px; letter-spacing: .14em; }
+.v-badge-draft { border-color: rgba(255,255,255,.35); color: var(--v-text); letter-spacing: .04em; }
+.v-hero h1 { margin: 26px 0 20px; font-family: "Space Grotesk", sans-serif; font-weight: 600; font-size: clamp(48px, 10.5vw, 160px); line-height: .9; letter-spacing: -.065em; overflow-wrap: anywhere; }
+.v-meta { display: flex; flex-wrap: wrap; margin: 0; font-family: "DM Mono", monospace; font-size: 11px; letter-spacing: .12em; color: var(--v-muted); }
+.v-meta span + span { margin-left: 20px; padding-left: 20px; border-left: 1px solid rgba(255,255,255,.2); }
+.v-bio { max-width: 520px; margin: 26px 0 0; color: #d4d4d8; line-height: 1.7; font-size: 17px; }
+.v-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 32px; }
+.v-btn { height: 50px; padding: 0 22px; display: inline-flex; align-items: center; gap: 10px; background: var(--v-text); color: #09090b; border: 1px solid var(--v-text); font-family: "DM Mono", monospace; font-size: 11px; letter-spacing: .1em; }
+.v-btn.ghost { background: none; color: var(--v-text); border-color: rgba(255,255,255,.4); }
+.v-btn svg { width: 16px; height: 16px; }
+.v-gallery-section { padding: 110px 5vw; }
+.v-gallery-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 40px; }
+.v-gallery-head h2 { margin: 0; font-family: "Space Grotesk", sans-serif; font-size: clamp(40px, 6vw, 84px); line-height: .95; letter-spacing: -.055em; }
+.v-chips { display: flex; flex-wrap: wrap; gap: 6px; }
+.v-chip { height: 40px; padding: 0 16px; border: 1px solid var(--v-line); background: none; color: var(--v-muted); font-size: 13px; }
+.v-chip[aria-pressed="true"] { background: var(--v-text); border-color: var(--v-text); color: #09090b; }
+.v-item { display: block; width: 100%; padding: 0; border: 0; background: none; color: inherit; text-align: left; cursor: zoom-in; }
+.v-frame { overflow: hidden; background: var(--v-surface); border: 1px solid var(--v-line); }
+.v-frame img { display: block; width: 100%; }
+.v-cap { display: block; padding: 10px 2px 0; font-size: 13px; color: var(--v-muted); }
+.v-masonry { column-count: 3; column-gap: 14px; }
+.v-masonry .v-item { break-inside: avoid; margin-bottom: 14px; }
+.v-masonry .v-frame img { height: auto; }
+.v-cinematic { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
+.v-cinematic .v-frame { aspect-ratio: 16 / 10; }
+.v-cinematic .v-frame img { height: 100%; object-fit: cover; }
+.v-filmstrip { display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 16px; }
+.v-filmstrip .v-item { flex: none; width: auto; max-width: 86vw; scroll-snap-align: start; }
+.v-filmstrip .v-frame { height: 62vh; min-height: 300px; }
+.v-filmstrip .v-frame img { height: 100%; width: auto; max-width: none; object-fit: cover; }
+.v-empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 90px 24px; text-align: center; border: 1px dashed rgba(255,255,255,.18); }
+.v-empty svg { width: 30px; height: 30px; color: var(--v-muted); }
+.v-empty h3 { margin: 8px 0 0; font-family: "Space Grotesk", sans-serif; font-size: 28px; letter-spacing: -.03em; }
+.v-empty p { margin: 0 0 14px; max-width: 420px; color: var(--v-muted); line-height: 1.6; }
+.v-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; padding: 40px 5vw; border-top: 1px solid var(--v-line); font-family: "DM Mono", monospace; font-size: 10px; color: var(--v-muted); }
+.v-missing { display: flex; flex-direction: column; justify-content: center; padding: 0 5vw; }
+.v-missing h1 { margin: 14px 0; font-family: "Space Grotesk", sans-serif; font-size: clamp(44px, 8vw, 110px); line-height: .95; letter-spacing: -.06em; }
+.v-missing > p:not(.v-mono) { max-width: 460px; color: var(--v-muted); line-height: 1.6; }
+
+/* Lightbox */
+.v-lightbox { position: fixed; z-index: 300; inset: 0; display: grid; place-items: center; background: rgba(5,5,6,.97); cursor: zoom-out; }
+.v-lightbox img { max-width: 86vw; max-height: 78vh; object-fit: contain; cursor: default; }
+.v-lb-close { position: absolute; top: 26px; right: 32px; display: flex; align-items: center; gap: 8px; border: 0; background: none; color: var(--v-text); font-family: "DM Mono", monospace; font-size: 11px; }
+.v-lb-close svg { width: 18px; }
+.v-lb-nav { position: absolute; top: 50%; width: 54px; height: 54px; margin-top: -27px; border: 1px solid rgba(255,255,255,.2); border-radius: 50%; background: none; color: var(--v-text); display: grid; place-items: center; }
+.v-lb-nav.prev { left: 28px; } .v-lb-nav.next { right: 28px; }
+.v-lb-meta { position: absolute; left: 32px; right: 32px; bottom: 24px; display: flex; justify-content: space-between; gap: 16px; font-family: "DM Mono", monospace; font-size: 11px; color: var(--v-muted); cursor: default; }
+
+@media (max-width: 1100px) { .v-featured-grid { grid-template-columns: repeat(2, 1fr); } }
+@media (max-width: 900px) {
+  .v-masonry { column-count: 2; }
+  .v-cinematic { grid-template-columns: repeat(2, 1fr); }
+}
+@media (max-width: 640px) {
+  .v-featured-grid { grid-template-columns: 1fr; }
+  .v-masonry { column-count: 1; }
+  .v-cinematic { grid-template-columns: 1fr; }
+  .v-gallery-section { padding: 70px 20px; }
+  .v-nav { padding: 0 20px; height: 72px; }
+  .v-hero-copy { padding: 0 20px 8vh; }
+  .v-lb-nav { width: 44px; height: 44px; margin-top: -22px; } .v-lb-nav.prev { left: 10px; } .v-lb-nav.next { right: 10px; }
+  .v-lb-close { top: 18px; right: 18px; }
+  .v-lb-meta { left: 18px; right: 18px; }
+  .vd-search { display: flex; }
+  .vd-primary { width: 100%; justify-content: center; }
+  .vd-toast { bottom: 80px; right: 14px; }
+  .vd-row { grid-template-columns: 1fr; }
+  .vd-drawer-head, .vd-drawer-body, .vd-drawer-foot { padding-left: 16px; padding-right: 16px; }
+}
+@media (prefers-reduced-motion: reduce) {
+  .vd-switch i, .vd-switch i::after { transition: none; }
+}
diff --git a/app/vendor/[id]/page.tsx b/app/vendor/[id]/page.tsx
new file mode 100644
index 0000000..f7d0bfe
--- /dev/null
+++ b/app/vendor/[id]/page.tsx
@@ -0,0 +1,186 @@
+"use client";
+
+import { use, useEffect, useMemo, useState } from "react";
+import { AnimatePresence, MotionConfig, motion } from "framer-motion";
+import { ArrowLeft, ArrowRight, ArrowUpRight, ImagePlus, MessageCircle, X } from "lucide-react";
+import Link from "next/link";
+import { findVendor, useVendors, vendorPath } from "../../../lib/vendor-store";
+
+const ALL = "Semua";
+
+export default function VendorPage({ params }: { params: Promise<{ id: string }> }) {
+  const { id } = use(params);
+  const { vendors, ready } = useVendors();
+  const vendor = useMemo(() => findVendor(vendors, id), [vendors, id]);
+  const [album, setAlbum] = useState(ALL);
+  const [lightbox, setLightbox] = useState<number | null>(null);
+
+  const albums = useMemo(
+    () => Array.from(new Set((vendor?.photos ?? []).map((p) => p.album.trim()).filter(Boolean))),
+    [vendor],
+  );
+  const activeAlbum = albums.includes(album) ? album : ALL;
+  const shown = useMemo(
+    () => (vendor ? (activeAlbum === ALL ? vendor.photos : vendor.photos.filter((p) => p.album.trim() === activeAlbum)) : []),
+    [vendor, activeAlbum],
+  );
+
+  useEffect(() => {
+    if (lightbox === null) return;
+    const count = shown.length;
+    const onKey = (e: KeyboardEvent) => {
+      if (e.key === "Escape") setLightbox(null);
+      if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % count));
+      if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + count) % count));
+    };
+    const previous = document.body.style.overflow;
+    document.body.style.overflow = "hidden";
+    window.addEventListener("keydown", onKey);
+    return () => {
+      window.removeEventListener("keydown", onKey);
+      document.body.style.overflow = previous;
+    };
+  }, [lightbox, shown.length]);
+
+  if (!ready) return <main className="v-root" aria-busy="true" />;
+
+  if (!vendor) {
+    return (
+      <main className="v-root v-missing">
+        <p className="v-mono">Vendor {decodeURIComponent(id)}</p>
+        <h1>Halaman ini belum ada.</h1>
+        <p>Belum ada vendor dengan nomor tersebut. Daftarkan vendor baru di dashboard dan halamannya langsung aktif.</p>
+        <div className="v-actions">
+          <Link href="/dashboard" className="v-btn">Buka dashboard</Link>
+          <Link href="/" className="v-btn ghost">Ke beranda</Link>
+        </div>
+      </main>
+    );
+  }
+
+  const current = lightbox !== null ? shown[lightbox] : null;
+  const waLink = vendor.whatsapp
+    ? `https://wa.me/${vendor.whatsapp}?text=${encodeURIComponent(`Halo ${vendor.name}, saya ingin tanya soal booking.`)}`
+    : "";
+
+  return (
+    <MotionConfig reducedMotion="user">
+      <main className="v-root">
+        <section className="v-hero">
+          {vendor.cover && <img className="v-hero-img" src={vendor.cover} alt="" />}
+          <div className="v-hero-shade" />
+          <header className="v-nav">
+            <Link className="brand" href="/">G-larry</Link>
+            <Link href="/dashboard" className="v-navlink">Dashboard</Link>
+          </header>
+          <motion.div className="v-hero-copy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
+            <div className="v-badges">
+              <span className="v-badge">VENDOR NO. {vendor.vendorNumber}</span>
+              {vendor.status === "draft" && <span className="v-badge v-badge-draft">Draft, belum tampil di beranda</span>}
+            </div>
+            <h1>{vendor.name}</h1>
+            <p className="v-meta">
+              <span>{vendor.category}</span>
+              {vendor.city && <span>{vendor.city}</span>}
+              <span>{vendor.photos.length} foto</span>
+            </p>
+            {vendor.bio && <p className="v-bio">{vendor.bio}</p>}
+            <div className="v-actions">
+              {waLink && (
+                <a className="v-btn" href={waLink} target="_blank" rel="noreferrer">
+                  <MessageCircle aria-hidden /> Booking via WhatsApp
+                </a>
+              )}
+              {vendor.photos.length > 0 && <a className="v-btn ghost" href="#galeri">Lihat galeri</a>}
+            </div>
+          </motion.div>
+        </section>
+
+        <section className="v-gallery-section" id="galeri">
+          <div className="v-gallery-head">
+            <h2>Galeri</h2>
+            {albums.length > 1 && (
+              <div className="v-chips" role="group" aria-label="Filter album">
+                {[ALL, ...albums].map((a) => (
+                  <button key={a} className="v-chip" aria-pressed={activeAlbum === a} onClick={() => setAlbum(a)}>
+                    {a}
+                  </button>
+                ))}
+              </div>
+            )}
+          </div>
+
+          {vendor.photos.length === 0 ? (
+            <div className="v-empty">
+              <ImagePlus aria-hidden />
+              <h3>Galeri masih kosong</h3>
+              <p>{vendor.name} belum mengunggah foto. Tambahkan foto lewat dashboard dan halaman ini akan terisi otomatis.</p>
+              <Link href="/dashboard" className="v-btn">Isi galeri di dashboard</Link>
+            </div>
+          ) : (
+            <div className={`v-gallery v-${vendor.theme}`}>
+              {shown.map((p, i) => (
+                <motion.button
+                  key={p.id}
+                  className="v-item"
+                  onClick={() => setLightbox(i)}
+                  aria-label={`Buka foto ${i + 1}${p.caption ? `: ${p.caption}` : ""}`}
+                  initial={{ opacity: 0, y: 28 }}
+                  animate={{ opacity: 1, y: 0 }}
+                  transition={{ duration: 0.6, delay: Math.min(i, 12) * 0.05, ease: [0.2, 0.7, 0.2, 1] }}
+                >
+                  <div className="v-frame">
+                    <motion.img src={p.src} alt={p.caption || `${vendor.name}, foto ${i + 1}`} loading="lazy" whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />
+                  </div>
+                  {p.caption && <span className="v-cap">{p.caption}</span>}
+                </motion.button>
+              ))}
+            </div>
+          )}
+        </section>
+
+        <footer className="v-footer">
+          <Link className="brand" href="/">G-larry</Link>
+          <span>{vendor.name}, halaman {vendorPath(vendor)}</span>
+          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Kembali ke atas</a>
+        </footer>
+
+        <AnimatePresence>
+          {current && lightbox !== null && (
+            <motion.div
+              className="v-lightbox"
+              role="dialog"
+              aria-modal="true"
+              aria-label="Penampil foto"
+              initial={{ opacity: 0 }}
+              animate={{ opacity: 1 }}
+              exit={{ opacity: 0 }}
+              onClick={() => setLightbox(null)}
+            >
+              <button className="v-lb-close" autoFocus onClick={() => setLightbox(null)}><X aria-hidden /> Tutup</button>
+              {shown.length > 1 && (
+                <>
+                  <button className="v-lb-nav prev" aria-label="Foto sebelumnya" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + shown.length) % shown.length); }}><ArrowLeft aria-hidden /></button>
+                  <button className="v-lb-nav next" aria-label="Foto berikutnya" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % shown.length); }}><ArrowRight aria-hidden /></button>
+                </>
+              )}
+              <motion.img
+                key={current.id}
+                src={current.src}
+                alt={current.caption || vendor.name}
+                initial={{ scale: 0.96, opacity: 0 }}
+                animate={{ scale: 1, opacity: 1 }}
+                transition={{ duration: 0.35 }}
+                onClick={(e) => e.stopPropagation()}
+              />
+              <div className="v-lb-meta" onClick={(e) => e.stopPropagation()}>
+                <span>{current.caption || vendor.name}</span>
+                <span aria-live="polite">{lightbox + 1} / {shown.length}</span>
+              </div>
+            </motion.div>
+          )}
+        </AnimatePresence>
+      </main>
+    </MotionConfig>
+  );
+}
diff --git a/lib/vendor-store.ts b/lib/vendor-store.ts
new file mode 100644
index 0000000..73b7e3c
--- /dev/null
+++ b/lib/vendor-store.ts
@@ -0,0 +1,288 @@
+import { useSyncExternalStore } from "react";
+
+/* ───────────── Types ───────────── */
+
+export type VendorCategory = "Wedding" | "Portrait" | "Commercial" | "Videography";
+export type GalleryTheme = "masonry" | "cinematic" | "filmstrip";
+export type VendorStatus = "live" | "draft";
+
+export const CATEGORIES: VendorCategory[] = ["Wedding", "Portrait", "Commercial", "Videography"];
+
+export const THEMES: { id: GalleryTheme; label: string; hint: string }[] = [
+  { id: "masonry", label: "Editorial Masonry", hint: "Kolom mengalir, rasio asli foto" },
+  { id: "cinematic", label: "Cinematic 3-Column", hint: "Grid 3 kolom bergaya layar lebar" },
+  { id: "filmstrip", label: "Filmstrip", hint: "Satu baris horizontal, geser ke samping" },
+];
+
+export interface VendorPhoto {
+  id: string;
+  src: string;
+  caption: string;
+  album: string;
+}
+
+export interface Vendor {
+  /** Nomor urut otomatis: 1, 2, 3, 4, ... */
+  id: number;
+  /** "vendor-1", "vendor-2", ... (juga dikenali oleh /vendor/[id]) */
+  slug: string;
+  /** "01", "02", ... untuk badge editorial */
+  vendorNumber: string;
+  name: string;
+  category: VendorCategory;
+  city: string;
+  bio: string;
+  /** Hanya digit, format internasional (62...). Boleh kosong. */
+  whatsapp: string;
+  theme: GalleryTheme;
+  status: VendorStatus;
+  cover: string;
+  photos: VendorPhoto[];
+  createdAt: string;
+}
+
+export interface NewVendorInput {
+  name: string;
+  category: VendorCategory;
+  city: string;
+  bio: string;
+  whatsapp: string;
+  theme: GalleryTheme;
+  cover: string;
+  photos: VendorPhoto[];
+}
+
+/* ───────────── Helpers ───────────── */
+
+export const pad = (n: number) => String(n).padStart(2, "0");
+export const vendorPath = (v: Pick<Vendor, "id">) => `/vendor/${v.id}`;
+export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
+
+/** Nomor berikutnya = nomor tertinggi + 1, sehingga tidak pernah bentrok walau ada yang dihapus. */
+export function getNextVendorNumber(vendors: Vendor[]): number {
+  return vendors.reduce((max, v) => Math.max(max, v.id), 0) + 1;
+}
+
+/** Menerima "5", "05", "vendor-5", atau slug apa pun yang berakhir dengan nomor. */
+export function findVendor(vendors: Vendor[], param: string): Vendor | undefined {
+  const decoded = decodeURIComponent(param).trim().toLowerCase();
+  const match = decoded.match(/^(?:vendor-)?0*(\d+)$/);
+  if (match) return vendors.find((v) => v.id === Number(match[1]));
+  return vendors.find((v) => v.slug === decoded);
+}
+
+export function normalizeWhatsapp(input: string): string {
+  const digits = input.replace(/\D/g, "");
+  if (!digits) return "";
+  if (digits.startsWith("0")) return "62" + digits.slice(1);
+  return digits;
+}
+
+/* ───────────── Seed data (vendor 1 – 4) ───────────── */
+
+const img = (id: string, w = 1400) =>
+  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=85`;
+
+type Shot = [photoId: string, caption: string, album: string];
+
+function seed(o: {
+  id: number;
+  name: string;
+  category: VendorCategory;
+  city: string;
+  bio: string;
+  theme: GalleryTheme;
+  shots: Shot[];
+}): Vendor {
+  return {
+    id: o.id,
+    slug: `vendor-${o.id}`,
+    vendorNumber: pad(o.id),
+    name: o.name,
+    category: o.category,
+    city: o.city,
+    bio: o.bio,
+    // Nomor contoh. Ganti dengan nomor asli vendor.
+    whatsapp: "6281234567890",
+    theme: o.theme,
+    status: "live",
+    cover: img(o.shots[0][0], 2000),
+    photos: o.shots.map(([pid, caption, album], i) => ({
+      id: `seed-${o.id}-${i}`,
+      src: img(pid),
+      caption,
+      album,
+    })),
+    createdAt: `2026-01-0${o.id}T00:00:00.000Z`,
+  };
+}
+
+export const SEED_VENDORS: Vendor[] = [
+  seed({
+    id: 1,
+    name: "Lumière Wedding Co.",
+    category: "Wedding",
+    city: "Semarang",
+    bio: "Dokumentasi pernikahan yang tenang dan jujur. Kami merekam jeda di antara momen besar.",
+    theme: "masonry",
+    shots: [
+      ["1519741497674-611481863552", "Janji di sore hari", "Akad"],
+      ["1511285560929-80b456fea0bc", "Cincin dan tangan", "Akad"],
+      ["1606216794074-735e91aa2c92", "Berjalan bersama", "Resepsi"],
+      ["1524504388940-b1c1722653e1", "Sebelum prosesi", "Resepsi"],
+    ],
+  }),
+  seed({
+    id: 2,
+    name: "Studio Senja",
+    category: "Portrait",
+    city: "Yogyakarta",
+    bio: "Potret personal dengan cahaya alami. Cocok untuk profil, keluarga, dan karya kreatif.",
+    theme: "cinematic",
+    shots: [
+      ["1534528741775-53994a69daeb", "Silent Body", "Studio"],
+      ["1500648767791-00dcc994a43e", "Inheritance", "Studio"],
+      ["1506794778202-cad84cf45f1d", "Tanpa judul", "Outdoor"],
+      ["1483985988355-763728e1935b", "Soft Geometry", "Outdoor"],
+      ["1524504388940-b1c1722653e1", "Jeda", "Studio"],
+    ],
+  }),
+  seed({
+    id: 3,
+    name: "Garis & Bidang",
+    category: "Commercial",
+    city: "Jakarta",
+    bio: "Fotografi produk dan arsitektur untuk merek yang ingin tampil rapi dan tegas.",
+    theme: "masonry",
+    shots: [
+      ["1511818966892-d7d671e672a2", "Fasad pagi", "Arsitektur"],
+      ["1483985988355-763728e1935b", "Katalog musim ini", "Produk"],
+      ["1519608487953-e999c86e7455", "Lobi malam", "Arsitektur"],
+      ["1500530855697-b586d89ba3ee", "Lanskap proyek", "Arsitektur"],
+    ],
+  }),
+  seed({
+    id: 4,
+    name: "Kinema Frame",
+    category: "Videography",
+    city: "Bandung",
+    bio: "Film pendek, video acara, dan iklan. Semua dengan bahasa gambar sinematik.",
+    theme: "filmstrip",
+    shots: [
+      ["1516035069371-29a1b244cc32", "Frame 1, opening", "Cuplikan"],
+      ["1519501025264-65ba15a82390", "Kota setelah hujan", "Cuplikan"],
+      ["1519608487953-e999c86e7455", "Malam di lampu merah", "Cuplikan"],
+      ["1500530855697-b586d89ba3ee", "Golden hour", "Cuplikan"],
+    ],
+  }),
+];
+
+/* ───────────── Store (in-memory cache + localStorage) ───────────── */
+
+const KEY = "glarry:vendors:v1";
+let cache: Vendor[] | null = null;
+const listeners = new Set<() => void>();
+
+const emit = () => listeners.forEach((l) => l());
+
+function read(): Vendor[] {
+  if (cache) return cache;
+  let next = SEED_VENDORS;
+  try {
+    const raw = window.localStorage.getItem(KEY);
+    if (raw) {
+      const parsed = JSON.parse(raw);
+      if (Array.isArray(parsed) && parsed.length > 0) next = parsed as Vendor[];
+    }
+  } catch {
+    /* storage tidak tersedia atau data rusak: pakai data awal */
+  }
+  cache = next;
+  return next;
+}
+
+/** Mengembalikan false jika browser menolak menyimpan (mis. kuota penuh). Data tetap ada di memori sesi ini. */
+function commit(next: Vendor[]): boolean {
+  cache = next;
+  let persisted = true;
+  try {
+    window.localStorage.setItem(KEY, JSON.stringify(next));
+  } catch {
+    persisted = false;
+  }
+  emit();
+  return persisted;
+}
+
+function subscribe(cb: () => void) {
+  listeners.add(cb);
+  const onStorage = (e: StorageEvent) => {
+    if (e.key === KEY || e.key === null) {
+      cache = null;
+      cb();
+    }
+  };
+  window.addEventListener("storage", onStorage);
+  return () => {
+    listeners.delete(cb);
+    window.removeEventListener("storage", onStorage);
+  };
+}
+
+const subscribeNoop = () => () => {};
+
+/** `ready` bernilai false saat render server dan hidrasi, agar halaman tidak salah menampilkan "tidak ditemukan". */
+export function useVendors() {
+  const vendors = useSyncExternalStore(subscribe, read, () => SEED_VENDORS);
+  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
+  return { vendors, ready };
+}
+
+export function addVendor(input: NewVendorInput): { vendor: Vendor; persisted: boolean } {
+  const list = read();
+  const id = getNextVendorNumber(list);
+  const vendor: Vendor = {
+    id,
+    slug: `vendor-${id}`,
+    vendorNumber: pad(id),
+    name: input.name.trim(),
+    category: input.category,
+    city: input.city.trim(),
+    bio: input.bio.trim(),
+    whatsapp: normalizeWhatsapp(input.whatsapp),
+    theme: input.theme,
+    status: "live",
+    cover: input.cover || input.photos[0]?.src || "",
+    photos: input.photos,
+    createdAt: new Date().toISOString(),
+  };
+  const persisted = commit([...list, vendor]);
+  return { vendor, persisted };
+}
+
+export function updateVendor(id: number, patch: Partial<Omit<Vendor, "id" | "slug" | "vendorNumber">>): boolean {
+  return commit(read().map((v) => (v.id === id ? { ...v, ...patch } : v)));
+}
+
+/** Kompres foto ke JPEG maks 1400px supaya muat di localStorage. */
+export async function fileToDataUrl(file: File, maxEdge = 1400, quality = 0.78): Promise<string> {
+  const url = URL.createObjectURL(file);
+  try {
+    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
+      const el = new Image();
+      el.onload = () => resolve(el);
+      el.onerror = () => reject(new Error("Gambar tidak bisa dibaca"));
+      el.src = url;
+    });
+    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
+    const canvas = document.createElement("canvas");
+    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
+    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
+    const ctx = canvas.getContext("2d");
+    if (!ctx) throw new Error("Canvas tidak tersedia");
+    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
+    return canvas.toDataURL("image/jpeg", quality);
+  } finally {
+    URL.revokeObjectURL(url);
+  }
+}