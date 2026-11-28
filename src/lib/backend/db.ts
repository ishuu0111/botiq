import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type {
  DesignItem,
  ShopDatabase,
  CustomInquiry,
  CallBooking,
  SiteConfig,
} from "./types";

// On Vercel/serverless, process.cwd() (/var/task) is read-only; use os.tmpdir() (/tmp)
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "sonia-botiq-data")
  : path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "sonia-botiq-db.json");

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroBadge: "Trusted by 500+ Families in Vizianagaram",
  heroTitlePrefix: "Stunning",
  heroTitleHighlight: "Maggam",
  heroTitleSuffix: "& Computer Work That Turns Heads.",
  heroSubtitle:
    "Blouse stitching, bridal embroidery, langa vonis, frocks, kurtis & men's shirts — all crafted with love in Vizianagaram.",
  announcementBanner: "",
  shopTiming: "Every day, 10:00 AM to 8:30 PM",
  whatsappNumber: "7989056532",
  updatedAt: "2026-11-28T00:00:00Z",
};

const SEED_DESIGNS: DesignItem[] = [
  {
    id: "des-101",
    code: "SB-CW-01",
    title: "Royal Peacock Back-Neck Computer Work",
    category: "Computer Work",
    workPlacement: "Back Neck",
    priceMin: 950,
    priceMax: 1450,
    turnaroundDays: 3,
    fabricRecommended: "Pattu Silk / Raw Silk",
    simpleNote: "Neat peacock feathers on both sides of the back neck with fine gold zari thread.",
    accentColor: "#D4AF37",
    silkColor: "#144535",
    motifStyle: "peacock",
    isTrending: true,
    createdAt: "2026-11-01T10:00:00Z",
  },
  {
    id: "des-102",
    code: "SB-CW-02",
    title: "Temple Kalash Bridal Computer Embroidery",
    category: "Computer Work",
    workPlacement: "Bridal Heavy",
    priceMin: 1800,
    priceMax: 2600,
    turnaroundDays: 4,
    fabricRecommended: "Kanchipuram / Banarasi Silk",
    simpleNote: "Full bridal back neck + elbow sleeve border with temple kalash and small stone highlights.",
    accentColor: "#E6CA65",
    silkColor: "#611728",
    motifStyle: "temple",
    isTrending: true,
    createdAt: "2026-11-02T10:00:00Z",
  },
  {
    id: "des-103",
    code: "SB-CW-03",
    title: "Lotus Vine Simple Everyday Computer Work",
    category: "Computer Work",
    workPlacement: "Front & Back",
    priceMin: 650,
    priceMax: 900,
    turnaroundDays: 2,
    fabricRecommended: "Cotton Silk / Tissue",
    simpleNote: "Budget-friendly neat floral vine for daily sarees, office wear, and simple functions.",
    accentColor: "#D4AF37",
    silkColor: "#1D3C45",
    motifStyle: "floral",
    isTrending: true,
    createdAt: "2026-11-03T10:00:00Z",
  },
  {
    id: "des-104",
    code: "SB-CW-04",
    title: "Full Sleeve Butta & Cut-Work Border",
    category: "Computer Work",
    workPlacement: "Full Sleeves",
    priceMin: 1100,
    priceMax: 1650,
    turnaroundDays: 3,
    fabricRecommended: "Raw Silk / Velvet",
    simpleNote: "Clean cut-work scallop edge on sleeves with matching small buttas all over.",
    accentColor: "#E6CA65",
    silkColor: "#2C1D3A",
    motifStyle: "geometric",
    isTrending: false,
    createdAt: "2026-11-04T10:00:00Z",
  },
  {
    id: "des-105",
    code: "SB-MG-01",
    title: "Bridal Zardozi & Pearl Hand Maggam Blouse",
    category: "Maggam Work",
    workPlacement: "Bridal Heavy",
    priceMin: 3500,
    priceMax: 6500,
    turnaroundDays: 7,
    fabricRecommended: "Pure Raw Silk",
    simpleNote: "Hand-stitched zardozi, sugar beads, and pearl drops made by our master maggam artisans.",
    accentColor: "#F2D16B",
    silkColor: "#5C1322",
    motifStyle: "peacock",
    isTrending: true,
    createdAt: "2026-11-05T10:00:00Z",
  },
  {
    id: "des-106",
    code: "SB-MG-02",
    title: "Aari Thread & Mirror Work Festive Blouse",
    category: "Maggam Work",
    workPlacement: "Back Neck",
    priceMin: 1800,
    priceMax: 2800,
    turnaroundDays: 5,
    fabricRecommended: "Silk / Georgette",
    simpleNote: "Lightweight hand maggam with real mirrors and resham thread matching your saree border.",
    accentColor: "#D4AF37",
    silkColor: "#0F3D31",
    motifStyle: "floral",
    isTrending: false,
    createdAt: "2026-11-06T10:00:00Z",
  },
  {
    id: "des-107",
    code: "SB-BL-01",
    title: "Princess Cut Boat Neck & Potli Button Blouse",
    category: "Blouse Stitching",
    workPlacement: "Tailored Fit",
    priceMin: 550,
    priceMax: 850,
    turnaroundDays: 2,
    fabricRecommended: "Any Saree Blouse Piece",
    simpleNote: "Perfect custom measurement stitching with cotton lining, piping, and handcrafted potli buttons.",
    accentColor: "#D4AF37",
    silkColor: "#1B332A",
    motifStyle: "classic",
    isTrending: true,
    createdAt: "2026-11-07T10:00:00Z",
  },
  {
    id: "des-108",
    code: "SB-LV-01",
    title: "Traditional Half-Saree (Langa Voni) Complete Set",
    category: "Langa Voni",
    workPlacement: "Front & Back",
    priceMin: 1600,
    priceMax: 2900,
    turnaroundDays: 5,
    fabricRecommended: "Pattu / Organza / Tissue",
    simpleNote: "Full flared skirt with can-can option + matching designer stitched blouse with tassels.",
    accentColor: "#E6CA65",
    silkColor: "#6B2437",
    motifStyle: "temple",
    isTrending: true,
    createdAt: "2026-11-08T10:00:00Z",
  },
  {
    id: "des-109",
    code: "SB-FR-01",
    title: "Long Silk Gown / Party Frock Stitching",
    category: "Frocks & Gowns",
    workPlacement: "Tailored Fit",
    priceMin: 1200,
    priceMax: 2200,
    turnaroundDays: 4,
    fabricRecommended: "Saree Conversion / Silk / Georgette",
    simpleNote: "Turn your old pattu saree or fresh dress material into a neat, comfortable long frock.",
    accentColor: "#D4AF37",
    silkColor: "#1D2C44",
    motifStyle: "floral",
    isTrending: false,
    createdAt: "2026-11-09T10:00:00Z",
  },
  {
    id: "des-110",
    code: "SB-MT-01",
    title: "Material Top / Kurti Stitching with Neck Work",
    category: "Material Tops",
    workPlacement: "Front & Back",
    priceMin: 500,
    priceMax: 950,
    turnaroundDays: 2,
    fabricRecommended: "Cotton / Chanderi / Linen",
    simpleNote: "Clean fitting kurti or salwar top stitching with optional computer work on the front placket.",
    accentColor: "#D4AF37",
    silkColor: "#263B32",
    motifStyle: "geometric",
    isTrending: false,
    createdAt: "2026-11-10T10:00:00Z",
  },
  {
    id: "des-111",
    code: "SB-MN-01",
    title: "Men's Custom Fit Formal Shirt & Festive Kurta",
    category: "Men's Shirts & Kurtas",
    workPlacement: "Tailored Fit",
    priceMin: 450,
    priceMax: 1100,
    turnaroundDays: 3,
    fabricRecommended: "Linen / Cotton / Raw Silk",
    simpleNote: "Sharp collar & cuff finishing for men's shirts, plus optional collar embroidery for wedding kurtas.",
    accentColor: "#D4AF37",
    silkColor: "#1B2838",
    motifStyle: "classic",
    isTrending: false,
    createdAt: "2026-11-11T10:00:00Z",
  },
];

