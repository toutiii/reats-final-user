import React from "react";
import { View } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

type CategoryTileProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onPress?: () => void;
};

/**
 * Tuile catégorie — grammaire plate : carré teinté, orange si actif, label dessous.
 * Pas d'ombre, pas de couleur par catégorie (accent marque unique).
 */
const CategoryTile: React.FC<CategoryTileProps> = ({ icon: Icon, label, active = false, onPress }) => {
  const { colors } = useTheme();
  return (
    <PressableScale scaleTo={0.94} onPress={onPress} className="items-center gap-2 w-[62px]">
      <View
        className={`w-14 h-14 rounded-2xl items-center justify-center ${
          active
? "bg-primary-500"
: "bg-background-50"
        }`}
      >
        <Icon size={22} color={active
? colors.onBrand
: colors.icon} strokeWidth={2} />
      </View>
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
