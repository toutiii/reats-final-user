import React, { useState } from "react";
import { ScrollView, View, SafeAreaView, StatusBar, Pressable } from "react-native";
import Animated from "react-native-reanimated";
import {
  Search,
  Star,
  MapPin,
  Clock,
  ChevronRight,
  UtensilsCrossed,
  Beef,
  Pizza,
  Fish,
  Soup,
  IceCream,
  Plus,
  Flame,
  ThumbsUp,
  LucideIcon,
} from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import AppHeader from "@/components/common/app-header";
import { products } from "@/mocks/products";
import { restaurants } from "@/mocks/restaurants";
import { Product } from "@/types/product";
import { Restaurant } from "@/types/restaurant";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme";
import { useTabBarScrollHandler } from "@/components/common/tab-bar/scroll-context";

type Category = { id: number; name: string; icon: LucideIcon };

const CATEGORIES: Category[] = [
  { id: 1, name: "Tout", icon: UtensilsCrossed },
  { id: 2, name: "Burger", icon: Beef },
  { id: 3, name: "Pizza", icon: Pizza },
  { id: 4, name: "Sushi", icon: Fish },
  { id: 5, name: "Pâtes", icon: Soup },
  { id: 6, name: "Dessert", icon: IceCream },
];

/** Titre de section : icône accent + libellé, action « Voir tout » discrète. */
const SectionHeader: React.FC<{ title: string; icon: LucideIcon; onSeeAll?: () => void }> = ({
  title,
  icon: Icon,
  onSeeAll,
}) => {
  const { colors } = useTheme();
  return (
    <HStack className="items-center justify-between px-5 mb-3.5">
      <HStack className="items-center gap-2">
        <Icon size={17} color={colors.brand} strokeWidth={2} />
        <Text className="text-typography-900 text-base font-bold">{title}</Text>
      </HStack>
      {onSeeAll
? (
        <Pressable onPress={onSeeAll} hitSlop={8}>
          <HStack className="items-center gap-0.5">
            <Text className="text-primary-500 text-xs font-semibold">Voir tout</Text>
            <ChevronRight size={14} color={colors.brand} strokeWidth={2} />
          </HStack>
        </Pressable>
      )
: null}
    </HStack>
  );
};

/** Chip catégorie plat : tuile plate, teintée si active. */
const CategoryChip: React.FC<{ category: Category; active: boolean; onPress: () => void }> = ({
  category,
  active,
  onPress,
}) => {
  const { colors } = useTheme();
  const Icon = category.icon;
  return (
    <PressableScale scaleTo={0.94} onPress={onPress} className="items-center gap-2 w-[62px]">
      <View
        className={`w-14 h-14 rounded-2xl items-center justify-center ${
          active
? "bg-primary-500"
: "bg-background-50"
        }`}
      >
        <Icon size={22} color={active
? colors.onBrand
: colors.icon} strokeWidth={2} />
      </View>
      <Text
        className={`text-2xs ${active
? "text-typography-900 font-bold"
: "text-typography-600 font-medium"}`}
        numberOfLines={1}
      >
        {category.name}
      </Text>
    </PressableScale>
  );
};

/** Carte plat plate : image, pastille note, prix accent, ajout. */
const DishCard: React.FC<{ product: Product; onPress: () => void }> = ({ product, onPress }) => {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ width: 176 }}>
      <VStack className="rounded-2xl bg-background-50 overflow-hidden">
        <View style={{ height: 128 }}>
          <FoodImage uri={product.image} className="w-full h-full" />
          {typeof product.rating === "number"
? (
            <View className="absolute bottom-2 left-2 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
              <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
              <Text className="text-2xs font-bold text-white">{product.rating.toFixed(1)}</Text>
            </View>
          )
: null}
        </View>
        <VStack className="px-3 py-3 gap-1">
          <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
            {product.name}
          </Text>
          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {product.restaurant}
          </Text>
          <HStack className="items-center justify-between mt-1">
            <Text className="text-primary-500 text-sm font-bold">{product.price} €</Text>
            <View className="w-7 h-7 rounded-full bg-primary-500 items-center justify-center">
              <Plus size={15} color={colors.onBrand} strokeWidth={2.4} />
            </View>
          </HStack>
        </VStack>
      </VStack>
    </Pressable>
  );
};

