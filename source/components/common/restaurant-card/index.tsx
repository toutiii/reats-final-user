import { View, Text } from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";
import { HStack } from "@/components/ui/hstack";
import { Star, Clock, Award, TrendingUp, Flame, MapPin } from "lucide-react-native";
import { StackNavigation } from "@/types/navigation";
import { Restaurant } from "@/types/restaurant";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  const navigation = useNavigation<StackNavigation>();
  const isFree = restaurant.deliveryFee === "Free";

  return (
    <PressableScale
      className="mb-5"
      scaleTo={0.98}
      onPress={() => navigation.navigate("Main", { screen: "RestaurantDetails" })}
    >
      <View
        className="bg-white rounded-3xl overflow-hidden"
        style={{
          shadowColor: "#0f172a",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.08,
          shadowRadius: 18,
          elevation: 4,
        }}
      >
        <View className="relative">
          <FoodImage
            uri={restaurant.image}
            className="w-full"
            style={{ aspectRatio: 16 / 10 }}
            gradient
            gradientOpacity={0.35}
          />

          {(restaurant.isNew || restaurant.isFeatured || restaurant.isTrending) && (
            <View className="absolute top-3 left-3 flex-row">
              {restaurant.isFeatured && (
                <View className="bg-orange-500 px-2.5 py-1 rounded-full mr-2 flex-row items-center">
                  <Award size={11} color="white" strokeWidth={2.4} />
                  <Text className="text-white text-[11px] font-extrabold ml-1 tracking-wide">
                    EN VEDETTE
                  </Text>
                </View>
              )}
              {restaurant.isTrending && (
                <View className="bg-amber-500 px-2.5 py-1 rounded-full mr-2 flex-row items-center">
                  <TrendingUp size={11} color="white" strokeWidth={2.4} />
                  <Text className="text-white text-[11px] font-extrabold ml-1 tracking-wide">
                    TENDANCE
                  </Text>
                </View>
              )}
              {restaurant.isNew && (
                <View className="bg-emerald-500 px-2.5 py-1 rounded-full flex-row items-center">
                  <Flame size={11} color="white" strokeWidth={2.4} />
                  <Text className="text-white text-[11px] font-extrabold ml-1 tracking-wide">
                    NOUVEAU
                  </Text>
                </View>
              )}
            </View>
          )}

          <View className="absolute bottom-3 left-3 bg-white/95 rounded-full px-2.5 py-1 flex-row items-center">
            <Star size={13} color="#f59e0b" fill="#f59e0b" strokeWidth={0} />
            <Text className="text-gray-900 font-extrabold ml-1 text-[13px]">
              {restaurant.rating}
            </Text>
          </View>
        </View>

        <View className="p-4">
          <Text
            className="text-gray-900 text-[17px] font-extrabold leading-6 tracking-tight"
            numberOfLines={1}
          >
            {restaurant.name}
          </Text>
          <Text
            className="text-gray-500 text-[13px] font-medium mt-0.5 mb-3 leading-5"
            numberOfLines={1}
          >
            {restaurant.cuisine}
          </Text>

          <HStack className="items-center">
            <HStack className="items-center">
              <View
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isFree ? "bg-emerald-500" : "bg-orange-500"
                }`}
              />
              <Text
                className={`text-[13px] font-bold ${
                  isFree ? "text-emerald-600" : "text-orange-600"
                }`}
              >
                {isFree ? "Livraison offerte" : restaurant.deliveryFee}
              </Text>
            </HStack>

            <View className="w-1 h-1 rounded-full bg-gray-300 mx-2.5" />

            <HStack className="items-center">
              <Clock size={13} color="#9ca3af" strokeWidth={2} />
              <Text className="text-gray-500 text-[13px] font-semibold ml-1">
                {restaurant.deliveryTime}
              </Text>
            </HStack>

            <View className="w-1 h-1 rounded-full bg-gray-300 mx-2.5" />

            <HStack className="items-center">
              <MapPin size={13} color="#9ca3af" strokeWidth={2} />
              <Text className="text-gray-500 text-[13px] font-semibold ml-1">
                {restaurant.distance}
              </Text>
            </HStack>
          </HStack>
        </View>
      </View>
    </PressableScale>
  );
};

export default RestaurantCard;
