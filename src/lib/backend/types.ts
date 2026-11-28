export type ServiceCategory =
  | "Blouse Stitching"
  | "Maggam Work"
  | "Computer Work"
  | "Langa Voni"
  | "Frocks & Gowns"
  | "Material Tops"
  | "Men's Shirts & Kurtas";

export type WorkPlacement =
  | "Back Neck"
  | "Front & Back"
  | "Full Sleeves"
  | "Bridal Heavy"
  | "All-Over Buttas"
  | "Tailored Fit";

export interface DesignItem {
  id: string;
  code: string;
  title: string;
  category: ServiceCategory;
  workPlacement: WorkPlacement;
  priceMin: number;
  priceMax: number;
  turnaroundDays: number;
  fabricRecommended: string;
  simpleNote: string;
  accentColor: string;
  silkColor: string;
  motifStyle: "peacock" | "floral" | "temple" | "geometric" | "classic";
  imageUrl?: string;
  isTrending: boolean;
  createdAt: string;
}

export type InquiryStatus = "PENDING" | "CAN_MAKE" | "NEED_TO_TALK" | "NOT_POSSIBLE";

export interface CustomInquiry {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  garmentType: ServiceCategory;
  needByDate: string;
  customerNotes: string;
  imageUrl: string;
  status: InquiryStatus;
  quotedPrice?: string;
  estimatedDays?: number;
  ownerReply?: string;
  createdAt: string;
  updatedAt: string;
}

export type CallType = "Phone Call" | "WhatsApp Video Call" | "Shop Visit (Vizianagaram)";

export interface CallBooking {
  id: string;
  bookingCode: string;
  customerName: string;
  customerPhone: string;
  serviceInterest: string;
  preferredDate: string;
  preferredSlot: string;
  callType: CallType;
  notes: string;
  adminReply?: string;
  status: "BOOKED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

export interface SiteConfig {
  heroBadge: string;
  heroTitlePrefix: string;
  heroTitleHighlight: string;
  heroTitleSuffix: string;
  heroSubtitle: string;
  announcementBanner: string;
  shopTiming: string;
  whatsappNumber: string;
  updatedAt: string;
}

export interface AdminAccount {
  email: string;
  phone: string;
  registeredAt: string;
  lastLoginAt?: string;
}

export interface OtpChallenge {
  id: string;
  email: string;
  phone: string;
  otpHash: string;
  salt: string;
  expiresAt: number;
  attempts: number;
  lockedUntil?: number;
  createdAt: number;
}

export interface ActiveSession {
  jti: string;
  email: string;
  phone: string;
  expiresAt: number;
  createdAt: number;
}

export interface SecurityLog {
  id: string;
  event:
    | "OTP_REQUESTED"
    | "OTP_SENT"
    | "OTP_FAILED"
    | "LOGIN_SUCCESS"
    | "LOGOUT"
    | "UNAUTHORIZED_ACCESS"
    | "ADMIN_ACTION";
  detail: string;
  ip: string;
  timestamp: string;
}

export interface ShopDatabase {
  designs: DesignItem[];
  inquiries: CustomInquiry[];
  bookings: CallBooking[];
  siteConfig: SiteConfig;
  adminAccount?: AdminAccount;
  otpChallenges: OtpChallenge[];
  activeSessions: ActiveSession[];
  securityLogs: SecurityLog[];
}
