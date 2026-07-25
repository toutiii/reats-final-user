import React from "react";
import { ChevronRight, LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";

type SectionHeaderProps = {
  title: string;
  /** Icône accent optionnelle, posée avant le titre. */
  icon?: LucideIcon;
  /** Sous-titre optionnel, sous le titre. */
  subtitle?: string;
  /** Libellé de l'action à droite. Défaut : « Voir tout ». */
  actionLabel?: string;
  onActionPress?: () => void;
};

/**
 * En-tête de section partagé — grammaire plate.
 * Icône accent + titre compact à gauche, action discrète à droite. Pas d'ombre.
 */
const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon: Icon,
  subtitle,
  actionLabel = "Voir tout",
  onActionPress,
}) => {
  const { colors } = useTheme();
  return (
    <HStack className="items-center justify-between mb-3.5 px-5">
      <HStack className="items-center gap-2 flex-1">
        {Icon
? <Icon size={17} color={colors.brand} strokeWidth={2} />
: null}
        <VStack className="flex-1">
          <Text className="text-typography-900 text-base font-bold" numberOfLines={1}>
            {title}
          </Text>
          {subtitle
? (
            <Text className="text-typography-400 text-2xs font-medium mt-0.5" numberOfLines={1}>
              {subtitle}
            </Text>
          )
: null}
        </VStack>
      </HStack>

      {onActionPress
? (
        <Pressable
          onPress={onActionPress}
          className="flex-row items-center ml-3"
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text className="text-primary-500 text-xs font-semibold mr-0.5">{actionLabel}</Text>
          <ChevronRight size={14} color={colors.brand} strokeWidth={2} />
        </Pressable>
      )
: null}
    </HStack>
  );
};

export default SectionHeader;
