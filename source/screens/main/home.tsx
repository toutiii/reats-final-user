import React, { memo } from "react";
import {
  ScrollView,
  View,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import Animated from "react-native-reanimated";
import {
  Menu,
  ChevronDown,
  Bell,
  Clock,
  ChevronRight,
  MapPin,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import SearchBar from "@/components/common/search-bar";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { enter, fadeIn } from "@/constants/motion";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";

// Restaurant card component
const RestaurantCard = memo(
  ({ restaurant, index }: { restaurant: any; index: number }) => {
    const navigation = useNavigation<StackNavigation>();
    const isFree = restaurant.deliveryInfo === "Free";

    return (
      <Animated.View entering={enter(4 + index)} className="mb-5">
        <PressableScale
          scaleTo={0.98}
          onPress={() =>
            navigation.navigate("Main", { screen: "RestaurantDetails" })
          }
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
              <View className="absolute bottom-3 left-3 bg-white/95 rounded-full px-2.5 py-1 flex-row items-center">
                <Text className="text-amber-500 text-[13px] mr-0.5">★</Text>
                <Text className="text-gray-900 font-extrabold text-[13px]">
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
                    {isFree ? "Livraison offerte" : restaurant.deliveryInfo}
                  </Text>
                </HStack>

                <View className="w-1 h-1 rounded-full bg-gray-300 mx-2.5" />

                <HStack className="items-center">
                  <Clock size={13} color="#9ca3af" strokeWidth={2} />
                  <Text className="text-gray-500 text-[13px] font-semibold ml-1">
                    {restaurant.time}
                  </Text>
                </HStack>
              </HStack>
            </View>
          </View>
        </PressableScale>
      </Animated.View>
    );
  }
);

RestaurantCard.displayName = "RestaurantCard";

// Category button component
const CategoryButton = memo(
  ({ category, index }: { category: any; index: number }) => {
    const navigation = useNavigation<StackNavigation>();

    return (
      <Animated.View entering={enter(2 + index)}>
        <PressableScale
          scaleTo={0.94}
          className={`mr-2.5 px-5 py-2.5 rounded-2xl ${
            category.active ? "bg-orange-500" : "bg-gray-100"
          }`}
          onPress={() =>
            navigation.navigate("Main", { screen: "CategoriesDetails" })
          }
        >
          <Text
            className={`font-bold text-sm ${
              category.active ? "text-white" : "text-gray-700"
            }`}
          >
            {category.name}
          </Text>
        </PressableScale>
      </Animated.View>
    );
  }
);

CategoryButton.displayName = "CategoryButton";

const HomeScreen = () => {
  const navigation = useNavigation<StackNavigation>();

  const categories = [
    { id: 1, name: "Tout", active: true },
    { id: 2, name: "Hot Dog", active: false },
    { id: 3, name: "Burger", active: false },
    { id: 4, name: "Pizza", active: false },
  ];

  const restaurants = [
    {
      id: 1,
      name: "Rose Garden Restaurant",
      cuisine: "Burger • Chicken • Riche • Wings",
      rating: 4.7,
      deliveryInfo: "Free",
      time: "20 min",
      image:
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=200&fit=crop",
    },
    {
      id: 2,
      name: "Golden Palace",
      cuisine: "Chinese • Asian • Noodles",
      rating: 4.5,
      deliveryInfo: "$2.99",
      time: "25 min",
      image:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop",
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* Header */}
      <Animated.View
        entering={fadeIn(300)}
        className="bg-white border-b border-gray-100"
      >
        <HStack className="justify-between items-center px-5 py-3.5">
          <TouchableOpacity
            className="w-11 h-11 items-center justify-center rounded-2xl bg-gray-50 active:bg-gray-100"
            activeOpacity={0.7}
          >
            <Menu size={22} color="#1f2937" strokeWidth={2} />
          </TouchableOpacity>

          <VStack className="flex-1 ml-3.5">
            <HStack className="items-center mb-0.5">
              <MapPin size={11} color="#FF7622" strokeWidth={2.6} />
              <Text className="text-orange-500 text-[11px] font-extrabold uppercase tracking-[1.2px] ml-1">
                Livrer à
              </Text>
            </HStack>
            <TouchableOpacity activeOpacity={0.7}>
              <HStack className="items-center">
                <Text className="text-gray-900 font-bold text-[15px]">
                  Halal Lab office
                </Text>
                <ChevronDown
                  size={15}
                  color="#6b7280"
                  className="ml-1"
                  strokeWidth={2.4}
                />
              </HStack>
            </TouchableOpacity>
          </VStack>

          <TouchableOpacity
            className="relative active:scale-95"
            activeOpacity={0.8}
            onPress={() =>
              navigation.navigate("Main", { screen: "Notifications" })
            }
          >
            <View className="bg-gray-900 rounded-2xl w-11 h-11 items-center justify-center">
              <Bell size={19} color="white" strokeWidth={2} />
            </View>
            <View className="absolute -top-1 -right-1 bg-orange-500 rounded-full w-5 h-5 items-center justify-center border-2 border-white">
              <Text className="text-white text-[10px] font-extrabold">2</Text>
            </View>
          </TouchableOpacity>
        </HStack>
      </Animated.View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* Greeting */}
        <Animated.View entering={enter(0)} className="px-5 pt-6 pb-5">
          <Text className="text-gray-500 text-[15px] font-medium">
            Salut Halal 👋
          </Text>
          <Text className="text-gray-900 text-[26px] font-extrabold tracking-tight leading-9 mt-0.5">
            Que veux-tu manger ?
          </Text>
        </Animated.View>

        {/* Search Bar */}
        <Animated.View entering={enter(1)} className="px-5">
          <SearchBar />
        </Animated.View>

        {/* Categories Section */}
        <View className="mt-7 mb-7">
          <Animated.View entering={enter(2)} className="px-5">
            <HStack className="justify-between items-center mb-4">
              <Heading className="text-gray-900 font-extrabold tracking-tight">
                Catégories
              </Heading>
              <TouchableOpacity
                className="flex-row items-center active:opacity-60"
                activeOpacity={0.7}
                onPress={() =>
                  navigation.navigate("Main", { screen: "AllCategories" })
                }
              >
                <Text className="text-orange-500 text-sm font-bold mr-0.5">
                  Voir tout
                </Text>
                <ChevronRight size={15} color="#FF7622" strokeWidth={2.4} />
              </TouchableOpacity>
            </HStack>
          </Animated.View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20, paddingRight: 20 }}
          >
            {categories.map((category, index) => (
              <CategoryButton key={category.id} category={category} index={index} />
            ))}
          </ScrollView>
        </View>

        {/* Restaurants Section */}
        <View className="px-5">
          <Animated.View entering={enter(3)}>
            <HStack className="justify-between items-center mb-4">
              <Heading className="text-gray-900 font-extrabold tracking-tight">
                Restaurants ouverts
              </Heading>
              <TouchableOpacity
                className="flex-row items-center active:opacity-60"
                activeOpacity={0.7}
                onPress={() =>
                  navigation.navigate("Main", { screen: "AllRestaurants" })
                }
              >
                <Text className="text-orange-500 text-sm font-bold mr-0.5">
                  Voir tout
                </Text>
                <ChevronRight size={15} color="#FF7622" strokeWidth={2.4} />
              </TouchableOpacity>
            </HStack>
          </Animated.View>

          {restaurants.map((restaurant, index) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} index={index} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;
