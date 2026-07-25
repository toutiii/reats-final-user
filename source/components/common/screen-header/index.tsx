import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { ChevronLeft, Bell, LucideIcon } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import PressableScale from "@/components/common/pressable-scale";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  /** Affiche le bouton retour (chevron) et gère son appui. */
  onBack?: () => void;
  /** Affiche la cloche de notification à droite (ouvre l'écran Notifications). */
  showNotification?: boolean;
  /** Point « non lu » sur la cloche. Défaut : true. */
  notificationDot?: boolean;
  /** Surcharge l'appui sur la cloche (défaut : navigation vers Notifications). */
  onNotificationPress?: () => void;
  /** Icône d'action à droite (ex. Edit3). */
  rightIcon?: LucideIcon;
  onRightPress?: () => void;
  rightDisabled?: boolean;
  /** Contenu d'action personnalisé à droite (prioritaire sur `rightIcon`). */
  right?: React.ReactNode;
};

const SIDE_SLOT = "w-11";

/**
 * Header natif partagé des écrans connectés — grammaire plate.
 * Bouton retour sur fond teinté (pas d'ombre), titre centré compact, slot
 * d'action à droite. Gère la safe area haute : poser sur un conteneur `flex-1`.
 *
 * Le slot droit compose l'action (`right` > `rightIcon`) et la cloche
 * (`showNotification`) côte à côte quand les deux sont demandés.
 */
const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  showNotification = false,
  notificationDot = true,
  onNotificationPress,
  rightIcon: RightIcon,
  onRightPress,
  rightDisabled = false,
  right,
}) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation<StackNavigation>();

  const goNotifications = () => navigation.navigate("Main", { screen: "Notifications" });

  const notificationBell = (
    <PressableScale
      scaleTo={0.9}
      onPress={onNotificationPress ?? goNotifications}
      className="relative w-11 h-11 items-center justify-center rounded-full bg-background-50"
      accessibilityRole="button"
      accessibilityLabel="Notifications"
    >
      <Bell size={21} color={colors.icon} strokeWidth={2} />
      {notificationDot
? (
        <View className="absolute top-2 right-2 bg-primary-500 rounded-full w-2 h-2 border border-background-0" />
      )
: null}
    </PressableScale>
  );

  /** Action personnalisée / icône, hors cloche. */
  const renderAction = () => {
    if (right) {
      return <View className="items-end">{right}</View>;
    }
    if (RightIcon) {
      return (
        <PressableScale
          scaleTo={0.9}
          onPress={onRightPress}
          disabled={rightDisabled}
          className="w-11 h-11 items-center justify-center rounded-full bg-background-50"
          style={{ opacity: rightDisabled
? 0.4
: 1 }}
        >
          <RightIcon size={21} color={colors.icon} strokeWidth={2} />
        </PressableScale>
      );
    }
    return null;
  };

  const renderRight = () => {
    const action = renderAction();
    if (!action && !showNotification) {
      return <View className={SIDE_SLOT} />;
    }
    return (
      <HStack className="items-center gap-2">
        {action}
        {showNotification
? notificationBell
: null}
      </HStack>
    );
  };

  return (
    <View style={{ paddingTop: insets.top + 8 }} className="px-5 pb-3">
      <HStack className="items-center justify-between">
        {onBack
? (
          <PressableScale
            scaleTo={0.9}
            onPress={onBack}
            className="w-11 h-11 items-center justify-center rounded-full bg-background-50"
          >
            <ChevronLeft size={22} color={colors.icon} strokeWidth={2.2} />
          </PressableScale>
        )
: (
          <View className={SIDE_SLOT} />
        )}

        <VStack className="flex-1 items-center px-2">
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

        {renderRight()}
      </HStack>
    </View>
  );
};

export default ScreenHeader;
