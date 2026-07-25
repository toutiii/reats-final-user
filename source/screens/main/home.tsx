import React from "react";
import { ScrollView, View, SafeAreaView, StatusBar, Pressable } from "react-native";
import Animated from "react-native-reanimated";
import {
  Search,
  Star,
  MapPin,
  Clock,
  ChevronRight,
  Globe,
  Plus,
  Flame,
  Heart,
  ThumbsUp,
  Sparkles,
  Tag,
  BadgePlus,
  Navigation,
  LucideIcon,
} from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import AppHeader from "@/components/common/app-header";
import CountryFlag from "@/components/common/country-flag";
import CategoryIcon from "@/components/common/category-icon";
import PromoBadge from "@/components/common/promo-badge";
import { products } from "@/mocks/products";
import { restaurants } from "@/mocks/restaurants";
import { countries } from "@/mocks/countries";
import { cravings, Craving } from "@/mocks/cravings";
import { Product } from "@/types/product";
import { Restaurant } from "@/types/restaurant";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addItem } from "@/store/slices/cart";
import { selectIsFavorite, toggleFavorite } from "@/store/slices/favorites";
import { useTheme } from "@/theme";
import { useTabBarScrollHandler } from "@/components/common/tab-bar/scroll-context";

/** Cuisinier mock (catalogue front sans `cookerID` réel pour l'instant). */
const MOCK_COOKER_ID = 6;

/** Rails métier dérivés des signaux portés par chaque resto. */
const promoRestaurants = restaurants.filter((restaurant) => Boolean(restaurant.promo));
const newRestaurants = restaurants.filter((restaurant) => restaurant.isNew);
/** Distance « 1.2 km » → 1.2, pour trier du plus proche au plus loin. */
const distanceKm = (distance: string): number => parseFloat(distance) || Number.MAX_SAFE_INTEGER;
const nearbyRestaurants = [...restaurants].sort(
  (a, b) => distanceKm(a.distance) - distanceKm(b.distance),
);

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

/** Chip pays : drapeau monochrome (line-art noir) dans le carré, nom dessous. */
const CountryChip: React.FC<{ name: string; code: string; onPress: () => void }> = ({
  name,
  code,
  onPress,
}) => {
  const { colors } = useTheme();
  return (
    <PressableScale scaleTo={0.94} onPress={onPress} className="items-center gap-2 w-[64px]">
      <View className="w-14 h-14 rounded-2xl bg-background-50 items-center justify-center">
        <CountryFlag code={code} color={colors.icon} size={30} />
      </View>
      <Text className="text-typography-700 text-2xs font-medium" numberOfLines={1}>
        {name}
      </Text>
    </PressableScale>
  );
};

/** Chip envie : icône maison (même facture que les drapeaux) dans le carré, nom dessous. */
const CravingChip: React.FC<{ craving: Craving; onPress: () => void }> = ({ craving, onPress }) => {
  const { colors } = useTheme();
  return (
    <PressableScale scaleTo={0.94} onPress={onPress} className="items-center gap-2 w-[64px]">
      <View className="w-14 h-14 rounded-2xl bg-background-50 items-center justify-center">
        <CategoryIcon motif={craving.id} color={colors.icon} size={30} />
      </View>
      <Text className="text-typography-700 text-2xs font-medium" numberOfLines={1}>
        {craving.name}
      </Text>
    </PressableScale>
  );
};

