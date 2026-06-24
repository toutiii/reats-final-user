import React, { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  Extrapolation,
  withSequence,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Heart, Star, Truck, Clock, Minus, Plus } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Heading } from "@/components/ui/heading";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { enter, Springs } from "@/constants/motion";
import { productDetails } from "@/mocks/products";
import { Ingredient, ProductSize } from "@/types/product";

type TabsParamList = {
  Home: undefined;
  Cart: { paddingBottom: boolean };
};

type RootStackParamList = {
  Home: undefined;
  CategoriesDetails: undefined;
  FoodDetails: { productId: string };
  Cart: { paddingBottom: boolean };
  Tabs: {
    screen: keyof TabsParamList;
    params?: TabsParamList[keyof TabsParamList];
  };
};

type FoodDetailsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "FoodDetails"
>;

const HERO_HEIGHT = 360;

const FoodDetailsScreen: React.FC = () => {
  const navigation = useNavigation<FoodDetailsScreenNavigationProp>();
  const insets = useSafeAreaInsets();
  const [quantity, setQuantity] = useState<number>(2);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [selectedSizeId, setSelectedSizeId] = useState<string>("14");

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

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
        scale: interpolate(scrollY.value, [-HERO_HEIGHT, 0], [2, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  // Pop du prix au changement de quantité / taille
  const pricePulse = useSharedValue(1);
  useEffect(() => {
    pricePulse.value = withSequence(
      withTiming(1.12, { duration: 110 }),
      withSpring(1, Springs.bouncy)
    );
  }, [quantity, selectedSizeId]);
  const priceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pricePulse.value }],
  }));

  // Pop du cœur favori
  const heartScale = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleQuantityChange = (change: number) =>
    setQuantity((prev) => Math.max(1, prev + change));
  const handleSizeSelect = (sizeId: string) => setSelectedSizeId(sizeId);
  const handleFavoriteToggle = () => {
    heartScale.value = withSequence(
      withTiming(1.3, { duration: 120 }),
      withSpring(1, Springs.bouncy)
    );
    setIsFavorite((v) => !v);
  };
  const handleAddToCart = () => navigation.navigate("Cart", { paddingBottom: true });

  const SizeOption: React.FC<{ size: ProductSize }> = ({ size }) => {
    const active = selectedSizeId === size.id;
    return (
      <PressableScale
        scaleTo={0.94}
        className={`px-5 py-3 rounded-2xl ${
          active ? "bg-orange-500" : "bg-gray-100"
        }`}
        onPress={() => handleSizeSelect(size.id)}
      >
        <Text
          className={`text-[15px] font-bold ${
            active ? "text-white" : "text-gray-600"
          }`}
        >
          {size.label}
        </Text>
      </PressableScale>
    );
  };

  const IngredientIcon: React.FC<{ ingredient: Ingredient }> = ({ ingredient }) => (
    <View className="w-14 h-14 bg-orange-50 rounded-2xl items-center justify-center">
      <Text className="text-2xl leading-none">{ingredient.icon}</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      {/* Contrôles flottants */}
      <View style={{ top: insets.top + 6 }} className="absolute left-0 right-0 px-5 z-50">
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
              shadowColor: isFavorite ? "#ef4444" : "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isFavorite ? 0.25 : 0.18,
              shadowRadius: 10,
              elevation: 5,
            }}
            onPress={handleFavoriteToggle}
          >
            <Animated.View style={heartStyle}>
              <Heart
                size={20}
                color={isFavorite ? "#ef4444" : "#6b7280"}
                fill={isFavorite ? "#ef4444" : "transparent"}
                strokeWidth={2.5}
              />
            </Animated.View>
          </PressableScale>
        </HStack>
      </View>

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        contentContainerStyle={{ paddingBottom: 160 }}
      >
        {/* Hero parallax */}
        <Animated.View style={[heroStyle]}>
          <FoodImage
            uri="https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&h=700&fit=crop"
            style={{ height: HERO_HEIGHT }}
            className="w-full"
            gradient
            gradientOpacity={0.25}
          />
        </Animated.View>

        {/* Feuille de contenu */}
        <View className="bg-gray-50 rounded-t-3xl -mt-7 pt-7 px-5">
          <View className="w-10 h-1 rounded-full bg-gray-200 self-center mb-5" />

          <Animated.View entering={enter(0)}>
            <Heading className="text-gray-900 text-[28px] font-extrabold mb-2 leading-9 tracking-tight">
              {productDetails.name}
            </Heading>

            <HStack className="items-center mb-5">
              <View className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2" />
              <Text className="text-orange-600 text-[14px] font-bold">
                {productDetails.restaurant}
              </Text>
            </HStack>

            <HStack className="items-center gap-2.5 mb-6">
              <View className="bg-amber-50 rounded-xl px-3 py-2 flex-row items-center">
                <Star size={14} color="#f59e0b" fill="#f59e0b" strokeWidth={0} />
                <Text className="text-amber-700 text-[13px] font-bold ml-1.5">
                  {productDetails.rating}
                </Text>
              </View>
              <View className="bg-emerald-50 rounded-xl px-3 py-2 flex-row items-center">
                <Truck size={14} color="#10b981" strokeWidth={2} />
                <Text className="text-emerald-700 text-[13px] font-bold ml-1.5">
                  {productDetails.deliveryInfo}
                </Text>
              </View>
              <View className="bg-gray-100 rounded-xl px-3 py-2 flex-row items-center">
                <Clock size={14} color="#6b7280" strokeWidth={2} />
                <Text className="text-gray-700 text-[13px] font-bold ml-1.5">
                  {productDetails.deliveryTime}
                </Text>
              </View>
            </HStack>

            <Text className="text-gray-500 text-[14px] font-medium leading-6 mb-7">
              {productDetails.description}
            </Text>
          </Animated.View>

          <Animated.View entering={enter(1)} className="mb-7">
            <Text className="text-gray-900 text-[13px] font-extrabold mb-3 tracking-wider uppercase">
              Taille
            </Text>
            <HStack className="gap-2.5">
              {productDetails.sizes.map((size) => (
                <SizeOption key={size.id} size={size} />
              ))}
            </HStack>
          </Animated.View>

          <Animated.View entering={enter(2)} className="mb-2">
            <Text className="text-gray-900 text-[13px] font-extrabold mb-3 tracking-wider uppercase">
              Ingrédients
            </Text>
            <HStack className="gap-2.5 flex-wrap">
              {productDetails.ingredients.map((ingredient) => (
                <IngredientIcon key={ingredient.id} ingredient={ingredient} />
              ))}
            </HStack>
          </Animated.View>
        </View>
      </Animated.ScrollView>

      {/* Barre d'ajout sticky */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-gray-100 px-5 pt-4"
      >
        <HStack className="items-center justify-between mb-4">
          <VStack>
            <Text className="text-gray-400 text-[11px] font-bold uppercase tracking-wider mb-0.5">
              Total
            </Text>
            <Animated.View style={priceStyle}>
              <Heading className="text-gray-900 text-[28px] font-extrabold tracking-tight">
                ${productDetails.basePrice * quantity}
              </Heading>
            </Animated.View>
          </VStack>

          <View className="bg-gray-900 rounded-2xl p-1.5">
            <HStack className="items-center">
              <PressableScale
                scaleTo={0.85}
                className="w-9 h-9 items-center justify-center rounded-xl bg-gray-800"
                onPress={() => handleQuantityChange(-1)}
              >
                <Minus size={16} color="#FFFFFF" strokeWidth={3} />
              </PressableScale>
              <Text className="text-white text-[17px] font-extrabold w-10 text-center">
                {quantity}
              </Text>
              <PressableScale
                scaleTo={0.85}
                className="w-9 h-9 items-center justify-center rounded-xl bg-gray-800"
                onPress={() => handleQuantityChange(1)}
              >
                <Plus size={16} color="#FFFFFF" strokeWidth={3} />
              </PressableScale>
            </HStack>
          </View>
        </HStack>

        <PressableScale
          scaleTo={0.97}
          className="h-14 bg-orange-500 rounded-2xl items-center justify-center"
          style={{
            shadowColor: "#FF7622",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 14,
            elevation: 8,
          }}
          onPress={handleAddToCart}
        >
          <Text className="text-white text-[16px] font-extrabold tracking-tight">
            Ajouter au panier
          </Text>
        </PressableScale>
      </View>
    </View>
  );
};

export default FoodDetailsScreen;
