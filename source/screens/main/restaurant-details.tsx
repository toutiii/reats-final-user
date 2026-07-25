import React, { useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronLeft,
  MoreHorizontal,
  Star,
  Truck,
  Clock,
  ShoppingBag,
} from "lucide-react-native";
import {
  Actionsheet,
  ActionsheetContent,
  ActionsheetItem,
  ActionsheetItemText,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetBackdrop,
} from "@/components/ui/actionsheet";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import ProductCard from "@/components/common/product-card";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import {
  getRestaurantById,
  dishesForRestaurant,
  restaurantCategories,
  type DishCategory,
} from "@/mocks/catalog";
import { StackNavigation, MainStackParamList } from "@/types/navigation";
import { useTheme } from "@/theme";

const HERO_HEIGHT = 300;

const RestaurantDetailsScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const route = useRoute<RouteProp<MainStackParamList, "RestaurantDetails">>();
  const restaurant = getRestaurantById(route.params?.restaurantId);
  const categories = restaurantCategories(restaurant.id);
  const menu = dishesForRestaurant(restaurant.id);
  const heroImages = [restaurant.image];

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [showActionsheet, setShowActionsheet] = useState(false);

  const handleClose = () => setShowActionsheet(false);
  const handleCategorySelect = (categoryId: string) => setSelectedCategory(categoryId);

  const selectedCategoryData = categories.find((cat) => cat.id === selectedCategory);
  const visibleDishes =
    selectedCategory === "all"
? menu
: menu.filter((dish) => dish.subcategory === selectedCategory);

  const isFreeDelivery = restaurant.deliveryFee === "Free";
  const deliveryLabel = isFreeDelivery
? "Livraison offerte"
: restaurant.deliveryFee;

  const CategoryButton: React.FC<{ category: DishCategory }> = ({ category }) => {
    const active = selectedCategory === category.id;
    return (
      <PressableScale
        scaleTo={0.95}
        className={`px-4 h-9 rounded-full items-center justify-center ${
          active
? "bg-primary-500"
: "bg-background-50"
        }`}
        onPress={() => handleCategorySelect(category.id)}
      >
        <Text
          className={`text-xs font-semibold ${
            active
? "text-white"
: "text-typography-600"
          }`}
        >
          {category.name}
        </Text>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      {/* Contrôles flottants sur le héros */}
      <View
        style={{ top: insets.top + 6 }}
        className="absolute left-0 right-0 px-5 z-50"
      >
        <HStack className="items-center justify-between">
          <PressableScale
            scaleTo={0.9}
            className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={20} color="#FFFFFF" strokeWidth={2} />
          </PressableScale>

          <PressableScale
            scaleTo={0.9}
            className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            onPress={() => setShowActionsheet(true)}
          >
            <MoreHorizontal size={20} color="#FFFFFF" strokeWidth={2} />
          </PressableScale>
        </HStack>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Héros */}
        <View>
          <FoodImage
            uri={heroImages[currentImageIndex]}
            style={{ height: HERO_HEIGHT }}
            className="w-full"
            gradient
            gradientOpacity={0.3}
          />
          {heroImages.length > 1
? (
            <HStack className="items-center justify-center gap-2 absolute bottom-10 left-0 right-0">
              {heroImages.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  className={`h-1.5 rounded-full ${
                    index === currentImageIndex
? "w-6 bg-white"
: "w-1.5 bg-white/50"
                  }`}
                  onPress={() => setCurrentImageIndex(index)}
                  activeOpacity={0.8}
                />
              ))}
            </HStack>
          )
: null}
        </View>

        {/* Feuille de contenu qui chevauche le héros */}
        <View className="bg-background-0 rounded-t-3xl -mt-6 pt-6 px-5">
          <View className="w-10 h-1 rounded-full bg-background-100 self-center mb-5" />

          <Text className="text-typography-900 text-xl font-bold mb-3">
            {restaurant.name}
          </Text>

          <HStack className="items-center gap-4 mb-3">
            <HStack className="items-center gap-1">
              <Star size={14} color={colors.star} fill={colors.star} strokeWidth={0} />
              <Text className="text-typography-900 text-sm font-bold">
                {restaurant.rating}
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Truck size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text
                className={`text-2xs font-semibold ${
                  isFreeDelivery
? "text-primary-500"
: "text-typography-600"
                }`}
              >
                {deliveryLabel}
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Clock size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-semibold">
                {restaurant.deliveryTime}
              </Text>
            </HStack>
          </HStack>

          <Text className="text-typography-500 text-sm font-medium leading-5 mb-5">
            {restaurant.cuisine}
          </Text>

          {/* Filtres catégories */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 20, gap: 8 }}
            className="mb-5 -mx-5 px-5"
          >
            {categories.map((category) => (
              <CategoryButton key={category.id} category={category} />
            ))}
          </ScrollView>

          <Text className="text-typography-900 text-base font-bold mb-4">
            {selectedCategoryData?.name}{" "}
            {selectedCategoryData?.count
? (
              <Text className="text-typography-400 font-bold">
                ({selectedCategoryData.count})
              </Text>
            )
: null}
          </Text>

          {/* Grille produits */}
          <View className="flex-row flex-wrap justify-between">
            {visibleDishes.map((dish) => (
              <ProductCard key={dish.id} product={dish} imageAspect={4 / 3} />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Barre panier sticky */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-background-0 border-t border-background-100"
      >
        <PressableScale
          scaleTo={0.97}
          className="h-14 bg-primary-500 rounded-xl flex-row items-center justify-center"
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Cart",
              params: { paddingBottom: false },
            })
          }
        >
          <ShoppingBag size={18} color={colors.onBrand} strokeWidth={2} />
          <Text className="text-white text-sm font-semibold ml-2">
            Voir mon panier
          </Text>
        </PressableScale>
      </View>

      <Actionsheet isOpen={showActionsheet} onClose={handleClose}>
        <ActionsheetBackdrop />
        <ActionsheetContent className="min-h-36">
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>
          <ActionsheetItem onPress={handleClose}>
            <ActionsheetItemText>Partager</ActionsheetItemText>
          </ActionsheetItem>
          <ActionsheetItem onPress={handleClose}>
            <ActionsheetItemText>Ajouter aux favoris</ActionsheetItemText>
          </ActionsheetItem>
          <ActionsheetItem onPress={handleClose}>
            <ActionsheetItemText>Signaler</ActionsheetItemText>
          </ActionsheetItem>
        </ActionsheetContent>
      </Actionsheet>
    </View>
  );
};

export default RestaurantDetailsScreen;
