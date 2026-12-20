import { useSyncExternalStore } from "react";

/* ───────────── Types ───────────── */

export type VendorCategory = "Wedding" | "Portrait" | "Commercial" | "Videography";
export type GalleryTheme = "masonry" | "cinematic" | "filmstrip";
export type VendorStatus = "live" | "draft";

export const CATEGORIES: VendorCategory[] = ["Wedding", "Portrait", "Commercial", "Videography"];

export const THEMES: { id: GalleryTheme; label: string; hint: string }[] = [
  { id: "masonry", label: "Editorial Masonry", hint: "Kolom mengalir, rasio asli foto" },
  { id: "cinematic", label: "Cinematic 3-Column", hint: "Grid 3 kolom bergaya layar lebar" },
  { id: "filmstrip", label: "Filmstrip", hint: "Satu baris horizontal, geser ke samping" },
];

export interface VendorPhoto {
  id: string;
  src: string;
  caption: string;
  album: string;
}

export interface Vendor {
  /** Nomor urut otomatis: 1, 2, 3, 4, ... */
  id: number;
  /** "vendor-1", "vendor-2", ... (juga dikenali oleh /vendor/[id]) */
  slug: string;
  /** "01", "02", ... untuk badge editorial */
  vendorNumber: string;
  name: string;
  category: VendorCategory;
  city: string;
  bio: string;
  /** Hanya digit, format internasional (62...). Boleh kosong. */
  whatsapp: string;
  theme: GalleryTheme;
  status: VendorStatus;
  cover: string;
  photos: VendorPhoto[];
  createdAt: string;
}

export interface NewVendorInput {
  name: string;
  category: VendorCategory;
  city: string;
  bio: string;
  whatsapp: string;
  theme: GalleryTheme;
  cover: string;
  photos: VendorPhoto[];
}

/* ───────────── Helpers ───────────── */

export const pad = (n: number) => String(n).padStart(2, "0");
export const vendorPath = (v: Pick<Vendor, "id">) => `/vendor/${v.id}`;
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Nomor berikutnya = nomor tertinggi + 1, sehingga tidak pernah bentrok walau ada yang dihapus. */
export function getNextVendorNumber(vendors: Vendor[]): number {
  return vendors.reduce((max, v) => Math.max(max, v.id), 0) + 1;
}

/** Menerima "5", "05", "vendor-5", atau slug apa pun yang berakhir dengan nomor. */
export function findVendor(vendors: Vendor[], param: string): Vendor | undefined {
  const decoded = decodeURIComponent(param).trim().toLowerCase();
  const match = decoded.match(/^(?:vendor-)?0*(\d+)$/);
  if (match) return vendors.find((v) => v.id === Number(match[1]));
  return vendors.find((v) => v.slug === decoded);
}

export function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
}

/* ───────────── Seed data (vendor 1 – 4) ───────────── */

