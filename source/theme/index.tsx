import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme as useDeviceColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Système de thème de l'app (light / dark / system).
 *
 * - Les couleurs de surface/texte passent par les tokens NativeWind
 *   (`bg-background-0`, `text-typography-900`, `bg-primary-500`...) qui basculent
 *   déjà en sombre via la config gluestack.
 * - Ce module fournit en plus une palette de couleurs *impératives* (hex) pour
 *   tout ce qui ne peut pas être une classe Tailwind : couleur d'icône Lucide,
 *   `placeholderTextColor`, teinte d'ombre, style de la StatusBar.
 */

export type ThemePreference = "light" | "dark" | "system";
export type ColorMode = "light" | "dark";

export interface ThemePalette {
  /** Marque (orange unifié #FF7622). */
  brand: string;
  brandPressed: string;
  onBrand: string;
  /** Texte principal / secondaire / atténué. */
  text: string;
  textSub: string;
  textMuted: string;
  /** Icônes. */
  icon: string;
  iconMuted: string;
  placeholder: string;
  /** Surfaces. */
  surface: string;
  surfaceMuted: string;
  border: string;
  /** Accents fonctionnels. */
  star: string;
  success: string;
  danger: string;
  /** Teinte d'ombre adaptée au mode. */
  shadow: string;
  /** Voile des overlays/modales. */
  backdrop: string;
}

const LIGHT: ThemePalette = {
  brand: "#FF7622",
  brandPressed: "#E0621A",
  onBrand: "#FFFFFF",
  text: "#1A1A1F",
  textSub: "#6B7280",
  textMuted: "#9CA3AF",
  icon: "#404040",
  iconMuted: "#9CA3AF",
  placeholder: "#9CA3AF",
  surface: "#FFFFFF",
  surfaceMuted: "#F4F4F5",
  border: "#ECECEE",
  star: "#FBBF24",
  success: "#10B981",
  danger: "#EF4444",
  shadow: "#0F172A",
  backdrop: "rgba(15,23,42,0.45)",
};

const DARK: ThemePalette = {
  brand: "#FF7622",
  brandPressed: "#FF8A45",
  onBrand: "#FFFFFF",
  text: "#F5F5F5",
  textSub: "#A3A3A3",
  textMuted: "#737373",
  icon: "#E5E5E5",
  iconMuted: "#737373",
  placeholder: "#737373",
  surface: "#1A1A22",
  surfaceMuted: "#26262F",
  border: "#2E2E38",
  star: "#FBBF24",
  success: "#34D399",
  danger: "#F87171",
  shadow: "#000000",
  backdrop: "rgba(0,0,0,0.6)",
};

const STORAGE_KEY = "reats:theme-preference";

interface ThemeContextValue {
  /** Préférence choisie par l'utilisateur. */
  preference: ThemePreference;
  setPreference: (next: ThemePreference) => void;
  /** Mode effectif appliqué (résolu si `system`). */
  mode: ColorMode;
  isDark: boolean;
  colors: ThemePalette;
  /** Style de barre de statut cohérent avec le mode. */
  statusBarStyle: "light-content" | "dark-content";
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const device = useDeviceColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === "light" || stored === "dark" || stored === "system") {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        // Lecture best-effort : on garde la valeur par défaut.
      });
  }, []);

  const setPreference = (next: ThemePreference) => {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {
      // Écriture best-effort.
    });
  };

  const mode: ColorMode =
    preference === "system" ? (device === "dark" ? "dark" : "light") : preference;

  const value = useMemo<ThemeContextValue>(() => {
    const isDark = mode === "dark";
    return {
      preference,
      setPreference,
      mode,
      isDark,
      colors: isDark ? DARK : LIGHT,
      statusBarStyle: isDark ? "light-content" : "dark-content",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preference, mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme doit être utilisé dans un <ThemeProvider>.");
  }
  return ctx;
};
