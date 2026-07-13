export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details: Record<string, unknown>;
  };
}

export type ApiErrorCode =
  | "INTERNAL_SERVER_ERROR"
  | "VALIDATION_ERROR"
  | "PHONE_REQUIRED"
  | "PHONE_INVALID_FORMAT"
  | "USER_NOT_FOUND"
  | "USER_ALREADY_EXISTS"
  | "ACCOUNT_NOT_ACTIVATED"
  | "OTP_INVALID"
  | "OTP_SEND_FAILED"
  | "OTP_PROVIDER_ERROR"
  | "OTP_DELIVERY_FAILED"
  | "MISSING_PARAMETERS"
  | "INVALID_DATA"
  | "TOKEN_NOT_VALID";

export interface TokenRequest {
  phone: string;
}

export interface TokenResponse {
  token: {
    access: string;
    refresh: string;
  };
  user_id: number;
}

export interface RefreshTokenRequest {
  refresh: string;
}

export interface RefreshTokenResponse {
  access: string;
  refresh: string;
}

export interface AuthRequest {
  phone: string;
}

export interface OtpVerifyRequest {
  phone: string;
  otp: string;
}

export interface OtpAskRequest {
  phone: string;
}

export interface CustomerCreateRequest {
  firstname: string;
  lastname: string;
  phone: string;
}

export interface CustomerCreateResponse {
  id: number;
  firstname: string;
  lastname: string;
  phone: string;
  email: string | null;
  is_activated: boolean;
}

export interface CustomerProfileResponse {
  id: number;
  firstname: string;
  lastname: string;
  phone: string;
  photo: string | null;
  is_activated: boolean;
  stripe_id: string | null;
  is_deleted: boolean;
}

export interface CustomerUpdateRequest {
  customerId: number;
  firstname?: string;
  lastname?: string;
  phone?: string;
}

/* ------------------------------------------------------------------ */
/* Commandes (orders)                                                  */
/* ------------------------------------------------------------------ */

/**
 * Cycle de vie : draft → pending → accepted → preparing → ready →
 * delivering → completed, avec branches cancelled / not_accepted.
 */
export type OrderStatus =
  | "draft"
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "delivering"
  | "completed"
  | "cancelled"
  | "not_accepted";

/** Statuts terminaux (aucune transition possible ensuite). */
export const FINAL_ORDER_STATUSES: OrderStatus[] = [
  "completed",
  "cancelled",
  "not_accepted",
];

/** Statuts d'une commande active (liste #15). */
export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "delivering",
];

export type OrderCancelledBy = "customer" | "cooker" | null;

/* --- Requête de création / modification (#12, #13) --- */

export interface OrderDishItemInput {
  dishID: number;
  dishOrderedQuantity: number;
}

export interface OrderDrinkItemInput {
  drinkID: number;
  drinkOrderedQuantity: number;
}

export interface CreateOrderRequest {
  customerID: number;
  addressID: number;
  cookerID: number;
  dishes_items: OrderDishItemInput[];
  drinks_items?: OrderDrinkItemInput[];
  /** Commande anticipée : `MM/DD/YYYY` (futur, min 1h), avec `time`. */
  date?: string;
  /** Heure `HH:MM:SS` (Europe/Paris). */
  time?: string;
}

/* --- Réponse serializer « draft » (#12, #13) --- */

export interface OrderDraftDishItem {
  dish: number;
  dish_quantity: number;
}

export interface OrderDraftDrinkItem {
  drink: number;
  drink_quantity: number;
}

export interface OrderPersonSummary {
  id: number;
  firstname: string;
  lastname: string;
}

export interface OrderCookerSummary extends OrderPersonSummary {
  acceptance_rate: number;
  email?: string;
}

export interface OrderDraft {
  id: number;
  status: OrderStatus;
  customer: OrderPersonSummary;
  cooker: OrderCookerSummary;
  address: number;
  dishes_items: OrderDraftDishItem[];
  drinks_items: OrderDraftDrinkItem[];
  scheduled_delivery_date: string | null;
  is_scheduled: boolean;
  delivery_fees: number;
  delivery_distance: number;
  stripe_payment_intent_id: string;
  /** `client_secret` à passer au SDK Stripe. */
  stripe_payment_intent_secret: string;
  sub_total: number;
  service_fees: number;
  total_amount: number;
  /** Clé éphémère Stripe (valable tant que `draft`). */
  ephemeral_key: string;
}

/* --- Réponse détail / liste (#14, #15, #17) --- */

/** Plat tel que renvoyé dans le détail commande (serializer complet). */
export interface OrderDish {
  id: number;
  name: string;
  price: number;
  photo?: string | null;
  [key: string]: unknown;
}

export interface OrderDrink {
  id: number;
  name: string;
  price: number;
  photo?: string | null;
  [key: string]: unknown;
}

export interface OrderDetailDishItem {
  dish: OrderDish;
  dish_quantity: number;
}

export interface OrderDetailDrinkItem {
  drink: OrderDrink;
  drink_quantity: number;
}

export interface OrderAddress {
  id: number;
  postal_code: string;
  town: string;
  [key: string]: unknown;
}

export interface Order {
  id: number;
  status: OrderStatus;
  accepted_date: string | null;
  preparing_date: string | null;
  ready_date: string | null;
  delivering_date: string | null;
  completed_date: string | null;
  cancelled_date: string | null;
  cancelled_by: OrderCancelledBy;
  scheduled_delivery_date: string | null;
  is_scheduled: boolean;
  delivery_fees: number;
  delivery_distance: number;
  paid_date: string | null;
  rating: number;
  comment: string | null;
  delivery_man: unknown | null;
  address: OrderAddress;
  dishes_items: OrderDetailDishItem[];
  drinks_items: OrderDetailDrinkItem[];
  cooker: OrderCookerSummary;
  sub_total: number;
  service_fees: number;
  total_amount: number;
}

/** Changement de statut (#16) — usage client : annulation. */
export interface UpdateOrderStatusRequest {
  orderId: number;
  status: OrderStatus;
}

/** Filtres des listes (#15, #17) — tous optionnels. */
export interface OrderListFilters {
  status?: OrderStatus;
  cooker_id?: number;
  is_scheduled?: boolean;
  created_after?: string;
  created_before?: string;
  min_total?: number;
  max_total?: number;
  search?: string;
}

/** Enveloppe de pagination DRF renvoyée dans `data`. */
export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
