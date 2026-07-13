import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../index";

/** Favoris client : plats et restaurants mis en favori (clé `kind-id`). */
export type FavoriteKind = "dish" | "restaurant";

interface FavoritesState {
  keys: string[];
}

const initialState: FavoritesState = {
  keys: [],
};

const favoriteKey = (kind: FavoriteKind, id: number): string => `${kind}-${id}`;

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<{ kind: FavoriteKind; id: number }>) => {
      const key = favoriteKey(action.payload.kind, action.payload.id);
      if (state.keys.includes(key)) {
        state.keys = state.keys.filter((current) => current !== key);
      } else {
        state.keys.push(key);
      }
    },
    clearFavorites: () => initialState,
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;

/** Sélecteur : le plat/restaurant est-il en favori ? */
export const selectIsFavorite =
  (kind: FavoriteKind, id: number) =>
  (state: RootState): boolean =>
    state.favorites.keys.includes(favoriteKey(kind, id));

export const selectFavoriteCount = (state: RootState): number => state.favorites.keys.length;

export default favoritesSlice.reducer;
