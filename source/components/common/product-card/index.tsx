import React from "react";
import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { Plus } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import { Product } from "@/types/product";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";

interface CardProps {
  product: Product;
}

const ProductCard: React.FC<CardProps> = ({ product }) => {
  const navigation = useNavigation<StackNavigation>();

  return (
    <PressableScale
      className="w-[48%] mb-5"
      onPress={() => navigation.navigate("Main", { screen: "FoodDetails" })}
    >
      <View
        className="bg-white rounded-3xl overflow-hidden"
        style={{
          shadowColor: "#0f172a",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.07,
          shadowRadius: 14,
          elevation: 3,
        }}
      >
        <FoodImage
          uri={product.image}
          className="w-full"
          style={{ aspectRatio: 5 / 4 }}
          gradient
          gradientOpacity={0.18}
        />

        <View className="p-3.5">
          <Text
            className="text-gray-900 font-bold text-[15px] leading-5"
            numberOfLines={1}
          >
            {product.name}
          </Text>

          <HStack className="items-center mt-1 mb-3">
            <Text
              className="text-gray-500 text-[12.5px] font-medium"
              numberOfLines={1}
            >
              {product.restaurant}
            </Text>
          </HStack>

          <HStack className="items-center justify-between">
            <Text className="text-gray-900 text-lg font-extrabold tracking-tight">
              ${product.price}
            </Text>

            <PressableScale
              scaleTo={0.86}
              className="w-9 h-9 bg-orange-500 rounded-2xl items-center justify-center"
              style={{
                shadowColor: "#FF7622",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.35,
                shadowRadius: 8,
                elevation: 4,
              }}
              hitSlop={8}
            >
              <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
            </PressableScale>
          </HStack>
        </View>
      </View>
    </PressableScale>
  );
};

export default ProductCard;
