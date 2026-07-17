import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import {
  Flame,
  UtensilsCrossed,
  LayoutGrid,
  Salad,
  Utensils,
  IceCream,
  CupSoda,
  LucideIcon,
} from "lucide-react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import SectionHeader from "@/components/common/section-header";
import ProductCard from "@/components/common/product-card";
import RestaurantCard from "@/components/common/restaurant-card";
import CountryFlag from "@/components/common/country-flag";
import CategoryTile from "@/components/common/category-tile";
import { StackNavigation, MainStackParamList } from "@/types/navigation";
import { restaurants } from "@/mocks/restaurants";
import { getCountry, SUBCATEGORIES } from "@/mocks/countries";
import { restaurantsForCountry, dishesForCountry, popularDishes } from "@/mocks/catalog";
import { useTheme } from "@/theme";

/** Icône par sous-catégorie de plats (style des catégories de la home). */
const SUBCAT_ICONS: Record<string, LucideIcon> = {
  all: LayoutGrid,
  starter: Salad,
  main: Utensils,
  dessert: IceCream,
  drink: CupSoda,
};

const CategoriesDetailsScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const route = useRoute<RouteProp<MainStackParamList, "CategoriesDetails">>();
  const { colors } = useTheme();
  const country = getCountry(route.params?.countryId);
  const [subcategory, setSubcategory] = useState<string>("all");

  const countryRestaurants = restaurantsForCountry(country.id);
  const restaurantList = countryRestaurants.length > 0
? countryRestaurants
: restaurants;
  const countryDishes = dishesForCountry(country.id);
  const dishPool = countryDishes.length > 0
? countryDishes
: popularDishes;
  const visibleDishes = subcategory === "all"
? dishPool
: dishPool.filter((dish) => dish.subcategory === subcategory);

  const goSearch = () => navigation.navigate("Main", { screen: "Search" });

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader
        showNotification
        title={country.name}
        subtitle={`${dishPool.length} plats · ${restaurantList.length} restaurants`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Bandeau pays : drapeau + cuisine */}
        <View className="px-5 pt-1 pb-4">
          <HStack className="items-center gap-3">
            <View className="w-14 h-14 rounded-2xl bg-background-50 items-center justify-center">
              <CountryFlag code={country.code} color={colors.icon} size={36} />
            </View>
            <VStack className="flex-1">
              <Text className="text-typography-900 text-lg font-bold">
                Cuisine {country.name.toLowerCase()}
              </Text>
              <Text className="text-typography-500 text-2xs font-medium">{country.cuisine}</Text>
            </VStack>
          </HStack>
        </View>

        <View className="px-5 mb-5">
          <SearchBar onPress={goSearch} placeholder={`Rechercher en ${country.name}`} />
        </View>

        {/* Sous-catégories de plats — tuiles icône, style catégories de la home */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
          className="mb-7"
        >
          {SUBCATEGORIES.map((sub) => (
            <CategoryTile
              key={sub.id}
              icon={SUBCAT_ICONS[sub.id]}
              label={sub.name}
              active={subcategory === sub.id}
              onPress={() => setSubcategory(sub.id)}
            />
          ))}
        </ScrollView>

        <View className="mb-7">
          <SectionHeader title="Plats populaires" icon={Flame} />
          <View className="px-5 flex-row flex-wrap justify-between">
            {visibleDishes.map((dish) => (
              <ProductCard key={dish.id} product={dish} imageAspect={4 / 3} />
            ))}
          </View>
        </View>

        <View>
          <SectionHeader title="Restaurants" icon={UtensilsCrossed} />
          <View className="px-5">
            {restaurantList.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default CategoriesDetailsScreen;
