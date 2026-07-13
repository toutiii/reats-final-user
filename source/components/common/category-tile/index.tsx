import React from "react";
import { View } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

type CategoryTileProps = {
  /** Icône Lucide (catégorie classique). Ignorée si `image` est fourni. */
  icon?: LucideIcon;
  /** Image (ex. drapeau du pays) qui remplit le carré. Prioritaire sur `icon`. */
  image?: string;
  label: string;
  active?: boolean;
  onPress?: () => void;
};

/**
 * Tuile catégorie — grammaire plate : carré arrondi, label dessous.
 * Rend soit une icône teintée, soit une image (drapeau) plein cadre. L'état
 * actif ceinture le carré d'un liseré orange.
 */
const CategoryTile: React.FC<CategoryTileProps> = ({
  icon: Icon,
  image,
  label,
  active = false,
  onPress,
}) => {
  const { colors } = useTheme();
  return (
    <PressableScale scaleTo={0.94} onPress={onPress} className="items-center gap-2 w-[64px]">
      {image
? (
        <View
          className={`w-14 h-14 rounded-2xl overflow-hidden ${
            active
? "border-2 border-primary-500"
: ""
          }`}
        >
          <FoodImage uri={image} className="w-full h-full" />
        </View>
      )
: (
        <View
          className={`w-14 h-14 rounded-2xl items-center justify-center ${
            active
? "bg-primary-500"
: "bg-background-50"
          }`}
        >
          {Icon
? (
            <Icon size={22} color={active
? colors.onBrand
: colors.icon} strokeWidth={2} />
          )
: null}
        </View>
      )}
      <Text
        className={`text-2xs ${
          active
? "text-typography-900 font-bold"
: "text-typography-600 font-medium"
        }`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableScale>
  );
};

export default CategoryTile;
