import React, { memo, useState } from "react";
import { ScrollView, View } from "react-native";
import Animated from "react-native-reanimated";
import { Star, TrendingUp, Clock, Plus, Store } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import SectionHeader from "@/components/common/section-header";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";
import { useTabBarScrollHandler } from "@/components/common/tab-bar/scroll-context";

type Keyword = { id: number; text: string; trending: boolean };

type SuggestedRestaurant = {
  id: number;
  name: string;
  subtitle: string;
  rating: number;
  reviewCount: string;
  deliveryTime: string;
  isFree: boolean;
  image: string;
  isPromoted: boolean;
};

type PopularDish = {
  id: number;
  name: string;
  description: string;
  price: string;
  originalPrice: string | null;
  discount: string | null;
  rating: number;
  image: string;
};

// Chip de recherche récente : tuile plate, icône accent si tendance.
const KeywordChip = memo(({ keyword }: { keyword: Keyword }) => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.95}
      className="flex-row items-center gap-1.5 px-4 h-9 rounded-full bg-background-50"
      onPress={() => navigation.navigate("Main", { screen: "CategoriesDetails" })}
    >
      {keyword.trending
? (
        <TrendingUp size={13} color={colors.brand} strokeWidth={2} />
      )
: null}
      <Text className="text-typography-700 text-xs font-semibold">{keyword.text}</Text>
    </PressableScale>
  );
});

KeywordChip.displayName = "KeywordChip";

// Carte restaurant compacte : vignette + méta fine sur une ligne.
const SuggestedCard = memo(({ restaurant }: { restaurant: SuggestedRestaurant }) => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.98}
      className="mb-3"
      onPress={() => navigation.navigate("Main", { screen: "RestaurantDetails" })}
    >
      <HStack className="items-center bg-background-50 rounded-2xl p-3">
        <View className="relative">
          <FoodImage uri={restaurant.image} className="w-20 h-20 rounded-xl" />
          {restaurant.isPromoted
? (
            <View className="absolute top-1.5 left-1.5 rounded-full bg-black/45 px-2 py-0.5">
              <Text className="text-white text-2xs font-bold">Sponsorisé</Text>
            </View>
          )
: null}
        </View>

        <VStack className="flex-1 ml-3.5 gap-1">
          <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {restaurant.subtitle}
          </Text>

          <HStack className="items-center gap-3 mt-1">
            <HStack className="items-center gap-1">
              <Star size={12} color={colors.star} fill={colors.star} strokeWidth={0} />
              <Text className="text-typography-600 text-2xs font-semibold">
                {restaurant.rating}
              </Text>
              <Text className="text-typography-400 text-2xs font-medium">
                ({restaurant.reviewCount})
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Clock size={12} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">
                {restaurant.deliveryTime}
              </Text>
            </HStack>
          </HStack>
        </VStack>
      </HStack>
    </PressableScale>
  );
});

SuggestedCard.displayName = "SuggestedCard";

// Carte plat plate (grille 2 colonnes) : image, pastilles sobres, prix accent.
const PopularCard = memo(({ dish }: { dish: PopularDish }) => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.97}
      className="flex-1"
      onPress={() => navigation.navigate("Main", { screen: "FoodDetails" })}
    >
      <VStack className="bg-background-50 rounded-2xl overflow-hidden">
        <View className="relative" style={{ aspectRatio: 4 / 3 }}>
          <FoodImage uri={dish.image} className="w-full h-full" />

          <View className="absolute bottom-2 left-2 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
            <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
            <Text className="text-white text-2xs font-bold">{dish.rating.toFixed(1)}</Text>
          </View>

          {dish.discount
? (
            <View className="absolute top-2 left-2 rounded-full bg-black/45 px-2 py-0.5">
              <Text className="text-white text-2xs font-bold">-{dish.discount}</Text>
            </View>
          )
: null}
        </View>

        <VStack className="px-3 py-3 gap-1">
          <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
            {dish.name}
          </Text>
          <HStack className="items-center gap-1">
            <Store size={12} color={colors.iconMuted} strokeWidth={1.8} />
            <Text className="text-typography-500 text-2xs font-medium flex-1" numberOfLines={1}>
              {dish.description}
            </Text>
          </HStack>

          <HStack className="items-center justify-between mt-1">
            <HStack className="items-center gap-1.5">
              <Text className="text-primary-500 text-sm font-bold">{dish.price}</Text>
              {dish.originalPrice
? (
                <Text className="text-typography-400 text-2xs font-medium line-through">
                  {dish.originalPrice}
                </Text>
              )
: null}
            </HStack>

            <PressableScale
              scaleTo={0.85}
              className="w-7 h-7 bg-primary-500 rounded-full items-center justify-center"
              hitSlop={8}
            >
              <Plus size={15} color={colors.onBrand} strokeWidth={2.4} />
            </PressableScale>
          </HStack>
        </VStack>
      </VStack>
    </PressableScale>
  );
});

