"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Copy, Image as ImageIcon, ImagePlus, Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import {
  CATEGORIES,
  THEMES,
  addVendor,
  fileToDataUrl,
  getNextVendorNumber,
  pad,
  uid,
  updateVendor,
  useVendors,
  vendorPath,
  type GalleryTheme,
  type Vendor,
  type VendorCategory,
} from "../../lib/vendor-store";

type Toast = { id: number; message: string; path?: string; tone: "ok" | "warn" };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const absoluteUrl = (path: string) => `${window.location.origin}${path}`;
const FULL_STORAGE = " Penyimpanan browser penuh, jadi perubahan ini hanya bertahan selama tab terbuka. Kurangi jumlah foto.";

/* ───────────── Daftar vendor ───────────── */

export function VendorsView({ query, onQuery }: { query: string; onQuery: (v: string) => void }) {
  const { vendors, ready } = useVendors();
  const [category, setCategory] = useState<"All" | VendorCategory>("All");
  const [drawer, setDrawer] = useState<"new" | number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = useCallback((t: Omit<Toast, "id">) => setToast({ ...t, id: Date.now() }), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.path ? 10000 : 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter(
      (v) =>
        (category === "All" || v.category === category) &&
        (!q || [v.name, v.city, v.category, v.vendorNumber, `vendor ${v.id}`].join(" ").toLowerCase().includes(q)),
    );
  }, [vendors, category, query]);

  const editing = typeof drawer === "number" ? vendors.find((v) => v.id === drawer) : undefined;

  async function copyLink(v: Vendor) {
    const ok = await copyText(absoluteUrl(vendorPath(v)));
    notify(
      ok
        ? { message: `Link vendor ${v.vendorNumber} disalin.`, tone: "ok" }
        : { message: `Browser memblokir penyalinan. Buka ${vendorPath(v)} lalu salin dari address bar.`, tone: "warn" },
    );
  }

  return (
    <div className="vd-view">
      <div className="vd-toolbar">
        <label className="vd-search">
          <Search aria-hidden />
          <input
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Cari nama, kota, atau nomor vendor"
            aria-label="Cari vendor"
          />
        </label>
        <div className="vd-chips" role="group" aria-label="Filter kategori">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button key={c} className="vd-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <button className="vd-primary" onClick={() => setDrawer("new")}>
          <Plus aria-hidden /> Daftarkan Vendor Baru
        </button>
      </div>

      {!ready ? (
        <p className="vd-note">Memuat vendor…</p>
      ) : filtered.length === 0 ? (
        <p className="vd-note">Tidak ada vendor yang cocok. Ubah kata kunci atau kategori.</p>
      ) : (
        <div className="vd-grid">
          {filtered.map((v, i) => (
            <motion.article
              key={v.id}
              className="vc-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: Math.min(i, 8) * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <div className={`vc-cover${v.status === "draft" ? " is-draft" : ""}`}>
                {v.cover ? (
                  <motion.img src={v.cover} alt={v.name} whileHover={{ scale: 1.03 }} transition={{ duration: 0.6 }} />
                ) : (
                  <div className="vc-placeholder"><ImageIcon aria-hidden /></div>
                )}
                <span className="vc-num">{v.vendorNumber}</span>
              </div>
              <div className="vc-body">
                <div className="vc-title">
                  <h3>{v.name}</h3>
                  <button
                    role="switch"
                    aria-checked={v.status === "live"}
                    className="vd-switch"
                    onClick={() => {
                      updateVendor(v.id, { status: v.status === "live" ? "draft" : "live" });
                    }}
                  >
                    <i />
                    <span>{v.status === "live" ? "Live" : "Draft"}</span>
                  </button>
                </div>
                <p className="vc-meta">
                  <span>{v.category}</span>
                  <span>{v.city || "Kota belum diisi"}</span>
                  <span>{v.photos.length} foto</span>
                </p>
                <div className="vd-actions">
                  <button className="vd-btn" onClick={() => setDrawer(v.id)}>Edit Galeri</button>
                  <button className="vd-btn" onClick={() => copyLink(v)}>
                    <Copy aria-hidden /> Salin URL
                  </button>
                  <Link className="vd-btn vd-btn-wide" href={vendorPath(v)} target="_blank">
                    Lihat Halaman Publik <ArrowUpRight aria-hidden />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {drawer === "new" && (
          <RegisterDrawer
            key="new"
            vendors={vendors}
            onClose={closeDrawer}
            onCreated={({ vendor, persisted }) => {
              setDrawer(null);
              notify({
                message: `Vendor ${vendor.vendorNumber} dibuat. Halamannya sudah aktif.${persisted ? "" : FULL_STORAGE}`,
                path: vendorPath(vendor),
                tone: persisted ? "ok" : "warn",
              });
            }}
          />
        )}
        {editing && (
          <EditorDrawer
            key={`edit-${editing.id}`}
            vendor={editing}
            onClose={closeDrawer}
            onSaved={(persisted) => {
              setDrawer(null);
              notify(
                persisted
                  ? { message: `Galeri vendor ${editing.vendorNumber} disimpan.`, tone: "ok" }
                  : { message: `Galeri disimpan.${FULL_STORAGE}`, tone: "warn" },
              );
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className={`vd-toast${toast.tone === "warn" ? " warn" : ""}`}
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            <p>{toast.message}</p>
            {toast.path && (
              <div className="vd-toast-actions">
                <Link href={toast.path} target="_blank" className="vd-btn vd-btn-light">
                  Buka Halaman {toast.path} <ArrowUpRight aria-hidden />
                </Link>
                <button
                  className="vd-btn"
                  onClick={async () => {
                    const ok = await copyText(absoluteUrl(toast.path!));
                    notify({ message: ok ? "Link disalin." : "Browser memblokir penyalinan.", tone: ok ? "ok" : "warn" });
                  }}
                >
                  <Copy aria-hidden /> Salin Link
                </button>
              </div>
            )}
            <button className="vd-toast-close" aria-label="Tutup notifikasi" onClick={() => setToast(null)}>
              <X aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────── Drawer dasar ───────────── */

function Drawer({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <motion.div className="vd-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className="vd-overlay" onClick={onClose} />
      <motion.aside
        className="vd-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
      >
        <header className="vd-drawer-head">
          <h2>{title}</h2>
          <button aria-label="Tutup panel" onClick={onClose}><X aria-hidden /></button>
        </header>
        <div className="vd-drawer-body">{children}</div>
        <footer className="vd-drawer-foot">{footer}</footer>
      </motion.aside>
    </motion.div>
  );
}

/* ───────────── Pendaftaran vendor ───────────── */

type Pending = { id: string; preview: string; data?: string; failed?: boolean };

function usePending(single: boolean) {
  const [items, setItems] = useState<Pending[]>([]);
  const urls = useRef<string[]>([]);

  useEffect(() => {
    const list = urls.current;
    return () => list.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const add = (files: FileList | null) => {
    if (!files) return;
    let picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (single) picked = picked.slice(0, 1);
    const fresh = picked.map((file) => {
      const preview = URL.createObjectURL(file); // preview instan
      urls.current.push(preview);
      return { file, item: { id: uid(), preview } as Pending };
    });
    setItems((prev) => (single ? fresh.map((f) => f.item) : [...prev, ...fresh.map((f) => f.item)]));
    fresh.forEach(({ file, item }) => {
      fileToDataUrl(file)
        .then((data) => setItems((p) => p.map((i) => (i.id === item.id ? { ...i, data } : i))))
        .catch(() => setItems((p) => p.map((i) => (i.id === item.id ? { ...i, failed: true } : i))));
    });
  };

  const remove = (id: string) => setItems((p) => p.filter((i) => i.id !== id));
  return { items, add, remove };
}

function RegisterDrawer({
  vendors,
  onClose,
  onCreated,
}: {
  vendors: Vendor[];
  onClose: () => void;
  onCreated: (r: { vendor: Vendor; persisted: boolean }) => void;
}) {
  const nextNumber = useMemo(() => getNextVendorNumber(vendors), [vendors]);
  const path = `/vendor/${nextNumber}`;

  const [name, setName] = useState("");
  const [category, setCategory] = useState<VendorCategory>("Wedding");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [theme, setTheme] = useState<GalleryTheme>("masonry");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const cover = usePending(true);
  const photos = usePending(false);

  const all = [...cover.items, ...photos.items];
  const processing = all.some((i) => !i.data && !i.failed);
  const failedCount = all.filter((i) => i.failed).length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Nama studio wajib diisi.");
      return;
    }
    onCreated(
      addVendor({
        name,
        category,
        city,
        bio,
        whatsapp,
        theme,
        cover: cover.items[0]?.data ?? "",
        photos: photos.items
          .filter((i) => i.data)
          .map((i) => ({ id: uid(), src: i.data as string, caption: "", album: "Utama" })),
      }),
    );
  }

  return (
    <Drawer
      title="Daftarkan Vendor Baru"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="vd-btn" onClick={onClose}>Batal</button>
          <button type="submit" form="vendor-register" className="vd-primary" disabled={processing}>
            {processing ? "Memproses foto…" : "Simpan & Buat Halaman"}
          </button>
        </>
      }
    >
      <div className="vd-urlbadge">
        <div>
          <small>Halaman otomatis akan dibuat di:</small>
          <code>{path}</code>
        </div>
        <span className="vd-urlnum">#{pad(nextNumber)}</span>
        <button
          type="button"
          aria-label="Salin alamat halaman"
          onClick={async () => {
            setCopied(await copyText(absoluteUrl(path)));
            setTimeout(() => setCopied(false), 1800);
          }}
        >
          {copied ? "Tersalin" : <Copy aria-hidden />}
        </button>
      </div>

      <form id="vendor-register" onSubmit={submit} className="vd-form">
        <div className="vd-field">
          <label htmlFor="vn-name">Nama studio / vendor</label>
          <input id="vn-name" autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "vn-err" : undefined} />
          {error && <p id="vn-err" className="vd-error">{error}</p>}
        </div>

        <div className="vd-row">
          <div className="vd-field">
            <label htmlFor="vn-cat">Kategori</label>
            <select id="vn-cat" value={category} onChange={(e) => setCategory(e.target.value as VendorCategory)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="vd-field">
            <label htmlFor="vn-city">Kota</label>
            <input id="vn-city" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>

        <div className="vd-field">
          <label htmlFor="vn-bio">Bio singkat</label>
          <textarea id="vn-bio" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={240} />
        </div>

        <div className="vd-field">
          <label htmlFor="vn-wa">WhatsApp (opsional, untuk tombol booking)</label>
          <input id="vn-wa" inputMode="tel" placeholder="0812xxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </div>

        <fieldset className="vd-field vd-themes">
          <legend>Tema galeri</legend>
          <div>
            {THEMES.map((t) => (
              <button type="button" key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                <strong>{t.label}</strong>
                <span>{t.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="vd-field">
          <span className="vd-label">Foto sampul</span>
          <div className="vd-tiles">
            {cover.items.map((i) => (
              <Tile key={i.id} item={i} onRemove={() => cover.remove(i.id)} />
            ))}
            {cover.items.length === 0 && <AddTile label="Pilih sampul" onFiles={cover.add} />}
          </div>
        </div>

        <div className="vd-field">
          <span className="vd-label">Foto awal (boleh lebih dari satu)</span>
          <div className="vd-tiles">
            {photos.items.map((i) => (
              <Tile key={i.id} item={i} onRemove={() => photos.remove(i.id)} />
            ))}
            <AddTile label="Tambah foto" multiple onFiles={photos.add} />
          </div>
          {failedCount > 0 && <p className="vd-error">{failedCount} file gagal dibaca. Pastikan formatnya gambar (JPG, PNG, WebP).</p>}
        </div>
      </form>
    </Drawer>
  );
}

function AddTile({ label, multiple, onFiles }: { label: string; multiple?: boolean; onFiles: (f: FileList | null) => void }) {
  return (
    <label className="vd-tile vd-tile-add">
      <ImagePlus aria-hidden />
      <span>{label}</span>
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function Tile({ item, onRemove }: { item: Pending; onRemove: () => void }) {
  return (
    <div className={`vd-tile${item.failed ? " failed" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.preview} alt="" />
      {!item.data && !item.failed && <span className="vd-tile-state">Memproses…</span>}
      {item.failed && <span className="vd-tile-state">Gagal</span>}
      <button type="button" aria-label="Hapus foto" onClick={onRemove}><X aria-hidden /></button>
    </div>
  );
}

/* ───────────── Editor galeri ───────────── */

function EditorDrawer({
  vendor,
  onClose,
  onSaved,
}: {
  vendor: Vendor;
  onClose: () => void;
  onSaved: (persisted: boolean) => void;
}) {
  const [theme, setTheme] = useState(vendor.theme);
  const [cover, setCover] = useState(vendor.cover);
  const [photos, setPhotos] = useState(vendor.photos);
  const [busy, setBusy] = useState(0);
  const [failed, setFailed] = useState(0);

  function readFiles(files: FileList | null, onData: (data: string) => void) {
    if (!files) return;
    Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .forEach(async (f) => {
        setBusy((b) => b + 1);
        try {
          onData(await fileToDataUrl(f));
        } catch {
          setFailed((n) => n + 1);
        } finally {
          setBusy((b) => b - 1);
        }
      });
  }

  const patchPhoto = (id: string, patch: Partial<Vendor["photos"][number]>) =>
    setPhotos((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <Drawer
      title={`Edit Galeri ${vendor.vendorNumber}: ${vendor.name}`}
      onClose={onClose}
      footer={
        <>
          <button className="vd-btn" onClick={onClose}>Batal</button>
          <button
            className="vd-primary"
            disabled={busy > 0}
            onClick={() => onSaved(updateVendor(vendor.id, { theme, cover, photos }))}
          >
            {busy > 0 ? "Memproses foto…" : "Simpan Galeri"}
          </button>
        </>
      }
    >
      <div className="vd-field">
        <span className="vd-label">Foto sampul</span>
        <div className="vd-cover-edit">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="Sampul saat ini" />
          ) : (
            <div className="vc-placeholder"><ImageIcon aria-hidden /></div>
          )}
          <label className="vd-btn">
            Ganti sampul
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                readFiles(e.target.files, setCover);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <fieldset className="vd-field vd-themes">
        <legend>Tema galeri</legend>
        <div>
          {THEMES.map((t) => (
            <button type="button" key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
              <strong>{t.label}</strong>
              <span>{t.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="vd-field">
        <span className="vd-label">Foto ({photos.length})</span>
        <p className="vd-hint">Isi nama album yang sama untuk mengelompokkan foto. Filter album muncul di halaman publik jika ada lebih dari satu album.</p>
        <ul className="vd-photolist">
          {photos.map((p) => (
            <li key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt="" />
              <div>
                <input aria-label="Keterangan foto" placeholder="Keterangan" value={p.caption} onChange={(e) => patchPhoto(p.id, { caption: e.target.value })} />
                <input aria-label="Album" placeholder="Album" value={p.album} onChange={(e) => patchPhoto(p.id, { album: e.target.value })} />
                <div>
                  <button type="button" onClick={() => setCover(p.src)} disabled={cover === p.src}>
                    {cover === p.src ? "Sampul saat ini" : "Jadikan sampul"}
                  </button>
                </div>
              </div>
              <button type="button" aria-label="Hapus foto" className="vd-del" onClick={() => setPhotos((x) => x.filter((y) => y.id !== p.id))}>
                <Trash2 aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <div className="vd-tiles">
          <AddTile
            label="Tambah foto"
            multiple
            onFiles={(files) =>
              readFiles(files, (data) => setPhotos((p) => [...p, { id: uid(), src: data, caption: "", album: "Utama" }]))
            }
          />
        </div>
        {failed > 0 && <p className="vd-error">{failed} file gagal dibaca. Pastikan formatnya gambar.</p>}
      </div>
    </Drawer>
  );
}