/** Carte restaurant plate : image large, pastilles, méta fine. */
const RestaurantCard: React.FC<{ restaurant: Restaurant; onPress: () => void }> = ({
  restaurant,
  onPress,
}) => {
  const { colors } = useTheme();
  const isFree = restaurant.deliveryFee === "Free";
  return (
    <Pressable onPress={onPress} className="mb-3">
      <VStack className="rounded-2xl bg-background-50 overflow-hidden">
        <View style={{ height: 132 }}>
          <FoodImage uri={restaurant.image} className="w-full h-full" />
          <View className="absolute top-2.5 left-2.5 flex-row gap-1.5">
            {restaurant.isNew
? (
              <View className="flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
                <Flame size={10} color="#FFFFFF" strokeWidth={2.2} />
                <Text className="text-2xs font-bold text-white">Nouveau</Text>
              </View>
            )
: null}
            {restaurant.isTrending
? (
              <View className="flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
                <ThumbsUp size={10} color="#FFFFFF" strokeWidth={2.2} />
                <Text className="text-2xs font-bold text-white">Populaire</Text>
              </View>
            )
: null}
          </View>
          <View className="absolute bottom-2.5 left-2.5 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
            <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
            <Text className="text-2xs font-bold text-white">{restaurant.rating}</Text>
          </View>
        </View>
        <VStack className="px-3.5 py-3 gap-1">
          <Text className="text-typography-900 text-[15px] font-bold" numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {restaurant.cuisine}
          </Text>
          <HStack className="items-center gap-3 mt-1">
            <HStack className="items-center gap-1">
              <Clock size={12} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">
                {restaurant.deliveryTime}
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <MapPin size={12} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">
                {restaurant.distance}
              </Text>
            </HStack>
            <Text
              className={`text-2xs font-semibold ${isFree
? "text-primary-500"
: "text-typography-600"}`}
            >
              {isFree
? "Livraison offerte"
: restaurant.deliveryFee}
            </Text>
          </HStack>
        </VStack>
      </VStack>
    </Pressable>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<StackNavigation>();
  const { statusBarStyle, colors } = useTheme();
  const customer = useAppSelector((state) => state.auth.customer);
  const [activeCategory, setActiveCategory] = useState<number>(1);
  const onScroll = useTabBarScrollHandler();

  const firstName = customer?.firstname?.trim();

  const goSearch = () => navigation.navigate("Main", { screen: "Search" });
  const goFoodDetails = () => navigation.navigate("Main", { screen: "FoodDetails" });
  const goRestaurant = () => navigation.navigate("Main", { screen: "RestaurantDetails" });

  return (
    <SafeAreaView className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <AppHeader />

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Accroche compacte */}
        <View className="px-5 pt-1 pb-4">
          <Text className="text-typography-400 text-2xs font-semibold uppercase tracking-wider">
            {firstName
? `Bonjour ${firstName}`
: "Bonjour"}
          </Text>
          <Text className="text-typography-900 text-xl font-bold mt-1">
            Que veux-tu manger&nbsp;?
          </Text>
        </View>

        {/* Recherche plate */}
        <View className="px-5 mb-6">
          <Pressable onPress={goSearch}>
            <HStack className="items-center rounded-xl bg-background-50 px-4 py-3.5">
              <Search size={18} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="ml-3 flex-1 text-typography-500 text-sm" numberOfLines={1}>
                Rechercher un plat, un restaurant
              </Text>
            </HStack>
          </Pressable>
        </View>

        {/* Catégories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
          className="mb-7"
        >
          {CATEGORIES.map((category) => (
            <CategoryChip
              key={category.id}
              category={category}
              active={category.id === activeCategory}
              onPress={() => setActiveCategory(category.id)}
            />
          ))}
        </ScrollView>

        {/* Plats populaires */}
        <View className="mb-7">
          <SectionHeader
            title="Plats populaires"
            icon={Flame}
            onSeeAll={() => navigation.navigate("Main", { screen: "AllRestaurants" })}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          >
            {products.map((dish) => (
              <DishCard key={dish.id} product={dish} onPress={goFoodDetails} />
            ))}
          </ScrollView>
        </View>

        {/* Restaurants ouverts */}
        <View>
          <SectionHeader
            title="Restaurants ouverts"
            icon={UtensilsCrossed}
            onSeeAll={() => navigation.navigate("Main", { screen: "AllRestaurants" })}
          />
          <View className="px-5">
            {restaurants.slice(0, 5).map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} onPress={goRestaurant} />
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
