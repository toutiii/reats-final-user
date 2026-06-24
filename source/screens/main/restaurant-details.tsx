import React, { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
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
import { useNavigation } from "@react-navigation/native";
import { Heading } from "@/components/ui/heading";
import ProductCard from "@/components/common/product-card";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { enter } from "@/constants/motion";
import { products } from "@/mocks/products";
import { StackNavigation } from "@/types/navigation";
import { Category } from "@/types/restaurant";
import { restaurant } from "@/mocks/restaurants";

const HERO_HEIGHT = 340;

const RestaurantDetailsScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string>("burger");
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [showActionsheet, setShowActionsheet] = useState(false);

  const handleClose = () => setShowActionsheet(false);
  const handleCategorySelect = (categoryId: string) => setSelectedCategory(categoryId);

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  // Parallax + pull-to-zoom du hero
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-HERO_HEIGHT, 0, HERO_HEIGHT],
          [-HERO_HEIGHT / 2, 0, HERO_HEIGHT * 0.4],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          scrollY.value,
          [-HERO_HEIGHT, 0],
          [2, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  // Barre compacte qui apparaît une fois le hero scrollé
  const compactBarStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [HERO_HEIGHT * 0.55, HERO_HEIGHT * 0.8],
      [0, 1],
      Extrapolation.CLAMP
    ),
  }));

  const selectedCategoryData = restaurant.categories.find(
    (cat) => cat.id === selectedCategory
  );

  const CategoryButton: React.FC<{ category: Category }> = ({ category }) => {
    const active = selectedCategory === category.id;
    return (
      <PressableScale
        scaleTo={0.94}
        className={`px-5 py-2.5 rounded-full ${
          active ? "bg-orange-500" : "bg-gray-100"
        }`}
        onPress={() => handleCategorySelect(category.id)}
      >
        <Text
          className={`text-sm font-bold ${
            active ? "text-white" : "text-gray-600"
          }`}
        >
          {category.name}
        </Text>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Barre compacte (apparaît au scroll) */}
      <Animated.View
        style={[
          compactBarStyle,
          { paddingTop: insets.top, height: insets.top + 52 },
        ]}
        className="absolute top-0 left-0 right-0 z-40 bg-white/95 border-b border-gray-100 items-center justify-center"
      >
        <Text
          className="text-gray-900 text-[16px] font-extrabold tracking-tight"
          numberOfLines={1}
        >
          {restaurant.name}
        </Text>
      </Animated.View>

      {/* Contrôles flottants (toujours visibles) */}
      <View
        style={{ top: insets.top + 6 }}
        className="absolute left-0 right-0 px-5 z-50"
      >
        <HStack className="items-center justify-between">
          <PressableScale
            scaleTo={0.9}
            className="w-11 h-11 bg-white rounded-full items-center justify-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.18,
              shadowRadius: 10,
              elevation: 5,
            }}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={22} color="#1f2937" strokeWidth={2.6} />
          </PressableScale>

          <PressableScale
            scaleTo={0.9}
            className="w-11 h-11 bg-white rounded-full items-center justify-center"
            style={{
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.18,
              shadowRadius: 10,
              elevation: 5,
            }}
            onPress={() => setShowActionsheet(true)}
          >
            <MoreHorizontal size={22} color="#1f2937" strokeWidth={2.6} />
          </PressableScale>
        </HStack>
      </View>

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero parallax */}
        <Animated.View style={[heroStyle]}>
          <FoodImage
            uri={restaurant.images[currentImageIndex]}
            style={{ height: HERO_HEIGHT }}
            className="w-full"
            gradient
            gradientOpacity={0.3}
          />
          <HStack className="items-center justify-center gap-2 absolute bottom-12 left-0 right-0">
            {restaurant.images.map((_, index) => (
              <TouchableOpacity
                key={index}
                className={`h-1.5 rounded-full ${
                  index === currentImageIndex ? "w-6 bg-white" : "w-1.5 bg-white/50"
                }`}
                onPress={() => setCurrentImageIndex(index)}
                activeOpacity={0.8}
              />
            ))}
          </HStack>
        </Animated.View>

        {/* Feuille de contenu qui chevauche le hero */}
        <View className="bg-gray-50 rounded-t-3xl -mt-7 pt-7 px-5">
          <View className="w-10 h-1 rounded-full bg-gray-200 self-center mb-5" />

          <Animated.View entering={enter(0)}>
            <Heading className="text-gray-900 text-[26px] font-extrabold tracking-tight leading-8 mb-3">
              {restaurant.name}
            </Heading>

            <HStack className="items-center gap-5 mb-4">
              <HStack className="items-center">
                <Star size={16} color="#f59e0b" fill="#f59e0b" strokeWidth={0} />
                <Text className="text-gray-900 text-[15px] font-bold ml-1">
                  {restaurant.rating}
                </Text>
              </HStack>
              <HStack className="items-center">
                <Truck size={16} color="#6b7280" strokeWidth={2} />
                <Text className="text-gray-600 text-[15px] font-semibold ml-1.5">
                  {restaurant.deliveryInfo}
                </Text>
              </HStack>
              <HStack className="items-center">
                <Clock size={16} color="#6b7280" strokeWidth={2} />
                <Text className="text-gray-600 text-[15px] font-semibold ml-1.5">
                  {restaurant.deliveryTime}
                </Text>
              </HStack>
            </HStack>

            <Text className="text-gray-500 text-[14px] font-medium leading-6 mb-6">
              {restaurant.description}
            </Text>
          </Animated.View>

          {/* Filtres catégories */}
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 20, gap: 10 }}
            className="mb-6 -mx-5 px-5"
            entering={enter(1)}
          >
            {restaurant.categories.map((category) => (
              <CategoryButton key={category.id} category={category} />
            ))}
          </Animated.ScrollView>

          <Animated.View entering={enter(2)}>
            <Heading className="text-gray-900 text-[19px] font-extrabold tracking-tight mb-4">
              {selectedCategoryData?.name}{" "}
              <Text className="text-gray-400 font-bold">
                {selectedCategoryData?.count
                  ? `(${selectedCategoryData.count})`
                  : ""}
              </Text>
            </Heading>
          </Animated.View>

          {/* Grille produits */}
          <View className="flex-row flex-wrap justify-between">
            {products.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </View>
        </View>
      </Animated.ScrollView>

      {/* Barre panier sticky */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white/95 border-t border-gray-100"
      >
        <PressableScale
          scaleTo={0.97}
          className="h-14 bg-orange-500 rounded-2xl flex-row items-center justify-center"
          style={{
            shadowColor: "#FF7622",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 14,
            elevation: 8,
          }}
          onPress={() =>
            navigation.navigate("Main", {
              screen: "Cart",
              params: { paddingBottom: false },
            })
          }
        >
          <ShoppingBag size={19} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-[16px] font-extrabold ml-2 tracking-tight">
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
