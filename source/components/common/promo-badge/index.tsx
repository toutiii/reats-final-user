import React from "react";
import { View } from "react-native";
import { Tag } from "lucide-react-native";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";

type PromoBadgeProps = {
  /** Libellé de la promo, ex. « -20% » ou « 2 achetés = 1 offert ». */
  label: string;
};

/** Pastille promo (rouge) à poser sur l'image d'une carte. */
const PromoBadge: React.FC<PromoBadgeProps> = ({ label }) => {
  const { colors } = useTheme();
  return (
    <View
      className="flex-row items-center gap-1 rounded-full px-2 py-0.5"
      style={{ backgroundColor: colors.danger }}
    >
      <Tag size={9} color="#FFFFFF" fill="#FFFFFF" strokeWidth={0} />
      <Text className="text-white text-2xs font-bold">{label}</Text>
    </View>
  );
};

export default PromoBadge;
