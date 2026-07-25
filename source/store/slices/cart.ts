import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../index";
import type { CreateOrderRequest } from "../api/types";

/**
 * Panier client. Une commande est liée à un seul cuisinier (voir doc « Commandes »,
 * `cookerID` unique) : ajouter un article d'un autre cuisinier réinitialise le panier.
 */

export type CartItemKind = "dish" | "drink";

export interface CartItem {
  kind: CartItemKind;
  /** `dishID` ou `drinkID` selon `kind`. */
  id: number;
  name: string;
  price: number;
  image?: string;
  /** Libellé de taille affiché (mock catalogue), non transmis à l'API. */
  size?: string;
  quantity: number;
}

export interface CartState {
  /** Cuisinier propriétaire du panier (`cookerID`). */
  cookerId: number | null;
  /** Nom du restaurant/cuisinier, pour l'affichage. */
  restaurantName: string | null;
  items: CartItem[];
  /** Adresse de livraison sélectionnée (`addressID`). */
  addressId: number | null;
}

const initialState: CartState = {
  // TODO(démo) : panier pré-rempli pour visualiser le design. Repasser à `[]`
  // (cookerId/restaurantName à null) avant la mise en production.
  cookerId: 6,
  restaurantName: "Rose Garden",
  items: [
    {
      kind: "dish",
      id: 1,
      name: "Pizza Calzone",
      price: 12.5,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&h=300&fit=crop&q=80",
      size: "14\"",
      quantity: 2,
    },
    {
      kind: "dish",
      id: 2,
      name: "Burger Bistro",
      price: 9.8,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=300&fit=crop&q=80",
      size: "Moyen",
      quantity: 1,
    },
    {
      kind: "drink",
      id: 5,
      name: "Coca-Cola",
      price: 2.5,
      image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300&h=300&fit=crop&q=80",
      quantity: 2,
    },
  ],
  addressId: 10,
};

/** Clé d'unicité d'une ligne (un plat et une boisson peuvent partager un id). */
const sameLine = (a: CartItem, b: Pick<CartItem, "kind" | "id" | "size">): boolean =>
  a.kind === b.kind && a.id === b.id && a.size === b.size;

interface AddItemPayload {
  cookerId: number;
  restaurantName: string;
  item: Omit<CartItem, "quantity"> & { quantity?: number };
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<AddItemPayload>) => {
      const { cookerId, restaurantName, item } = action.payload;
      const quantity = item.quantity ?? 1;

      // Article d'un autre cuisinier : on repart d'un panier neuf.
      if (state.cookerId !== null && state.cookerId !== cookerId) {
        state.items = [];
      }

      state.cookerId = cookerId;
      state.restaurantName = restaurantName;

      const existing = state.items.find((line) => sameLine(line, item));
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ ...item, quantity });
      }
    },

    incrementItem: (state, action: PayloadAction<Pick<CartItem, "kind" | "id" | "size">>) => {
      const line = state.items.find((current) => sameLine(current, action.payload));
      if (line) {
        line.quantity += 1;
      }
    },

    decrementItem: (state, action: PayloadAction<Pick<CartItem, "kind" | "id" | "size">>) => {
      const line = state.items.find((current) => sameLine(current, action.payload));
      if (!line) {
        return;
      }
      line.quantity -= 1;
      if (line.quantity <= 0) {
        state.items = state.items.filter((current) => !sameLine(current, action.payload));
      }
      if (state.items.length === 0) {
        state.cookerId = null;
        state.restaurantName = null;
      }
    },

    removeItem: (state, action: PayloadAction<Pick<CartItem, "kind" | "id" | "size">>) => {
      state.items = state.items.filter((current) => !sameLine(current, action.payload));
      if (state.items.length === 0) {
        state.cookerId = null;
        state.restaurantName = null;
      }
    },

    setDeliveryAddress: (state, action: PayloadAction<number | null>) => {
      state.addressId = action.payload;
    },

    clearCart: () => initialState,
  },
});

export const {
  addItem,
  incrementItem,
  decrementItem,
  removeItem,
  setDeliveryAddress,
  clearCart,
} = cartSlice.actions;

/* --- Sélecteurs --- */

export const selectCart = (state: RootState): CartState => state.cart;
export const selectCartItems = (state: RootState): CartItem[] => state.cart.items;
export const selectCartCookerId = (state: RootState): number | null => state.cart.cookerId;
export const selectCartAddressId = (state: RootState): number | null => state.cart.addressId;

export const selectCartCount = (state: RootState): number =>
  state.cart.items.reduce((total, line) => total + line.quantity, 0);

export const selectCartSubtotal = (state: RootState): number =>
  state.cart.items.reduce((total, line) => total + line.price * line.quantity, 0);

/** Frais de service : 7 % du sous-total (voir doc « Commandes »). */
export const SERVICE_FEE_RATE = 0.07;

export const selectCartServiceFees = (state: RootState): number =>
  Math.round(selectCartSubtotal(state) * SERVICE_FEE_RATE * 100) / 100;

/** Construit le payload de création de commande (#12) à partir du panier. */
export const selectCreateOrderItems = (
  state: RootState,
): Pick<CreateOrderRequest, "dishes_items" | "drinks_items"> => {
  const dishes_items = state.cart.items
    .filter((line) => line.kind === "dish")
    .map((line) => ({ dishID: line.id, dishOrderedQuantity: line.quantity }));

  const drinks_items = state.cart.items
    .filter((line) => line.kind === "drink")
    .map((line) => ({ drinkID: line.id, drinkOrderedQuantity: line.quantity }));

  return drinks_items.length > 0
? { dishes_items, drinks_items }
: { dishes_items };
};

export default cartSlice.reducer;
