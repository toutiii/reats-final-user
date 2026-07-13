import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import {
  Bell,
  BellOff,
  Package,
  Gift,
  Star,
  Truck,
  CreditCard,
  AlertCircle,
  CheckCheck,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
interface Notification {
  id: string;
  type: "order" | "promotion" | "review" | "delivery" | "payment" | "system";
  title: string;
  message: string;
  time: string;
  isRead: boolean;
  actionRequired?: boolean;
}

type NotificationType = "all" | "unread";

// Navigation types
type RootStackParamList = {
  Home: undefined;
  Notifications: undefined;
  OrderTracking: { orderId: string };
  Profile: undefined;
};

type NotificationsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Notifications"
>;

const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NotificationsScreenNavigationProp>();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<NotificationType>("all");
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "order",
      title: "Commande confirmée",
      message: "Ta commande #162432 chez Pizza Hut est confirmée et en préparation.",
      time: "Il y a 2 min",
      isRead: false,
      actionRequired: false,
    },
    {
      id: "2",
      type: "delivery",
      title: "Commande en route",
      message: "Ta commande est en route. Suis ta livraison en temps réel.",
      time: "Il y a 15 min",
      isRead: false,
      actionRequired: true,
    },
    {
      id: "3",
      type: "promotion",
      title: "Offre spéciale",
      message: "Profite de 30 % de réduction sur ta prochaine commande. Offre limitée, expire dans 2 h.",
      time: "Il y a 1 h",
      isRead: true,
    },
    {
      id: "4",
      type: "review",
      title: "Note ta commande",
      message: "Comment s'est passée ta commande chez McDonald ? Ton avis nous aide à progresser.",
      time: "Il y a 3 h",
      isRead: false,
      actionRequired: true,
    },
    {
      id: "5",
      type: "payment",
      title: "Paiement réussi",
      message: "Le paiement de 35,25 € pour la commande #162432 a bien été traité.",
      time: "Il y a 5 h",
      isRead: true,
    },
    {
      id: "6",
      type: "system",
      title: "Mise à jour disponible",
      message: "Une nouvelle version de l'app est disponible avec de nouvelles fonctionnalités.",
      time: "Il y a 1 j",
      isRead: true,
    },
    {
      id: "7",
      type: "promotion",
      title: "Bonus de bienvenue",
      message: "Bienvenue sur l'app. Profite de la livraison offerte sur tes 3 premières commandes.",
      time: "Il y a 2 j",
      isRead: true,
    },
  ]);

  const handleNotificationPress = (notification: Notification): void => {
    // Marque comme lue
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id
? { ...n, isRead: true }
: n)),
    );

    // Navigation selon le type de notification
    switch (notification.type) {
      case "order":
      case "delivery":
        navigation.navigate("OrderTracking", { orderId: notification.id });
        break;
      case "review":
        // Écran d'avis
        break;
      case "promotion":
        // Écran des offres
        break;
      default:
        break;
    }
  };

  const handleMarkAllAsRead = (): void => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  // Icône catégorielle monochrome (jamais de couleur par type)
  const getNotificationIcon = (type: Notification["type"]): LucideIcon => {
    switch (type) {
      case "order":
        return Package;
      case "delivery":
        return Truck;
      case "promotion":
        return Gift;
      case "review":
        return Star;
      case "payment":
        return CreditCard;
      case "system":
        return AlertCircle;
      default:
        return Bell;
    }
  };

  // Regroupe par ancienneté à partir de l'horodatage (jours => cette semaine)
  const getGroup = (time: string): "today" | "week" =>
    (time.includes(" j")
? "week"
: "today");

  const filteredNotifications = notifications.filter((notification) =>
    (filter === "all"
? true
: !notification.isRead),
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const GROUPS: { key: "today" | "week"; label: string }[] = [
    { key: "today", label: "Aujourd'hui" },
    { key: "week", label: "Cette semaine" },
  ];

  // Ligne de notification plate : tuile d'icône monochrome + texte serré + point non lu
  const NotificationItem: React.FC<{
    notification: Notification;
    isFirst: boolean;
  }> = ({ notification, isFirst }) => {
    const IconComponent = getNotificationIcon(notification.type);

    return (
      <PressableScale
        scaleTo={0.98}
        onPress={() => handleNotificationPress(notification)}
      >
        <HStack
          className={`items-start gap-3 px-3.5 py-3 ${
            isFirst
? ""
: "border-t border-background-100"
          }`}
        >
          {/* Tuile d'icône */}
          <View className="w-9 h-9 rounded-xl bg-background-100 items-center justify-center">
            <IconComponent size={18} color={colors.icon} strokeWidth={1.8} />
          </View>

          {/* Contenu */}
          <VStack className="flex-1 gap-0.5">
            <HStack className="items-start justify-between gap-3">
              <Text
                className={`text-sm font-semibold flex-1 ${
                  notification.isRead
? "text-typography-700"
: "text-typography-900"
                }`}
                numberOfLines={1}
              >
                {notification.title}
              </Text>
              <Text className="text-2xs text-typography-400 mt-0.5">
                {notification.time}
              </Text>
            </HStack>

            <Text className="text-2xs text-typography-500 leading-4" numberOfLines={2}>
              {notification.message}
            </Text>

            {notification.actionRequired
? (
              <Text className="text-2xs font-semibold text-primary-600 mt-1">
                Action requise
              </Text>
            )
: null}
          </VStack>

          {/* Point non lu */}
          {!notification.isRead
? (
            <View className="w-2 h-2 rounded-full bg-primary-500 mt-1.5" />
          )
: null}
        </HStack>
      </PressableScale>
    );
  };

  // Filtre plat : pastille accentuée si actif
  const FilterButton: React.FC<{
    filterType: NotificationType;
    title: string;
    count?: number;
  }> = ({ filterType, title, count }) => {
    const active = filter === filterType;
    return (
      <PressableScale
        scaleTo={0.95}
        onPress={() => setFilter(filterType)}
        className={`flex-row items-center gap-2 px-4 h-9 rounded-full ${
          active
? "bg-primary-500"
: "bg-background-50"
        }`}
      >
        <Text
          className={`text-xs font-semibold ${
            active
? "text-white"
: "text-typography-600"
          }`}
        >
          {title}
        </Text>
        {count !== undefined && count > 0
? (
          <View
            className={`px-1.5 py-0.5 rounded-full ${
              active
? "bg-white/20"
: "bg-background-100"
            }`}
          >
            <Text
              className={`text-2xs font-bold ${
                active
? "text-white"
: "text-typography-500"
              }`}
            >
              {count > 9
? "9+"
: count}
            </Text>
          </View>
        )
: null}
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        rightIcon={CheckCheck}
        onRightPress={handleMarkAllAsRead}
        rightDisabled={unreadCount === 0}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Filtres */}
        <HStack className="gap-3 px-5 pt-3 mb-5">
          <FilterButton filterType="all" title="Toutes" count={notifications.length} />
          <FilterButton filterType="unread" title="Non lues" count={unreadCount} />
        </HStack>

        {filteredNotifications.length > 0
? (
          <View className="px-5">
            {GROUPS.map((group) => {
              const groupItems = filteredNotifications.filter(
                (n) => getGroup(n.time) === group.key,
              );
              if (groupItems.length === 0) {
                return null;
              }
              return (
                <View key={group.key} className="mb-6">
                  <Text className="text-2xs font-semibold uppercase tracking-wider text-typography-400 mb-2.5">
                    {group.label}
                  </Text>
                  <View className="bg-background-50 rounded-2xl overflow-hidden">
                    {groupItems.map((notification, index) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        isFirst={index === 0}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )
: (
          <View className="items-center justify-center px-8 pt-16">
            <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
              <BellOff size={28} color={colors.iconMuted} strokeWidth={1.8} />
            </View>
            <Text className="text-typography-900 text-base font-bold text-center mb-1">
              {filter === "unread"
? "Aucune non lue"
: "Aucune notification"}
            </Text>
            <Text className="text-typography-500 text-sm text-center leading-5 max-w-xs">
              {filter === "unread"
                ? "Tu es à jour. Reviens plus tard pour de nouvelles infos."
                : "On te préviendra dès qu'un événement important se produit."}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default NotificationsScreen;