const img = (id: string, w = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=85`;

type Shot = [photoId: string, caption: string, album: string];

function seed(o: {
  id: number;
  name: string;
  category: VendorCategory;
  city: string;
  bio: string;
  theme: GalleryTheme;
  shots: Shot[];
}): Vendor {
  return {
    id: o.id,
    slug: `vendor-${o.id}`,
    vendorNumber: pad(o.id),
    name: o.name,
    category: o.category,
    city: o.city,
    bio: o.bio,
    // Nomor contoh. Ganti dengan nomor asli vendor.
    whatsapp: "6281234567890",
    theme: o.theme,
    status: "live",
    cover: img(o.shots[0][0], 2000),
    photos: o.shots.map(([pid, caption, album], i) => ({
      id: `seed-${o.id}-${i}`,
      src: img(pid),
      caption,
      album,
    })),
    createdAt: `2026-01-0${o.id}T00:00:00.000Z`,
  };
}

export const SEED_VENDORS: Vendor[] = [
  seed({
    id: 1,
    name: "Lumière Wedding Co.",
    category: "Wedding",
    city: "Semarang",
    bio: "Dokumentasi pernikahan yang tenang dan jujur. Kami merekam jeda di antara momen besar.",
    theme: "masonry",
    shots: [
      ["1519741497674-611481863552", "Janji di sore hari", "Akad"],
      ["1511285560929-80b456fea0bc", "Cincin dan tangan", "Akad"],
      ["1606216794074-735e91aa2c92", "Berjalan bersama", "Resepsi"],
      ["1524504388940-b1c1722653e1", "Sebelum prosesi", "Resepsi"],
    ],
  }),
  seed({
    id: 2,
    name: "Studio Senja",
    category: "Portrait",
    city: "Yogyakarta",
    bio: "Potret personal dengan cahaya alami. Cocok untuk profil, keluarga, dan karya kreatif.",
    theme: "cinematic",
    shots: [
      ["1534528741775-53994a69daeb", "Silent Body", "Studio"],
      ["1500648767791-00dcc994a43e", "Inheritance", "Studio"],
      ["1506794778202-cad84cf45f1d", "Tanpa judul", "Outdoor"],
      ["1483985988355-763728e1935b", "Soft Geometry", "Outdoor"],
      ["1524504388940-b1c1722653e1", "Jeda", "Studio"],
    ],
  }),
  seed({
    id: 3,
    name: "Garis & Bidang",
    category: "Commercial",
    city: "Jakarta",
    bio: "Fotografi produk dan arsitektur untuk merek yang ingin tampil rapi dan tegas.",
    theme: "masonry",
    shots: [
      ["1511818966892-d7d671e672a2", "Fasad pagi", "Arsitektur"],
      ["1483985988355-763728e1935b", "Katalog musim ini", "Produk"],
      ["1519608487953-e999c86e7455", "Lobi malam", "Arsitektur"],
      ["1500530855697-b586d89ba3ee", "Lanskap proyek", "Arsitektur"],
    ],
  }),
  seed({
    id: 4,
    name: "Kinema Frame",
    category: "Videography",
    city: "Bandung",
    bio: "Film pendek, video acara, dan iklan. Semua dengan bahasa gambar sinematik.",
    theme: "filmstrip",
    shots: [
      ["1516035069371-29a1b244cc32", "Frame 1, opening", "Cuplikan"],
      ["1519501025264-65ba15a82390", "Kota setelah hujan", "Cuplikan"],
      ["1519608487953-e999c86e7455", "Malam di lampu merah", "Cuplikan"],
      ["1500530855697-b586d89ba3ee", "Golden hour", "Cuplikan"],
    ],
  }),
];

/* ───────────── Store (in-memory cache + localStorage) ───────────── */

const KEY = "glarry:vendors:v1";
let cache: Vendor[] | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

function read(): Vendor[] {
  if (cache) return cache;
  let next = SEED_VENDORS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) next = parsed as Vendor[];
    }
  } catch {
    /* storage tidak tersedia atau data rusak: pakai data awal */
  }
  cache = next;
  return next;
}

/** Mengembalikan false jika browser menolak menyimpan (mis. kuota penuh). Data tetap ada di memori sesi ini. */
function commit(next: Vendor[]): boolean {
  cache = next;
  let persisted = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    persisted = false;
  }
  emit();
  return persisted;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeNoop = () => () => {};

/** `ready` bernilai false saat render server dan hidrasi, agar halaman tidak salah menampilkan "tidak ditemukan". */
export function useVendors() {
  const vendors = useSyncExternalStore(subscribe, read, () => SEED_VENDORS);
  const ready = useSyncExternalStore(subscribeNoop, () => true, () => false);
  return { vendors, ready };
}

export function addVendor(input: NewVendorInput): { vendor: Vendor; persisted: boolean } {
  const list = read();
  const id = getNextVendorNumber(list);
  const vendor: Vendor = {
    id,
    slug: `vendor-${id}`,
    vendorNumber: pad(id),
    name: input.name.trim(),
    category: input.category,
    city: input.city.trim(),
    bio: input.bio.trim(),
    whatsapp: normalizeWhatsapp(input.whatsapp),
    theme: input.theme,
    status: "live",
    cover: input.cover || input.photos[0]?.src || "",
    photos: input.photos,
    createdAt: new Date().toISOString(),
  };
  const persisted = commit([...list, vendor]);
  return { vendor, persisted };
}

export function updateVendor(id: number, patch: Partial<Omit<Vendor, "id" | "slug" | "vendorNumber">>): boolean {
  return commit(read().map((v) => (v.id === id ? { ...v, ...patch } : v)));
}

/** Kompres foto ke JPEG maks 1400px supaya muat di localStorage. */
export async function fileToDataUrl(file: File, maxEdge = 1400, quality = 0.78): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gambar tidak bisa dibaca"));
      el.src = url;
    });
    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}
