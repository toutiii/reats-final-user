import { View } from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Star, Clock, TrendingUp, Flame, MapPin, Heart } from "lucide-react-native";
import { StackNavigation } from "@/types/navigation";
import { Restaurant } from "@/types/restaurant";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import PromoBadge from "@/components/common/promo-badge";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectIsFavorite, toggleFavorite } from "@/store/slices/favorites";
import { useTheme } from "@/theme";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

/** Carte restaurant — grammaire plate : image large, pastilles sobres, méta fine. */
const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector(selectIsFavorite("restaurant", restaurant.id));
  const isFree = restaurant.deliveryFee === "Free";

  return (
    <PressableScale
      className="mb-3"
      scaleTo={0.98}
      onPress={() =>
        navigation.navigate("Main", {
          screen: "RestaurantDetails",
          params: { restaurantId: restaurant.id },
        })
      }
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, ${restaurant.cuisine}, noté ${restaurant.rating}`}
    >
      <VStack className="bg-background-50 rounded-2xl overflow-hidden">
        <View className="relative" style={{ aspectRatio: 16 / 9 }}>
          <FoodImage uri={restaurant.image} className="w-full h-full" />

          {(restaurant.isNew || restaurant.isTrending || restaurant.promo) && (
            <View className="absolute top-2.5 left-2.5 flex-row gap-1.5">
              {restaurant.promo
? <PromoBadge label={restaurant.promo} />
: null}
              {restaurant.isTrending && (
                <View className="flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
                  <TrendingUp size={10} color="#FFFFFF" strokeWidth={2.2} />
                  <Text className="text-white text-2xs font-bold">Populaire</Text>
                </View>
              )}
              {restaurant.isNew && (
                <View className="flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
                  <Flame size={10} color="#FFFFFF" strokeWidth={2.2} />
                  <Text className="text-white text-2xs font-bold">Nouveau</Text>
                </View>
              )}
            </View>
          )}

          <View className="absolute bottom-2.5 left-2.5 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
            <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
            <Text className="text-white text-2xs font-bold">{restaurant.rating}</Text>
          </View>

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
        </View>

        <VStack className="px-3.5 py-3 gap-1">
          <Text className="text-typography-900 text-[15px] font-bold" numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {restaurant.cuisine}
          </Text>

          <HStack className="items-center gap-x-3 gap-y-1 mt-1 flex-wrap">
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
              className={`text-2xs font-semibold ${
                isFree
? "text-primary-500"
: "text-typography-600"
              }`}
            >
              {isFree
? "Livraison offerte"
: restaurant.deliveryFee}
            </Text>
          </HStack>
        </VStack>
      </VStack>
    </PressableScale>
  );
};

export default RestaurantCard;
