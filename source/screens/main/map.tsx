import React, { useState } from "react";
import { View, Platform } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Search, Star, Clock, MapPin, X } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { restaurants } from "@/mocks/restaurants";
import { Restaurant } from "@/types/restaurant";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";

/** Centre de carte (Paris) et positions mock des restaurants autour. */
const REGION = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 0.055,
  longitudeDelta: 0.055,
};

const OFFSETS = [
  { lat: 0.012, lng: -0.016 },
  { lat: -0.009, lng: 0.02 },
  { lat: 0.02, lng: 0.011 },
  { lat: -0.016, lng: -0.012 },
  { lat: 0.005, lng: 0.026 },
  { lat: -0.021, lng: 0.006 },
];

const POINTS = restaurants.map((restaurant, index) => ({
  restaurant,
  coordinate: {
    latitude: REGION.latitude + OFFSETS[index % OFFSETS.length].lat,
    longitude: REGION.longitude + OFFSETS[index % OFFSETS.length].lng,
  },
}));

const MapScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [selected, setSelected] = useState<Restaurant | null>(null);

  const goSearch = () => navigation.navigate("Main", { screen: "Search" });
  const goRestaurant = () => navigation.navigate("Main", { screen: "RestaurantDetails" });

  return (
    <View className="flex-1 bg-background-0">
      <MapView
        provider={Platform.OS === "android"
? PROVIDER_GOOGLE
: PROVIDER_DEFAULT}
        style={{ flex: 1 }}
        initialRegion={REGION}
        onPress={() => setSelected(null)}
      >
        {POINTS.map(({ restaurant, coordinate }) => {
          const active = selected?.id === restaurant.id;
          return (
            <Marker
              key={restaurant.id}
              coordinate={coordinate}
              onPress={() => setSelected(restaurant)}
            >
              <View
                className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 border-2 border-white ${
                  active
? "bg-primary-600"
: "bg-primary-500"
                }`}
              >
                <Star size={10} color="#FFFFFF" fill="#FFFFFF" strokeWidth={0} />
                <Text className="text-white text-2xs font-bold">{restaurant.rating}</Text>
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Bulle de recherche flottante */}
      <View style={{ top: insets.top + 8 }} className="absolute left-4 right-4">
        <PressableScale scaleTo={0.98} onPress={goSearch}>
          <HStack className="items-center bg-background-0 rounded-full px-4 h-12 border border-background-100">
            <Search size={18} color={colors.iconMuted} strokeWidth={1.8} />
            <Text className="ml-3 flex-1 text-typography-500 text-sm" numberOfLines={1}>
              Rechercher un restaurant
            </Text>
            <View className="w-8 h-8 rounded-full bg-primary-500 items-center justify-center">
              <MapPin size={15} color={colors.onBrand} strokeWidth={2.2} />
            </View>
          </HStack>
        </PressableScale>
      </View>

      {/* Aperçu du restaurant sélectionné */}
      {selected
? (
        <View
          style={{ bottom: insets.bottom + 96 }}
          className="absolute left-4 right-4"
        >
          <View className="bg-background-0 rounded-2xl p-3 border border-background-100">
            <HStack className="items-center">
              <FoodImage uri={selected.image} className="w-16 h-16 rounded-xl" />
              <VStack className="flex-1 ml-3 gap-0.5">
                <HStack className="items-center justify-between">
                  <Text className="text-typography-900 text-sm font-bold flex-1" numberOfLines={1}>
                    {selected.name}
                  </Text>
                  <PressableScale
                    scaleTo={0.9}
                    onPress={() => setSelected(null)}
                    className="w-6 h-6 rounded-full bg-background-50 items-center justify-center ml-2"
                  >
                    <X size={13} color={colors.iconMuted} strokeWidth={2.2} />
                  </PressableScale>
                </HStack>
                <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
                  {selected.cuisine}
                </Text>
                <HStack className="items-center gap-3 mt-0.5">
                  <HStack className="items-center gap-1">
                    <Star size={12} color={colors.star} fill={colors.star} strokeWidth={0} />
                    <Text className="text-typography-700 text-2xs font-semibold">
                      {selected.rating}
                    </Text>
                  </HStack>
                  <HStack className="items-center gap-1">
                    <Clock size={12} color={colors.iconMuted} strokeWidth={1.8} />
                    <Text className="text-typography-500 text-2xs font-medium">
                      {selected.deliveryTime}
                    </Text>
                  </HStack>
                  <Text className="text-typography-500 text-2xs font-medium">
                    {selected.distance}
                  </Text>
                </HStack>
              </VStack>
            </HStack>

            <PressableScale
              scaleTo={0.98}
              onPress={goRestaurant}
              className="h-11 bg-primary-500 rounded-xl items-center justify-center mt-3"
            >
              <Text className="text-white text-sm font-semibold">Voir le restaurant</Text>
            </PressableScale>
          </View>
        </View>
      )
: null}
    </View>
  );
};

export default MapScreen;
