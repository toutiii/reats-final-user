import React, { useState } from "react";
import { ScrollView, View, Switch, Alert, Image, StatusBar } from "react-native";
import {
  ChevronRight,
  User,
  Bell,
  CreditCard,
  HelpCircle,
  MessageSquare,
  MapPin,
  Globe,
  Moon,
  Volume2,
  Smartphone,
  Star,
  Share2,
  LogOut,
  Settings as SettingsIcon,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
interface SettingOption {
  id: string;
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  type: "navigation" | "switch" | "action";
  value?: boolean;
  onPress?: () => void;
  onToggle?: (_value: boolean) => void;
  showBadge?: boolean;
  destructive?: boolean;
}

interface SettingSectionData {
  id: string;
  title: string;
  options: SettingOption[];
}

type RootStackParamList = {
  Settings: undefined;
  Profile: undefined;
  Notifications: undefined;
  PaymentMethods: undefined;
  Security: undefined;
  Help: undefined;
  About: undefined;
  Language: undefined;
  Addresses: undefined;
};

type SettingsScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "Settings">;
  route: RouteProp<RootStackParamList, "Settings">;
};

const SettingsScreen: React.FC<SettingsScreenNavigationProp> = ({ navigation }) => {
  const { colors, statusBarStyle } = useTheme();

  // États pour les interrupteurs
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [locationServices, setLocationServices] = useState(true);

  // Données utilisateur mockées
  const userData = {
    name: "Marie Dubois",
    email: "marie.dubois@email.com",
    avatar: "https://avatar.iran.liara.run/public/29",
    memberSince: "Membre depuis janv. 2023",
  };

  const handleLogout = () => {
    Alert.alert("Déconnexion", "Es-tu sûr de vouloir te déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnexion",
        style: "destructive",
        onPress: () => {
          // Logique de déconnexion
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Supprimer le compte",
      "Cette action est irréversible. Toutes tes données seront définitivement supprimées.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            // Logique de suppression du compte
          },
        },
      ],
    );
  };

  // Configuration des sections
  const settingSections: SettingSectionData[] = [
    {
      id: "account",
      title: "Compte",
      options: [
        {
          id: "profile",
          title: "Profil personnel",
          subtitle: "Modifier tes informations",
          icon: User,
          type: "navigation",
          onPress: () => navigation.navigate("Profile"),
        },
        {
          id: "addresses",
          title: "Mes adresses",
          subtitle: "Gérer tes adresses de livraison",
          icon: MapPin,
          type: "navigation",
          onPress: () => navigation.navigate("Addresses"),
        },
        {
          id: "payment",
          title: "Moyens de paiement",
          subtitle: "Cartes et portefeuilles",
          icon: CreditCard,
          type: "navigation",
          onPress: () => navigation.navigate("PaymentMethods"),
        },
      ],
    },
    {
      id: "notifications",
      title: "Notifications",
      options: [
        {
          id: "push",
          title: "Notifications push",
          subtitle: "Commandes et promotions",
          icon: Bell,
          type: "switch",
          value: pushNotifications,
          onToggle: setPushNotifications,
        },
        {
          id: "email",
          title: "Notifications email",
          subtitle: "Newsletters et offres",
          icon: Bell,
          type: "switch",
          value: emailNotifications,
          onToggle: setEmailNotifications,
        },
        {
          id: "sms",
          title: "Notifications SMS",
          subtitle: "Confirmations de commande",
          icon: Smartphone,
          type: "switch",
          value: smsNotifications,
          onToggle: setSmsNotifications,
        },
      ],
    },
    {
      id: "preferences",
      title: "Préférences",
      options: [
        {
          id: "language",
          title: "Langue",
          subtitle: "Français",
          icon: Globe,
          type: "navigation",
          onPress: () => navigation.navigate("Language"),
        },
        {
          id: "location",
          title: "Services de localisation",
          subtitle: "Pour de meilleures recommandations",
          icon: MapPin,
          type: "switch",
          value: locationServices,
          onToggle: setLocationServices,
        },
        {
          id: "sounds",
          title: "Sons et vibrations",
          subtitle: "Effets sonores de l'app",
          icon: Volume2,
          type: "switch",
          value: soundEffects,
          onToggle: setSoundEffects,
        },
        {
          id: "dark",
          title: "Mode sombre",
          subtitle: "Apparence de l'application",
          icon: Moon,
          type: "switch",
          value: darkMode,
          onToggle: setDarkMode,
        },
      ],
    },
    {
      id: "support",
      title: "Support & légal",
      options: [
        {
          id: "help",
          title: "Centre d'aide",
          subtitle: "FAQ et assistance",
          icon: HelpCircle,
          type: "navigation",
          onPress: () => navigation.navigate("Help"),
        },
        {
          id: "contact",
          title: "Nous contacter",
          subtitle: "Support client 24/7",
          icon: MessageSquare,
          type: "navigation",
          showBadge: true,
          onPress: () => {
            // Ouverture du support (à brancher)
          },
        },
        {
          id: "rate",
          title: "Noter l'application",
          subtitle: "Donne ton avis sur l'App Store",
          icon: Star,
          type: "navigation",
          onPress: () => {
            // Redirection vers le store (à brancher)
          },
        },
        {
          id: "share",
          title: "Partager l'app",
          subtitle: "Invite tes amis",
          icon: Share2,
          type: "navigation",
          onPress: () => {
            // Partage de l'application (à brancher)
          },
        },
        {
          id: "about",
          title: "À propos",
          subtitle: "Version 2.1.0",
          icon: SettingsIcon,
          type: "navigation",
          onPress: () => navigation.navigate("About"),
        },
      ],
    },
    {
      id: "account_actions",
      title: "Actions du compte",
      options: [
        {
          id: "logout",
          title: "Déconnexion",
          icon: LogOut,
          type: "action",
          destructive: true,
          onPress: handleLogout,
        },
      ],
    },
  ];

  // Ligne de réglage plate : tuile d'icône neutre, libellé serré, interrupteur ou chevron
  const SettingRow: React.FC<{ option: SettingOption; first: boolean }> = ({ option, first }) => {
    const Icon = option.icon;
    const isSwitch = option.type === "switch";
    const rowClass = `px-3.5 py-3 ${first
? ""
: "border-t border-background-100"}`;

    const content = (
      <HStack className="items-center gap-3">
        <View className="w-9 h-9 rounded-xl bg-background-100 items-center justify-center">
          <Icon
            size={17}
            color={option.destructive
? colors.danger
: colors.icon}
            strokeWidth={1.9}
          />
        </View>

        <VStack className="flex-1 gap-0.5">
          <HStack className="items-center gap-2">
            <Text
              className={`text-sm font-semibold ${
                option.destructive
? "text-danger"
: "text-typography-900"
              }`}
            >
              {option.title}
            </Text>
            {option.showBadge
? (
              <View className="w-1.5 h-1.5 rounded-full bg-primary-500" />
            )
: null}
          </HStack>
          {option.subtitle
? (
            <Text className="text-2xs text-typography-500">{option.subtitle}</Text>
          )
: null}
        </VStack>

        {isSwitch && option.onToggle
? (
          <Switch
            value={option.value}
            onValueChange={option.onToggle}
            trackColor={{ false: colors.surfaceMuted, true: colors.brand }}
            thumbColor={colors.onBrand}
            ios_backgroundColor={colors.surfaceMuted}
          />
        )
: option.type === "navigation"
? (
          <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
        )
: null}
      </HStack>
    );

    if (isSwitch) {
      return <View className={rowClass}>{content}</View>;
    }

    return (
      <PressableScale scaleTo={0.98} onPress={option.onPress} className={rowClass}>
        {content}
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader showNotification title="Réglages" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* En-tête utilisateur sobre — sans ombre */}
        <View className="px-5 pt-3 pb-5">
          <PressableScale
            scaleTo={0.99}
            onPress={() => navigation.navigate("Profile")}
            className="bg-background-50 rounded-2xl p-4"
          >
            <HStack className="items-center gap-3.5">
              <Image
                source={{ uri: userData.avatar }}
                className="w-14 h-14 rounded-full"
              />
              <VStack className="flex-1">
                <Text className="text-typography-900 text-base font-bold" numberOfLines={1}>
                  {userData.name}
                </Text>
                <Text className="text-typography-500 text-2xs font-medium mt-0.5" numberOfLines={1}>
                  {userData.email}
                </Text>
                <Text className="text-primary-500 text-2xs font-semibold mt-0.5">
                  {userData.memberSince}
                </Text>
              </VStack>
              <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
            </HStack>
          </PressableScale>
        </View>

        {/* Sections de réglages groupées */}
        <VStack className="px-5 gap-5">
          {settingSections.map((section) => (
            <VStack key={section.id} className="gap-2">
              <Text className="text-typography-400 text-2xs font-semibold uppercase tracking-wider px-1">
                {section.title}
              </Text>
              <VStack className="bg-background-50 rounded-2xl overflow-hidden">
                {section.options.map((option, index) => (
                  <SettingRow key={option.id} option={option} first={index === 0} />
                ))}
              </VStack>
            </VStack>
          ))}

          {/* Suppression du compte — action destructive isolée */}
          <PressableScale
            scaleTo={0.98}
            onPress={handleDeleteAccount}
            className="bg-background-50 rounded-2xl px-3.5 py-3.5"
          >
            <Text className="text-danger text-sm font-semibold text-center">
              Supprimer mon compte
            </Text>
          </PressableScale>

          {/* Version de l'app */}
          <Text className="text-typography-400 text-2xs text-center">
            Version 2.1.0 • Build 247
          </Text>
        </VStack>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
