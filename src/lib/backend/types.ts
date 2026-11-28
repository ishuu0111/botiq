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
  status: "BOOKED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

export interface ShopDatabase {
  designs: DesignItem[];
  inquiries: CustomInquiry[];
  bookings: CallBooking[];
}