const SEED_INQUIRIES: CustomInquiry[] = [
  {
    id: "inq-demo-1",
    trackingCode: "SB-1001",
    customerName: "Lakshmi Devi",
    customerPhone: "9848012345",
    garmentType: "Maggam Work",
    needByDate: "2026-12-10",
    customerNotes: "Want this exact peacock back neck for my sister's wedding saree.",
    imageUrl: "",
    status: "CAN_MAKE",
    quotedPrice: "₹2,400 (including stitching)",
    estimatedDays: 5,
    ownerReply: "Yes, we can stitch this exact design! Please bring your blouse piece to the shop or book a call.",
    createdAt: "2026-11-26T09:30:00Z",
    updatedAt: "2026-11-26T11:00:00Z",
  },
];

const SEED_BOOKINGS: CallBooking[] = [];

function createInitialDb(): ShopDatabase {
  return {
    designs: SEED_DESIGNS,
    inquiries: SEED_INQUIRIES,
    bookings: SEED_BOOKINGS,
    siteConfig: DEFAULT_SITE_CONFIG,
    otpChallenges: [],
    activeSessions: [],
    securityLogs: [],
  };
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(createInitialDb(), null, 2), "utf-8");
  }
}

export function readDatabase(): ShopDatabase {
  ensureDbFile();
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  const parsed = JSON.parse(raw) as Partial<ShopDatabase>;
  return {
    designs: parsed.designs ?? SEED_DESIGNS,
    inquiries: parsed.inquiries ?? SEED_INQUIRIES,
    bookings: parsed.bookings ?? SEED_BOOKINGS,
    siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig ?? {}) },
    adminAccount: parsed.adminAccount,
    otpChallenges: parsed.otpChallenges ?? [],
    activeSessions: parsed.activeSessions ?? [],
    securityLogs: parsed.securityLogs ?? [],
  };
}

export function writeDatabase(db: ShopDatabase): void {
  ensureDbFile();
  const tempFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tempFile, DB_FILE);
}
