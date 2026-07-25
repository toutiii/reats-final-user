import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { HeartOff } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import ProductCard from "@/components/common/product-card";
import RestaurantCard from "@/components/common/restaurant-card";
import PressableScale from "@/components/common/pressable-scale";
import { products } from "@/mocks/products";
import { restaurants } from "@/mocks/restaurants";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme";

type FilterKey = "all" | "restaurants" | "dishes";

const SectionLabel: React.FC<{ label: string }> = ({ label }) => (
  <Text className="text-typography-400 text-2xs font-semibold uppercase tracking-wider px-5 mb-3">
    {label}
  </Text>
);

const FavouritesScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();
  const favoriteKeys = useAppSelector((state) => state.favorites.keys);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const query = searchQuery.trim().toLowerCase();

  const favRestaurants = restaurants.filter(
    (restaurant) =>
      favoriteKeys.includes(`restaurant-${restaurant.id}`) &&
      (restaurant.name.toLowerCase().includes(query) ||
        restaurant.cuisine.toLowerCase().includes(query)),
  );
  const favDishes = products.filter(
    (product) =>
      favoriteKeys.includes(`dish-${product.id}`) &&
      (product.name.toLowerCase().includes(query) ||
        product.restaurant.toLowerCase().includes(query)),
  );

  const totalFavorites = favoriteKeys.length;
  const showRestaurants = activeFilter !== "dishes" && favRestaurants.length > 0;
  const showDishes = activeFilter !== "restaurants" && favDishes.length > 0;
  const isEmpty = !showRestaurants && !showDishes;

  const FILTERS: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "Tous", count: totalFavorites },
    {
      key: "restaurants",
      label: "Restaurants",
      count: favoriteKeys.filter((k) => k.startsWith("restaurant-")).length,
    },
    {
      key: "dishes",
      label: "Plats",
      count: favoriteKeys.filter((k) => k.startsWith("dish-")).length,
    },
  ];

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader
        showNotification
        title="Mes favoris"
        subtitle={`${totalFavorites} favori${totalFavorites > 1
? "s"
: ""}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-5 pt-3">
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher dans mes favoris"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          className="mt-4 mb-5"
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter.key;
            return (
              <PressableScale
                key={filter.key}
                scaleTo={0.95}
                onPress={() => setActiveFilter(filter.key)}
                className={`flex-row items-center gap-2 px-4 h-9 rounded-full ${
                  active
? "bg-primary-500"
: "bg-background-50"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${active
? "text-white"
: "text-typography-600"}`}
                >
                  {filter.label}
                </Text>
                <View
                  className={`px-1.5 py-0.5 rounded-full ${active
? "bg-white/20"
: "bg-background-100"}`}
                >
                  <Text
                    className={`text-2xs font-bold ${active
? "text-white"
: "text-typography-500"}`}
                  >
                    {filter.count}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </ScrollView>

        {showRestaurants
? (
          <View className="mb-6">
            {activeFilter === "all"
? <SectionLabel label="Restaurants" />
: null}
            <View className="px-5">
              {favRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </View>
          </View>
        )
: null}

        {showDishes
? (
          <View className="mb-2">
            {activeFilter === "all"
? <SectionLabel label="Plats" />
: null}
            <View className="px-5 flex-row flex-wrap justify-between">
              {favDishes.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </View>
          </View>
        )
: null}

        {isEmpty
? (
          <View className="items-center justify-center px-8 pt-16">
            <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
              <HeartOff size={28} color={colors.iconMuted} strokeWidth={1.8} />
            </View>
            <Text className="text-typography-900 text-base font-bold text-center mb-1">
              Aucun favori
            </Text>
            <Text className="text-typography-500 text-sm text-center leading-5 max-w-xs">
              {query
                ? `Rien ne correspond à « ${searchQuery} ».`
                : "Appuie sur le cœur d'un plat ou d'un restaurant pour l'ajouter ici."}
            </Text>
          </View>
        )
: null}
      </ScrollView>
    </View>
  );
};

export default FavouritesScreen;
