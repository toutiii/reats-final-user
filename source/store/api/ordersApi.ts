import { baseApi } from "./baseApi";
import type {
  ApiResponse,
  CreateOrderRequest,
  Order,
  OrderDraft,
  OrderListFilters,
  Paginated,
  UpdateOrderStatusRequest,
} from "./types";

/** Retire les filtres non renseignés avant de les passer en query params. */
const cleanFilters = (filters?: OrderListFilters): Record<string, string | number | boolean> => {
  if (!filters) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== ""),
  ) as Record<string, string | number | boolean>;
};

/**
 * Endpoints de commande (voir doc REA « Commandes »).
 * Base : /api/v1/customers-orders/ (préfixe /api/v1 posé par baseApi).
 */
export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // #12 — Créer une commande (draft + PaymentIntent Stripe capture manuelle).
    createOrder: builder.mutation<ApiResponse<OrderDraft>, CreateOrderRequest>({
      query: (body) => ({
        url: "/customers-orders/",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Order", id: "ACTIVE" }],
    }),

    // #13 — Modifier une commande tant qu'elle est en draft.
    updateOrder: builder.mutation<
      ApiResponse<OrderDraft>,
      { orderId: number; body: CreateOrderRequest }
    >({
      query: ({ orderId, body }) => ({
        url: `/customers-orders/${orderId}/`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { orderId }) => [{ type: "Order", id: orderId }],
    }),

    // #14 — Détail d'une commande (tout statut) du client authentifié.
    getOrder: builder.query<ApiResponse<Order>, number>({
      query: (orderId) => ({
        url: `/customers-orders/${orderId}/`,
        method: "GET",
      }),
      providesTags: (_result, _error, orderId) => [{ type: "Order", id: orderId }],
    }),

    // #15 — Lister les commandes actives (pending → delivering), paginées.
    getActiveOrders: builder.query<ApiResponse<Paginated<Order>>, OrderListFilters | void>({
      query: (filters) => ({
        url: "/customers-orders/",
        method: "GET",
        params: cleanFilters(filters ?? undefined),
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.results.map((order) => ({ type: "Order" as const, id: order.id })),
              { type: "Order" as const, id: "ACTIVE" },
            ]
          : [{ type: "Order" as const, id: "ACTIVE" }],
    }),

    // #16 — Changer le statut (usage client : annulation).
    updateOrderStatus: builder.mutation<ApiResponse<Order>, UpdateOrderStatusRequest>({
      query: ({ orderId, status }) => ({
        url: `/customers-orders/${orderId}/`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { orderId }) => [
        { type: "Order", id: orderId },
        { type: "Order", id: "ACTIVE" },
        { type: "Order", id: "HISTORY" },
      ],
    }),

    // #17 — Historique des commandes terminées (completed / cancelled / not_accepted).
    getOrderHistory: builder.query<ApiResponse<Paginated<Order>>, OrderListFilters | void>({
      query: (filters) => ({
        url: "/customers-orders-history/",
        method: "GET",
        params: cleanFilters(filters ?? undefined),
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.results.map((order) => ({ type: "Order" as const, id: order.id })),
              { type: "Order" as const, id: "HISTORY" },
            ]
          : [{ type: "Order" as const, id: "HISTORY" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateOrderMutation,
  useUpdateOrderMutation,
  useGetOrderQuery,
  useLazyGetOrderQuery,
  useGetActiveOrdersQuery,
  useLazyGetActiveOrdersQuery,
  useUpdateOrderStatusMutation,
  useGetOrderHistoryQuery,
  useLazyGetOrderHistoryQuery,
} = ordersApi;