/** Carte plat plate : image, favori, pastille note, prix accent, ajout. */
const DishCard: React.FC<{ product: Product; onPress: () => void }> = ({ product, onPress }) => {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite("dish", product.id));

  const addToCart = () =>
    dispatch(
      addItem({
        cookerId: MOCK_COOKER_ID,
        restaurantName: product.restaurant,
        item: {
          kind: "dish",
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1,
        },
      }),
    );

  return (
    <Pressable onPress={onPress} style={{ width: 176 }}>
      <VStack className="rounded-2xl bg-background-50 overflow-hidden">
        <View style={{ height: 128 }}>
          <FoodImage uri={product.image} className="w-full h-full" />
          {product.promo
? (
            <View className="absolute top-2 left-2">
              <PromoBadge label={product.promo} />
            </View>
          )
: null}
          <PressableScale
            scaleTo={0.85}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/35 items-center justify-center"
            hitSlop={6}
            onPress={() => dispatch(toggleFavorite({ kind: "dish", id: product.id }))}
            accessibilityRole="button"
            accessibilityLabel="Mettre en favori"
          >
            <Heart
              size={15}
              color={isFavorite
? colors.danger
: "#FFFFFF"}
              fill={isFavorite
? colors.danger
: "transparent"}
              strokeWidth={2.2}
            />
          </PressableScale>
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
            <HStack className="items-center gap-1.5">
              <Text className="text-primary-500 text-sm font-bold">{product.price} €</Text>
              {product.oldPrice
? (
                <Text className="text-typography-400 text-2xs line-through">
                  {product.oldPrice} €
                </Text>
              )
: null}
            </HStack>
            <PressableScale
              scaleTo={0.85}
              className="w-7 h-7 rounded-full bg-primary-500 items-center justify-center"
              hitSlop={8}
              onPress={addToCart}
              accessibilityRole="button"
              accessibilityLabel="Ajouter au panier"
            >
              <Plus size={15} color={colors.onBrand} strokeWidth={2.4} />
            </PressableScale>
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
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite("restaurant", restaurant.id));
  const isFree = restaurant.deliveryFee === "Free";
  return (
    <Pressable onPress={onPress} className="mb-3">
      <VStack className="rounded-2xl bg-background-50 overflow-hidden">
        <View style={{ height: 132 }}>
          <FoodImage uri={restaurant.image} className="w-full h-full" />
          <PressableScale
            scaleTo={0.85}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/35 items-center justify-center"
            hitSlop={6}
            onPress={() => dispatch(toggleFavorite({ kind: "restaurant", id: restaurant.id }))}
            accessibilityRole="button"
            accessibilityLabel="Mettre en favori"
          >
            <Heart
              size={15}
              color={isFavorite
? colors.danger
: "#FFFFFF"}
              fill={isFavorite
? colors.danger
: "transparent"}
              strokeWidth={2.2}
            />
          </PressableScale>
          <View className="absolute top-2.5 left-2.5 flex-row gap-1.5">
            {restaurant.promo
? <PromoBadge label={restaurant.promo} />
: null}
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

/** Carte resto compacte pour les rails horizontaux (offres, nouveautés). */
const RestaurantMiniCard: React.FC<{
  restaurant: Restaurant;
  tag?: string;
  onPress: () => void;
}> = ({ restaurant, tag, onPress }) => {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ width: 232 }}>
      <VStack className="rounded-2xl bg-background-50 overflow-hidden">
        <View style={{ height: 112 }}>
          <FoodImage uri={restaurant.image} className="w-full h-full" />
          {tag
? (
            <View className="absolute top-2 left-2">
              <PromoBadge label={tag} />
            </View>
          )
: null}
          <View className="absolute bottom-2 left-2 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
            <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
            <Text className="text-2xs font-bold text-white">{restaurant.rating}</Text>
          </View>
        </View>
        <VStack className="px-3 py-2.5 gap-0.5">
          <Text className="text-typography-900 text-sm font-bold" numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {restaurant.cuisine}
          </Text>
          <HStack className="items-center gap-3 mt-1">
            <HStack className="items-center gap-1">
              <Clock size={11} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">
                {restaurant.deliveryTime}
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <MapPin size={11} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">{restaurant.distance}</Text>
            </HStack>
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
  const onScroll = useTabBarScrollHandler();

  const firstName = customer?.firstname?.trim();

  const goSearch = () => navigation.navigate("Main", { screen: "Search" });
  const goCountry = (countryId: number) =>
    navigation.navigate("Main", { screen: "CategoriesDetails", params: { countryId } });
  const goFoodDetails = (productId: number) =>
    navigation.navigate("Main", { screen: "FoodDetails", params: { productId } });
  const goRestaurant = (restaurantId: number) =>
    navigation.navigate("Main", { screen: "RestaurantDetails", params: { restaurantId } });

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

        {/* Envies du moment (axe transversal aux pays) */}
        <View className="mb-7">
          <SectionHeader title="Une envie&nbsp;?" icon={Sparkles} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
          >
            {cravings.map((craving) => (
              <CravingChip key={craving.id} craving={craving} onPress={goSearch} />
            ))}
          </ScrollView>
        </View>

        {/* Offres du moment (promos en cours) */}
        {promoRestaurants.length > 0
? (
          <View className="mb-7">
            <SectionHeader
              title="Offres du moment"
              icon={Tag}
              onSeeAll={() => navigation.navigate("Main", { screen: "AllRestaurants" })}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {promoRestaurants.map((restaurant) => (
                <RestaurantMiniCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  tag={restaurant.promo}
                  onPress={() => goRestaurant(restaurant.id)}
                />
              ))}
            </ScrollView>
          </View>
        )
: null}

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
              <DishCard key={dish.id} product={dish} onPress={() => goFoodDetails(dish.id)} />
            ))}
          </ScrollView>
        </View>

        {/* Nouveau sur reats (derniers cuisiniers arrivés) */}
        {newRestaurants.length > 0
? (
          <View className="mb-7">
            <SectionHeader
              title="Nouveau sur reats"
              icon={BadgePlus}
              onSeeAll={() => navigation.navigate("Main", { screen: "AllRestaurants" })}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {newRestaurants.map((restaurant) => (
                <RestaurantMiniCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  tag="Nouveau"
                  onPress={() => goRestaurant(restaurant.id)}
                />
              ))}
            </ScrollView>
          </View>
        )
: null}

        {/* Cuisines du monde : exploration par pays (secondaire) */}
        <View className="mb-7">
          <SectionHeader
            title="Cuisines du monde"
            icon={Globe}
            onSeeAll={() => navigation.navigate("Main", { screen: "AllCategories" })}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
          >
            {countries.map((country) => (
              <CountryChip
                key={country.id}
                name={country.name}
                code={country.code}
                onPress={() => goCountry(country.id)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Autour de toi (du plus proche au plus loin) */}
        <View>
          <SectionHeader
            title="Autour de toi"
            icon={Navigation}
            onSeeAll={() => navigation.navigate("Main", { screen: "AllRestaurants" })}
          />
          <View className="px-5">
            {nearbyRestaurants.slice(0, 5).map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} onPress={() => goRestaurant(restaurant.id)} />
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
