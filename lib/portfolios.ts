/* Curated editorial preview portfolios.
   Alex Voss is based on the original demo profile; the additional entries are
   labelled editorial previews. Published studio accounts use the vendor store. */

const img = (id: string, width = 1800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=88`;

export type WorkShape = "tall" | "wide";

export type PortfolioWork = {
  title: string;
  category: string;
  year: string;
  image: string;
  shape: WorkShape;
};

export type Portfolio = {
  slug: string;
  name: string;
  location: string;
  discipline: string;
  statement: string;
  hero: string;
  portrait: string;
  bio: string;
  works: PortfolioWork[];
  email?: string;
  previewOnly?: boolean;
};

export const PORTFOLIOS: Portfolio[] = [
  {
    slug: "alex-voss",
    name: "Alex Voss",
    location: "Berlin / Germany",
    discipline: "Portrait · Documentary · Fashion",
    statement: "Capturing the space between people.",
    hero: img("1534528741775-53994a69daeb", 2200),
    portrait: img("1506794778202-cad84cf45f1d", 1000),
    bio: "Alex Voss is a Berlin-based photographer working across portraiture, documentary, and fashion. His practice explores the quiet tension between intimacy and distance.",
    previewOnly: true,
    email: "studio@alexvoss.com",
    works: [
      { title: "Silent Body", category: "Portrait", year: "2025", image: img("1534528741775-53994a69daeb"), shape: "tall" },
      { title: "Red Earth", category: "Documentary", year: "2024", image: img("1500530855697-b586d89ba3ee"), shape: "wide" },
      { title: "After Hours", category: "Street", year: "2025", image: img("1519608487953-e999c86e7455"), shape: "wide" },
      { title: "Soft Geometry", category: "Fashion", year: "2024", image: img("1483985988355-763728e1935b"), shape: "tall" },
      { title: "Inheritance", category: "Portrait", year: "2025", image: img("1500648767791-00dcc994a43e"), shape: "wide" },
    ],
  },
  {
    slug: "mara-voss",
    name: "Mara Voss",
    location: "Berlin / Germany",
    discipline: "Fashion · Portrait",
    statement: "Studies of presence, posture, and light.",
    hero: img("1524504388940-b1c1722653e1", 2200),
    portrait: img("1534528741775-53994a69daeb", 1000),
    bio: "An editorial preview of a fashion and portrait practice built around natural light and restrained composition.",
    previewOnly: true,
    works: [
      { title: "Studio Light", category: "Fashion", year: "2025", image: img("1524504388940-b1c1722653e1"), shape: "tall" },
      { title: "Held Gesture", category: "Portrait", year: "2025", image: img("1534528741775-53994a69daeb"), shape: "wide" },
      { title: "Quiet Frame", category: "Portrait", year: "2024", image: img("1483985988355-763728e1935b"), shape: "wide" },
    ],
  },
  {
    slug: "kenji-arata",
    name: "Kenji Arata",
    location: "Tokyo / Japan",
    discipline: "Street · Documentary",
    statement: "City edges, recorded after dark.",
    hero: img("1519501025264-65ba15a82390", 2200),
    portrait: img("1500648767791-00dcc994a43e", 1000),
    bio: "An editorial preview of a documentary practice focused on the rhythm of cities and the people moving through them.",
    previewOnly: true,
    works: [
      { title: "Night Transit", category: "Street", year: "2025", image: img("1519501025264-65ba15a82390"), shape: "wide" },
      { title: "After Rain", category: "Documentary", year: "2025", image: img("1516035069371-29a1b244cc32"), shape: "tall" },
      { title: "Last Train", category: "Street", year: "2024", image: img("1519608487953-e999c86e7455"), shape: "wide" },
    ],
  },
  {
    slug: "nora-leclerc",
    name: "Nora Leclerc",
    location: "Paris / France",
    discipline: "Architecture · Space",
    statement: "Buildings as quiet evidence of time.",
    hero: img("1511818966892-d7d671e672a2", 2200),
    portrait: img("1483985988355-763728e1935b", 1000),
    bio: "An editorial preview of an architectural practice concerned with form, repetition, and the spaces between structures.",
    previewOnly: true,
    works: [
      { title: "Facade, Morning", category: "Architecture", year: "2025", image: img("1511818966892-d7d671e672a2"), shape: "tall" },
      { title: "Concrete Poem", category: "Architecture", year: "2024", image: img("1519608487953-e999c86e7455"), shape: "wide" },
      { title: "Open Ground", category: "Landscape", year: "2024", image: img("1500530855697-b586d89ba3ee"), shape: "wide" },
    ],
  },
];

export function getPortfolio(slug: string): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio.slug === slug);
}
