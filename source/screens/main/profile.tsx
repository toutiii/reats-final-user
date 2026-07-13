import React, { useState } from "react";
import { View, StatusBar, Image } from "react-native";
import Animated from "react-native-reanimated";
import {
  User,
  MapPin,
  Heart,
  Bell,
  CreditCard,
  HelpCircle,
  Star,
  Settings,
  LogOut,
  ChevronRight,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/auth";
import { AppAlertConfirm } from "@/components/common/app-alert-confirm";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";
import { useTabBarScrollHandler } from "@/components/common/tab-bar/scroll-context";

// Types
interface MenuItem {
  id: number;
  title: string;
  icon: LucideIcon;
  link: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

// Navigation types
type RootStackParamList = {
  Home: undefined;
  Profile: undefined;
  PersonalInfo: undefined;
  Addresses: undefined;
  Cart: undefined;
  Favourites: undefined;
  Notifications: undefined;
  PaymentMethods: undefined;
  FAQs: undefined;
  UserReviews: undefined;
  Settings: undefined;
  Login: undefined;
};

type ProfileScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Profile"
>;

// Sections de menu regroupées par thématique — plus de couleur par item
const menuSections: MenuSection[] = [
  {
    title: "Compte",
    items: [
      { id: 1, title: "Informations personnelles", icon: User, link: "PersonalInfo" },
      { id: 2, title: "Adresses", icon: MapPin, link: "Addresses" },
      { id: 6, title: "Moyens de paiement", icon: CreditCard, link: "PaymentMethods" },
    ],
  },
  {
    title: "Activité",
    items: [
      { id: 4, title: "Favoris", icon: Heart, link: "Favourites" },
      { id: 8, title: "Mes avis", icon: Star, link: "UserReviews" },
      { id: 5, title: "Notifications", icon: Bell, link: "Notifications" },
    ],
  },
  {
    title: "Assistance",
    items: [
      { id: 7, title: "FAQ", icon: HelpCircle, link: "FAQs" },
      { id: 9, title: "Réglages", icon: Settings, link: "Settings" },
    ],
  },
];

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const customer = useAppSelector((state) => state.auth.customer);
  const [showLogout, setShowLogout] = useState<boolean>(false);
  const onScroll = useTabBarScrollHandler();

  const fullName = customer
    ? `${customer.firstname} ${customer.lastname}`
    : "";
  const initials = customer
    ? `${customer.firstname.charAt(0)}${customer.lastname.charAt(0)}`.toUpperCase()
    : "";
  const photoUri = customer?.photo && customer.photo.startsWith("http")
    ? customer.photo
    : undefined;

  const handleMenuItemPress = (item: MenuItem): void => {
    navigation.navigate(item.link as keyof RootStackParamList);
  };

  // Ligne de menu plate : tuile d'icône neutre + libellé serré + chevron
  const MenuRow: React.FC<{ item: MenuItem; first: boolean }> = ({ item, first }) => {
    const Icon = item.icon;
    return (
      <PressableScale
        scaleTo={0.98}
        onPress={() => handleMenuItemPress(item)}
        className={`px-3.5 py-3 ${first
? ""
: "border-t border-background-100"}`}
      >
        <HStack className="items-center gap-3">
          <View className="w-9 h-9 rounded-xl bg-background-100 items-center justify-center">
            <Icon size={18} color={colors.icon} strokeWidth={1.8} />
          </View>
          <Text className="flex-1 text-typography-900 text-sm font-semibold">
            {item.title}
          </Text>
          <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
        </HStack>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle="dark-content" />

      <ScreenHeader showNotification title="Profil" />

      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* En-tête profil sobre — avatar sans ombre */}
        <View className="px-5 pt-3 pb-5">
          <HStack className="items-center bg-background-50 rounded-2xl p-4 gap-3.5">
            <View className="w-14 h-14 rounded-full bg-primary-500 items-center justify-center overflow-hidden">
              {photoUri
                ? (
                  <Image source={{ uri: photoUri }} className="w-full h-full" />
                )
                : (
                  <Text
                    className="text-lg font-bold"
                    style={{ color: colors.onBrand }}
                  >
                    {initials}
                  </Text>
                )}
            </View>

            <VStack className="flex-1">
              <Text
                className="text-typography-900 text-base font-bold"
                numberOfLines={1}
              >
                {fullName || "Bienvenue"}
              </Text>
              {customer?.phone
                ? (
                  <Text className="text-typography-500 text-2xs font-medium mt-0.5">
                    {customer.phone}
                  </Text>
                )
                : null}
            </VStack>
          </HStack>
        </View>

        {/* Sections de menu groupées */}
        <VStack className="px-5 gap-5">
          {menuSections.map((section) => (
            <VStack key={section.title} className="gap-2">
              <Text className="text-typography-500 text-2xs font-semibold uppercase tracking-wider px-1">
                {section.title}
              </Text>
              <VStack className="bg-background-50 rounded-2xl overflow-hidden">
                {section.items.map((item, index) => (
                  <MenuRow key={item.id} item={item} first={index === 0} />
                ))}
              </VStack>
            </VStack>
          ))}

          {/* Déconnexion — action destructive isolée */}
          <PressableScale
            scaleTo={0.98}
            onPress={() => setShowLogout(true)}
            className="bg-background-50 rounded-2xl px-3.5 py-3"
          >
            <HStack className="items-center gap-3">
              <View className="w-9 h-9 rounded-xl bg-background-100 items-center justify-center">
                <LogOut size={18} color={colors.danger} strokeWidth={1.8} />
              </View>
              <Text className="flex-1 text-danger text-sm font-semibold">
                Déconnexion
              </Text>
            </HStack>
          </PressableScale>
        </VStack>
      </Animated.ScrollView>

      <AppAlertConfirm
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={() => {
          setShowLogout(false);
          dispatch(logout());
        }}
        title="Déconnexion"
        description="Tu veux vraiment te déconnecter ?"
        confirmLabel="Se déconnecter"
        action="negative"
      />
    </View>
  );
};

export default ProfileScreen;
