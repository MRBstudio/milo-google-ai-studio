export type DropStatus = 'SCHEDULED' | 'LIVE' | 'PAUSED' | 'SOLD_OUT' | 'CLOSED';

export type ReservationStatus =
  | 'RESERVED'
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'UNPAID'
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export type KitchenStatus = 'WAITING' | 'PREPARING' | 'READY' | 'COLLECTED';

export type UserRole = 'OWNER' | 'MANAGER' | 'STAFF' | 'GUEST';

export type Language = 'en' | 'fa';

export interface IngredientProvenance {
  ingredient_en: string;
  ingredient_fa: string;
  origin_en: string;
  origin_fa: string;
  notes_en: string;
  notes_fa: string;
}

export interface MenuItem {
  id: string;
  slug: string;
  title_en: string;
  title_fa: string;
  subtitle_en: string;
  subtitle_fa: string;
  story_en: string;
  story_fa: string;
  priceToman: number;
  allergens: string[];
  dietary: string[];
  provenance: IngredientProvenance[];
  imageUrl: string;
  badge?: string;
  isAvailable: boolean;
}

export interface Drop {
  id: string;
  slug: string;
  editionNumber: number;
  title_en: string;
  title_fa: string;
  subtitle_en: string;
  subtitle_fa: string;
  location_en: string;
  location_fa: string;
  address_en: string;
  address_fa: string;
  date_en: string;
  date_fa: string;
  timeWindow_en: string;
  timeWindow_fa: string;
  status: DropStatus;
  totalCapacity: number; // e.g. 60
  allocatedAvailable: number;
  allocatedReserved: number;
  allocatedSold: number;
  maxPerOrder: number;
  isEmergencyStopped: boolean;
  story_en: string;
  story_fa: string;
  chefNotes_en: string;
  chefNotes_fa: string;
  menuItemIds: string[];
}

export interface OrderItem {
  itemId: string;
  title_en: string;
  title_fa: string;
  quantity: number;
  unitPriceToman: number;
  totalPriceToman: number;
}

export interface Reservation {
  id: string;
  dropId: string;
  orderNumber: string; // e.g. MILO-042
  customerName: string;
  customerPhone: string; // E.164 / Iran normalized format +989...
  customerEmail?: string;
  items: OrderItem[];
  totalAmountToman: number;
  status: ReservationStatus;
  createdAt: string;
  expiresAt: string; // 10 min hold
  idempotencyKey: string;
  source: 'WEB' | 'POS';
  boardingPassSlug: string;
  notes?: string;
}

export interface PaymentRecord {
  id: string;
  reservationId: string;
  dropId: string;
  amountToman: number;
  gateway: 'ZARINPAL' | 'IDPAY' | 'POS_TERMINAL' | 'CASH';
  gatewayRefId?: string;
  status: PaymentStatus;
  cardPanMasked?: string;
  createdAt: string;
  verifiedAt?: string;
  idempotencyKey: string;
}

export interface KitchenTicket {
  id: string;
  orderId: string;
  orderNumber: string;
  dropId: string;
  customerName: string;
  items: OrderItem[];
  status: KitchenStatus;
  createdAt: string;
  startedAt?: string;
  readyAt?: string;
  collectedAt?: string;
  notes?: string;
}

export interface PassportStamp {
  id: string;
  passportId: string;
  dropId: string;
  orderId: string;
  orderNumber: string;
  dropTitle_en: string;
  dropTitle_fa: string;
  location_en: string;
  location_fa: string;
  editionNumber: number;
  collectedAt: string;
  sandwichNames: string[];
  curatorSignature: string;
}

export interface Passport {
  id: string;
  travelerNumber: string; // e.g. MILO-TRV-0104
  phone: string;
  fullName: string;
  issuedAt: string;
  stamps: PassportStamp[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress?: string;
}

export interface SystemStats {
  dropStatus: DropStatus;
  totalCapacity: number;
  available: number;
  reserved: number;
  sold: number;
  invariantValid: boolean; // capacity === available + reserved + sold
  totalRevenueToman: number;
  waitingKitchen: number;
  preparingKitchen: number;
  readyKitchen: number;
  collectedKitchen: number;
  stampsIssued: number;
}
