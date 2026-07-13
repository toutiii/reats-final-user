import React, { useEffect, useRef } from "react";
import { Pressable, View, LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, Search, Map as MapIcon, ShoppingBag, User, LucideIcon } from "lucide-react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Text } from "@/components/ui/text";
import { useAppSelector } from "@/store/hooks";
import { selectCartCount } from "@/store/slices/cart";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";
import { useTabBarProgress } from "./scroll-context";

const ICONS: Record<string, LucideIcon> = {
  Home,
  Map: MapIcon,
  Cart: ShoppingBag,
  Profile: User,
};

const LABELS: Record<string, string> = {
  Home: "Accueil",
  Map: "Carte",
  Cart: "Panier",
  Profile: "Profil",
};

const SPRING = { damping: 18, stiffness: 220, mass: 0.6 };

/** Ombre douce et symétrique : détache la tab bar flottante du fond (sheet, carte...). */
const TAB_SHADOW = {
  shadowColor: "#0b1220",
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.18,
  shadowRadius: 18,
  elevation: 14,
};

/**
 * Tab bar flottante : chaque onglet affiche icône + libellé. Un indicateur
 * actif glisse en ressort d'un onglet à l'autre ; au défilement, les labels
 * se replient. Grammaire plate (fond teinté + filet, pas d'ombre), accent
 * orange, badge compteur sur le panier, cercle de recherche séparé.
 */
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const cartCount = useAppSelector(selectCartCount);
  const progress = useTabBarProgress();
  const rootNav = useNavigation<StackNavigation>();

  const goSearch = () => rootNav.navigate("Main", { screen: "Search" });

  const layouts = useRef<Record<number, { x: number; width: number }>>({});
  const indicatorX = useSharedValue(0);
  const indicatorW = useSharedValue(0);

  // Rétablit les labels à chaque changement d'onglet (le nouvel écran est en haut).
  useEffect(() => {
    progress.value = withTiming(1, { duration: 160 });
  }, [state.index, progress]);

  // Fait glisser l'indicateur actif vers l'onglet sélectionné.
  useEffect(() => {
    const layout = layouts.current[state.index];
    if (layout) {
      indicatorX.value = withSpring(layout.x, SPRING);
      indicatorW.value = withSpring(layout.width, SPRING);
    }
  }, [state.index, indicatorX, indicatorW]);

  const onTabLayout = (index: number) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    layouts.current[index] = { x, width };
    // Positionne l'indicateur sans ressort au premier calcul de mesure.
    if (index === state.index && indicatorW.value === 0) {
      indicatorX.value = x;
      indicatorW.value = width;
    }
  };

  const labelStyle = useAnimatedStyle(() => ({
    height: interpolate(progress.value, [0, 1], [0, 14]),
    opacity: progress.value,
    marginTop: interpolate(progress.value, [0, 1], [0, 3]),
  }));

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorW.value,
  }));

  return (
    <View
      pointerEvents="box-none"
      style={{ paddingBottom: insets.bottom + 10 }}
      className="absolute bottom-0 left-0 right-0 items-center"
    >
      <View className="flex-row items-stretch gap-2.5">
        <View
          style={TAB_SHADOW}
          className="flex-row items-center bg-background-0 rounded-full px-2 py-2 border border-background-100"
        >
          <View className="flex-row items-center relative">
            <Animated.View
              style={indicatorStyle}
              className="absolute top-0 bottom-0 rounded-full bg-primary-500/10"
            />

            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];
              const focused = state.index === index;
              const Icon = ICONS[route.name] ?? Home;
              const label = LABELS[route.name] ?? route.name;
              const showCartBadge = route.name === "Cart" && cartCount > 0;

              const onPress = () => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              return (
                <Pressable
                  key={route.key}
                  onLayout={onTabLayout(index)}
                  onPress={onPress}
                  accessibilityRole="button"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel={options.tabBarAccessibilityLabel}
                  style={({ pressed }) => ({ opacity: pressed
? 0.7
: 1 })}
                >
                  <View className="items-center px-4 py-1.5">
                    <View className="relative">
                      <Icon
                        size={21}
                        color={focused
? colors.brand
: colors.iconMuted}
                        strokeWidth={focused
? 2.4
: 2}
                      />
                      {showCartBadge
? (
                        <View className="absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-primary-500 border border-background-0 items-center justify-center">
                          <Text className="text-white text-[9px] font-bold leading-none">
                            {cartCount > 9
? "9+"
: cartCount}
                          </Text>
                        </View>
                      )
: null}
                    </View>

                    <Animated.View style={labelStyle} className="overflow-hidden">
                      <Text
                        className={`text-[10px] font-semibold ${
                          focused
? "text-primary-500"
: "text-typography-400"
                        }`}
                        numberOfLines={1}
                      >
                        {label}
                      </Text>
                    </Animated.View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={goSearch}
          accessibilityRole="button"
          accessibilityLabel="Rechercher"
          style={({ pressed }) => [TAB_SHADOW, { opacity: pressed
? 0.85
: 1 }]}
          className="aspect-square rounded-full bg-primary-500 items-center justify-center border border-background-100"
        >
          <Search size={24} color={colors.onBrand} strokeWidth={2.2} />
        </Pressable>
      </View>
    </View>
  );
};

export default CustomTabBar;
