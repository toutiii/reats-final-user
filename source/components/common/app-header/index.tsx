import React from "react";
import { View } from "react-native";
import { Bell, MapPin, ChevronDown } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import PressableScale from "@/components/common/pressable-scale";
import { useAppSelector } from "@/store/hooks";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";

/**
 * Header principal des écrans tabs (langage food/livraison).
 * Gauche : adresse de livraison (label + adresse + chevron).
 * Droite : notifications + avatar.
 * À poser dans un parent qui gère la safe area haute.
 */
const AppHeader = () => {
  const navigation = useNavigation<StackNavigation>();
  const customer = useAppSelector((state) => state.auth.customer);
  const { colors } = useTheme();

  const initials = customer
    ? `${customer.firstname.charAt(0)}${customer.lastname.charAt(0)}`.toUpperCase()
    : "";
  const photoUri =
    customer?.photo && customer.photo.startsWith("http")
      ? customer.photo
      : undefined;

  const goAddresses = () => navigation.navigate("Main", { screen: "Addresses" });
  const goProfile = () =>
    navigation.navigate("Main", { screen: "Tabs", params: { screen: "Profile" } });
  const goNotifications = () =>
    navigation.navigate("Main", { screen: "Notifications" });

  return (
    <View className="px-5 pt-2 pb-3 bg-background-0">
      <HStack className="items-center justify-between">
        {/* Adresse de livraison */}
        <PressableScale
          scaleTo={0.97}
          onPress={goAddresses}
          className="flex-1 mr-3"
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Choisir l'adresse de livraison"
        >
          <Text className="text-typography-400 text-[11px] font-semibold uppercase tracking-wider">
            Livrer à
          </Text>
          <HStack className="items-center mt-0.5">
            <MapPin size={14} color={colors.brand} strokeWidth={2.4} />
            <Text
              className="text-typography-900 text-[14px] font-bold ml-1 mr-0.5"
              numberOfLines={1}
            >
              2118 Thornridge Cir
            </Text>
            <ChevronDown size={15} color={colors.icon} strokeWidth={2.4} />
          </HStack>
        </PressableScale>

        {/* Actions */}
        <HStack className="items-center">
          <PressableScale
            scaleTo={0.9}
            onPress={goNotifications}
            className="relative w-9 h-9 rounded-full bg-background-100 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <Bell size={18} color={colors.icon} strokeWidth={2} />
            <View className="absolute top-1.5 right-1.5 bg-primary-500 rounded-full w-2 h-2 border border-background-0" />
          </PressableScale>

          <PressableScale
            scaleTo={0.92}
            onPress={goProfile}
            className="ml-2.5"
            accessibilityRole="button"
            accessibilityLabel="Mon profil"
          >
            <Avatar size="sm" className="w-9 h-9 bg-primary-500">
              <AvatarFallbackText className="text-white text-[13px] font-bold">
                {initials}
              </AvatarFallbackText>
              {photoUri && <AvatarImage source={{ uri: photoUri }} />}
            </Avatar>
          </PressableScale>
        </HStack>
      </HStack>
    </View>
  );
};

export default AppHeader;
