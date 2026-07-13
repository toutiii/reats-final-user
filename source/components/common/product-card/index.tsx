import React from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Plus, Star } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { Product } from "@/types/product";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

interface CardProps {
  product: Product;
  /** Largeur fixe (carousel). Sans valeur : carte de grille à 48%. */
  width?: number;
  /** Ratio largeur/hauteur de l'image. Défaut 1 (carré) ; >1 = image plus courte. */
  imageAspect?: number;
}

/** Carte plat — grammaire plate : fond teinté, pastille note, prix accent. */
const ProductCard: React.FC<CardProps> = ({ product, width, imageAspect = 1 }) => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.97}
      className={width
? "mr-3"
: "w-[48%] mb-3"}
      style={width
? { width }
: undefined}
      onPress={() => navigation.navigate("Main", { screen: "FoodDetails" })}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.price} €`}
    >
      <VStack className="bg-background-50 rounded-2xl overflow-hidden">
        <View className="relative" style={{ aspectRatio: imageAspect }}>
          <FoodImage uri={product.image} className="w-full h-full" />
          {typeof product.rating === "number" && (
            <View className="absolute bottom-2 left-2 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
              <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
              <Text className="text-white text-2xs font-bold">{product.rating.toFixed(1)}</Text>
            </View>
          )}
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
            <PressableScale
              scaleTo={0.85}
              className="w-7 h-7 bg-primary-500 rounded-full items-center justify-center"
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Ajouter au panier"
            >
              <Plus size={15} color={colors.onBrand} strokeWidth={2.4} />
            </PressableScale>
          </HStack>
        </VStack>
      </VStack>
    </PressableScale>
  );
};

export default ProductCard;