PopularCard.displayName = "PopularCard";

const recentKeywords: Keyword[] = [
  { id: 1, text: "Burger", trending: true },
  { id: 2, text: "Sandwich", trending: false },
  { id: 3, text: "Pizza", trending: true },
  { id: 4, text: "Sushi", trending: false },
  { id: 5, text: "Pasta", trending: true },
];

const suggestedRestaurants: SuggestedRestaurant[] = [
  {
    id: 1,
    name: "Pansi Restaurant",
    subtitle: "Italien • Cuisine européenne",
    rating: 4.7,
    reviewCount: "2.1k",
    deliveryTime: "25-30 min",
    isFree: true,
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&h=200&fit=crop",
    isPromoted: true,
  },
  {
    id: 2,
    name: "American Spicy Burger",
    subtitle: "Burgers • Fast-food • Américain",
    rating: 4.3,
    reviewCount: "892",
    deliveryTime: "20-25 min",
    isFree: false,
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop",
    isPromoted: false,
  },
  {
    id: 3,
    name: "Cafenio Coffee Club",
    subtitle: "Café • Desserts • Brunch",
    rating: 4.0,
    reviewCount: "456",
    deliveryTime: "15-20 min",
    isFree: false,
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=200&h=200&fit=crop",
    isPromoted: false,
  },
];

const popularFastFood: PopularDish[] = [
  {
    id: 1,
    name: "European Pizza",
    description: "Uttora Coffee House",
    price: "$12.99",
    originalPrice: "$15.99",
    discount: "20%",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=240&fit=crop",
  },
  {
    id: 2,
    name: "Buffalo Pizza",
    description: "Cafenio Coffee Club",
    price: "$14.50",
    originalPrice: null,
    discount: null,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&h=240&fit=crop",
  },
];

const SearchScreen = () => {
  const navigation = useNavigation<StackNavigation>();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const onScroll = useTabBarScrollHandler();

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification title="Recherche" onBack={() => navigation.goBack()} />

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View className="px-5 pt-3 mb-6">
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher un plat, un restaurant"
          />
        </View>

        {/* Recherches récentes */}
        <View className="mb-7">
          <SectionHeader
            title="Recherches récentes"
            subtitle="Ton historique"
            actionLabel="Effacer"
            onActionPress={() => setSearchQuery("")}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {recentKeywords.map((keyword) => (
              <KeywordChip key={keyword.id} keyword={keyword} />
            ))}
          </ScrollView>
        </View>

        {/* Restaurants suggérés */}
        <View className="mb-7">
          <SectionHeader title="Restaurants suggérés" subtitle="Sélectionnés pour toi" />
          <View className="px-5">
            {suggestedRestaurants.map((restaurant) => (
              <SuggestedCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </View>
        </View>

        {/* Plats populaires */}
        <View>
          <SectionHeader title="Plats populaires" subtitle="Les plus commandés" />
          <HStack className="px-5 gap-3">
            {popularFastFood.map((dish) => (
              <PopularCard key={dish.id} dish={dish} />
            ))}
          </HStack>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

export default SearchScreen;
