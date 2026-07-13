import React, { FC, useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import { Search, Star } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { restaurants } from "@/mocks/restaurants";
import RestaurantCard from "@/components/common/restaurant-card";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import PressableScale from "@/components/common/pressable-scale";
import Filters from "@/components/filters";
import { useTheme } from "@/theme";

const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "popular", label: "Populaires" },
  { id: "nearby", label: "À proximité" },
  { id: "free", label: "Livraison offerte" },
  { id: "fast", label: "Rapide" },
];

const AllRestaurantsScreen: FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const filteredRestaurants = restaurants.filter(
    (restaurant) =>
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalRestaurants = restaurants.length;
  const avgRating = (
    restaurants.reduce((sum, r) => sum + r.rating, 0) / restaurants.length
  ).toFixed(1);
  const freeDeliveryCount = restaurants.filter((r) => r.deliveryFee === "Free").length;

  const StatTile: FC<{ label: string; children: React.ReactNode; accent?: boolean }> = ({
    label,
    children,
    accent,
  }) => (
    <View className={`flex-1 rounded-2xl px-3.5 py-3 ${accent
? "bg-orange-50"
: "bg-background-50"}`}>
      <Text
        className={`text-2xs font-semibold uppercase tracking-wider mb-1 ${
          accent
? "text-primary-600"
: "text-typography-400"
        }`}
      >
        {label}
      </Text>
      {children}
    </View>
  );

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title="Tous les restaurants"
        subtitle={`${filteredRestaurants.length} à proximité`}
        onBack={() => navigation.goBack()}
        right={<Filters />}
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
            placeholder="Rechercher un restaurant, une cuisine"
          />

          <HStack className="gap-3 mt-4 mb-5">
            <StatTile label="Restaurants">
              <Text className="text-typography-900 text-lg font-bold">{totalRestaurants}</Text>
            </StatTile>
            <StatTile label="Note moy." accent>
              <HStack className="items-center gap-1">
                <Text className="text-primary-600 text-lg font-bold">{avgRating}</Text>
                <Star size={14} color={colors.brand} fill={colors.brand} strokeWidth={0} />
              </HStack>
            </StatTile>
            <StatTile label="Offerte">
              <Text className="text-typography-900 text-lg font-bold">{freeDeliveryCount}</Text>
            </StatTile>
          </HStack>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          className="mb-5"
        >
          {FILTERS.map((filter) => {
            const active = selectedFilter === filter.id;
            return (
              <PressableScale
                key={filter.id}
                scaleTo={0.95}
                className={`px-4 h-9 rounded-full items-center justify-center ${
                  active
? "bg-primary-500"
: "bg-background-50"
                }`}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active
? "text-white"
: "text-typography-600"
                  }`}
                >
                  {filter.label}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        {filteredRestaurants.length > 0
? (
          <View className="px-5 flex-row flex-wrap justify-between">
            {filteredRestaurants.map((restaurant) => (
              <View key={restaurant.id} className="w-[48%]">
                <RestaurantCard restaurant={restaurant} />
              </View>
            ))}
          </View>
        )
: (
          <View className="items-center justify-center px-8 pt-16">
            <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
              <Search size={28} color={colors.iconMuted} strokeWidth={1.8} />
            </View>
            <Text className="text-typography-900 text-base font-bold text-center mb-1">
              Aucun restaurant trouvé
            </Text>
            <Text className="text-typography-500 text-sm text-center leading-5 mb-5 max-w-xs">
              Rien ne correspond à « {searchQuery} »
            </Text>
            <TouchableOpacity
              className="px-5 h-11 rounded-xl bg-primary-500 items-center justify-center"
              onPress={() => setSearchQuery("")}
              activeOpacity={0.85}
            >
              <Text className="text-white font-semibold text-sm">Effacer la recherche</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default AllRestaurantsScreen;
