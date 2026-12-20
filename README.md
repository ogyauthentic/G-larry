# G-larry Photography Platform

G-larry is a premium, cinematic photography portfolio platform for independent photographers. It combines an editorial public gallery, personal photographer portfolios, a fullscreen photo viewer, and a premium creative management dashboard.

## Features

- Cinematic dark editorial landing page
- Featured photographers and curated collections
- Personal photographer portfolio pages
- Responsive fullscreen image viewer
- Keyboard navigation for the photo viewer
- Photographer dashboard with analytics and recent uploads
- Mobile-responsive layouts
- Smooth Framer Motion interactions

## Main Pages

- `/` — Public platform landing page
- `/gallery/alex-voss` — Personal photographer portfolio
- `/dashboard` — Photographer dashboard (tab **Vendors**: Vendor Directory & Gallery Hub)
- `/vendor/1`, `/vendor/2`, `/vendor/3`, ... — Halaman publik vendor, dibuat otomatis saat vendor didaftarkan (juga menerima `/vendor/vendor-1`)

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind-inspired custom CSS
- Framer Motion
- Lucide React

## Getting Started

### Requirements

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
app/
  dashboard/
    page.tsx
    vendor-admin.tsx
  vendor/
    [id]/
      page.tsx
  vendor.css
  gallery/
    [slug]/
      page.tsx
  globals.css
  layout.tsx
  page.tsx
lib/
  vendor-store.ts
```

## Roadmap

- Supabase authentication and database integration
- Secure image storage and uploads
- Dynamic photographer profiles and unique gallery URLs
- Album and portfolio management
- Analytics persistence
- Admin dashboard
- Role-based access control

## License

Private project.
