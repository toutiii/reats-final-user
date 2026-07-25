import React, { createContext, useContext } from "react";
import {
  useSharedValue,
  useAnimatedScrollHandler,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";

/**
 * Progression d'affichage des labels de la tab bar (1 = labels visibles,
 * 0 = repliés). Partagé entre les écrans d'onglet (qui reportent leur scroll)
 * et la tab bar (qui anime le repli).
 */
const TabBarScrollContext = createContext<SharedValue<number> | null>(null);

/** Sous ce défilement (px), les labels restent toujours affichés (haut de liste). */
const TOP_ZONE = 8;
/** Amplitude mini d'un geste pour changer d'état (évite le tremblement). */
const DELTA = 4;

export const TabBarScrollProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const progress = useSharedValue(1);
  return (
    <TabBarScrollContext.Provider value={progress}>{children}</TabBarScrollContext.Provider>
  );
};

export const useTabBarProgress = (): SharedValue<number> => {
  const value = useContext(TabBarScrollContext);
  if (!value) {
    throw new Error("useTabBarProgress doit être utilisé dans un <TabBarScrollProvider>.");
  }
  return value;
};

/**
 * Handler à brancher sur le `onScroll` de l'`Animated.ScrollView` d'un écran
 * d'onglet. Replie les labels quand on descend, les réaffiche quand on remonte
 * (ou en haut de liste).
 */
export const useTabBarScrollHandler = () => {
  // Tolérant hors provider (écran ouvert en stack, sans tab bar) : on pilote
  // alors une valeur locale sans effet, plutôt que de planter.
  const provided = useContext(TabBarScrollContext);
  const fallback = useSharedValue(1);
  const progress = provided ?? fallback;
  return useAnimatedScrollHandler<{ prevY: number }>({
    onScroll: (event, ctx) => {
      const y = event.contentOffset.y;
      const prevY = ctx.prevY ?? 0;

      if (y <= TOP_ZONE || y < prevY - DELTA) {
        // Haut de liste ou geste vers le haut : on affiche les labels.
        progress.value = withTiming(1, { duration: 160 });
      } else if (y > prevY + DELTA) {
        // Geste vers le bas : on replie.
        progress.value = withTiming(0, { duration: 160 });
      }

      ctx.prevY = y;
    },
  });
};
