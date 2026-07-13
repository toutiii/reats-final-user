import React from "react";
import { View, TouchableOpacity, Image, Platform, ActivityIndicator } from "react-native";
import { ChevronLeft, MapPin, Phone, MessageCircle, Check, Truck, Package } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import MapView, { PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { useGetOrderQuery } from "@/store/api/ordersApi";
import { useTheme } from "@/theme";
import type { Order, OrderStatus } from "@/store/api/types";

type RootStackParamList = {
  Home: undefined;
  Order: undefined;
  OrderTracking: { orderId: number };
};

type OrderTrackingScreenNavigationProp = StackNavigationProp<RootStackParamList, "OrderTracking">;
type OrderTrackingRouteProp = RouteProp<RootStackParamList, "OrderTracking">;

/** Forme minimale du livreur exposée dans le détail commande (`delivery_man`). */
interface DeliveryMan {
  firstname?: string;
  lastname?: string;
  photo?: string | null;
}

interface TimelineStep {
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

/** Étapes affichées, chacune couvrant un ou plusieurs statuts serveur. */
const STEPS: TimelineStep[] = [
  { title: "Commande reçue", description: "Nous avons bien reçu ta commande", icon: Check },
  { title: "En préparation", description: "Le restaurant prépare ton repas", icon: Package },
  { title: "En livraison", description: "Ton livreur est en route", icon: Truck },
  { title: "Livrée", description: "Bon appétit !", icon: MapPin },
];

/** Projette le statut serveur sur l'index d'étape de la timeline. */
const stepIndexForStatus = (status: OrderStatus): number => {
  switch (status) {
    case "pending":
      return 0;
    case "accepted":
    case "preparing":
      return 1;
    case "ready":
    case "delivering":
      return 2;
    case "completed":
      return 3;
    default:
      return 0;
  }
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  draft: "Brouillon",
  pending: "En attente d'acceptation",
  accepted: "Acceptée",
  preparing: "En préparation",
  ready: "Prête",
  delivering: "En livraison",
  completed: "Livrée",
  cancelled: "Annulée",
  not_accepted: "Non acceptée",
};

const buildItemsLabel = (order: Order): string => {
  const dishes = order.dishes_items.map((line) => `${line.dish_quantity}× ${line.dish.name}`);
  const drinks = order.drinks_items.map((line) => `${line.drink_quantity}× ${line.drink.name}`);
  return [...dishes, ...drinks].join(" · ");
};

const OrderTrackingScreen: React.FC = () => {
  const navigation = useNavigation<OrderTrackingScreenNavigationProp>();
  const route = useRoute<OrderTrackingRouteProp>();
  const { colors } = useTheme();
  const { orderId } = route.params;

  const { data, isLoading, isError } = useGetOrderQuery(orderId, {
    // Rafraîchit le statut tant que la commande est active.
    pollingInterval: 20000,
  });
  const order = data?.data;

  // Ligne de timeline plate : pastille pleine si franchie, contour neutre sinon.
  const TrackingRow: React.FC<{ step: TimelineStep; state: "done" | "current" | "todo"; isLast: boolean }> = ({
    step,
    state,
    isLast,
  }) => {
    const IconComponent = step.icon;
    const active = state === "done" || state === "current";
    return (
      <View className="flex-row items-start">
        <View className="items-center mr-4">
          <View
            className={`w-6 h-6 rounded-full items-center justify-center ${
              active
? "bg-primary-500"
: "bg-background-200"
            }`}
          >
            <IconComponent
              size={12}
              color={active
? colors.onBrand
: colors.iconMuted}
              strokeWidth={2}
            />
          </View>
          {!isLast && (
            <View className={`w-0.5 h-8 mt-2 ${state === "done"
? "bg-primary-500"
: "bg-background-200"}`} />
          )}
        </View>
        <View className="flex-1 pb-6">
          <Text className={`text-sm font-semibold mb-1 ${active
? "text-primary-500"
: "text-typography-400"}`}>
            {step.title}
          </Text>
          <Text className="text-typography-500 text-2xs">{step.description}</Text>
        </View>
      </View>
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.brand} />
        </View>
      );
    }

    if (isError || !order) {
      return (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-typography-900 text-base font-bold text-center mb-2">
            Commande introuvable
          </Text>
          <Text className="text-typography-500 text-sm text-center">
            Impossible de charger le suivi de cette commande.
          </Text>
        </View>
      );
    }

    const currentIndex = stepIndexForStatus(order.status);
    const isCancelled = order.status === "cancelled" || order.status === "not_accepted";
    const cookerName = `${order.cooker.firstname} ${order.cooker.lastname}`.trim();
    const deliveryMan = order.delivery_man as DeliveryMan | null;

    return (
      <View className="bg-background-0 rounded-t-3xl px-6 pt-6 pb-8">
        {/* Cuisinier + articles */}
        <HStack className="items-center mb-6">
          <View className="w-12 h-12 bg-background-200 rounded-2xl mr-4" />
          <VStack className="flex-1">
            <Text className="text-typography-900 text-base font-bold mb-1" numberOfLines={1}>
              {cookerName || "Restaurant"}
            </Text>
            <Text className="text-typography-500 text-2xs" numberOfLines={2}>
              {buildItemsLabel(order)}
            </Text>
          </VStack>
        </HStack>

        {/* Statut courant — bloc plat, accent danger si annulée */}
        <View className="bg-background-50 rounded-2xl p-4 mb-6">
          <Text
            className={`text-xl font-bold text-center mb-1 ${isCancelled
? "text-danger"
: "text-typography-900"}`}
          >
            {STATUS_LABEL[order.status]}
          </Text>
          <Text className="text-typography-500 text-2xs text-center uppercase tracking-wide">
            Commande #{order.id}
          </Text>
        </View>

        {/* Timeline (masquée si annulée) */}
        {!isCancelled && (
          <View className="mb-2">
            {STEPS.map((step, index) => {
              const state = index < currentIndex
                ? "done"
                : index === currentIndex
                ? "current"
                : "todo";
              return (
                <TrackingRow
                  key={step.title}
                  step={step}
                  state={state}
                  isLast={index === STEPS.length - 1}
                />
              );
            })}
          </View>
        )}

        {/* Livreur (si assigné) — carte plate */}
        {deliveryMan && (
          <View className="bg-background-50 rounded-2xl p-4 mt-2">
            <HStack className="items-center justify-between">
              <HStack className="items-center flex-1">
                {deliveryMan.photo
? (
                  <Image
                    source={{ uri: deliveryMan.photo }}
                    className="w-12 h-12 rounded-full mr-4"
                    resizeMode="cover"
                  />
                )
: (
                  <View className="w-12 h-12 rounded-full mr-4 bg-background-200" />
                )}
                <VStack>
                  <Text className="text-typography-900 text-base font-semibold">
                    {`${deliveryMan.firstname ?? ""} ${deliveryMan.lastname ?? ""}`.trim() || "Livreur"}
                  </Text>
                  <Text className="text-typography-500 text-2xs">Livreur</Text>
                </VStack>
              </HStack>
              <HStack className="gap-3">
                <TouchableOpacity className="w-12 h-12 bg-primary-500 rounded-full items-center justify-center active:scale-95">
                  <Phone size={18} color={colors.onBrand} strokeWidth={2} />
                </TouchableOpacity>
                <TouchableOpacity className="w-12 h-12 bg-primary-500 rounded-full items-center justify-center active:scale-95">
                  <MessageCircle size={18} color={colors.onBrand} strokeWidth={2} />
                </TouchableOpacity>
              </HStack>
            </HStack>
          </View>
        )}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      {/* Carte */}
      <View className="flex-1 relative">
        <View className="flex-1 bg-background-100">
          <MapView
            provider={Platform.OS === "android"
? PROVIDER_GOOGLE
: PROVIDER_DEFAULT}
            style={{ width: "100%", height: "100%" }}
          />
        </View>

        {/* En-tête flottant superposé à la carte — retour + titre sur voile sombre */}
        <View className="absolute top-16 left-0 right-0 px-6 z-50 flex-row items-center justify-between">
          <TouchableOpacity
            className="w-12 h-12 bg-black/40 rounded-full items-center justify-center active:scale-95"
            onPress={() => navigation.goBack()}
            activeOpacity={0.85}
          >
            <ChevronLeft size={22} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
          <View className="bg-black/40 rounded-full px-4 py-2">
            <Text className="text-white text-sm font-semibold">Suivi de commande</Text>
          </View>
          <View className="w-12" />
        </View>
      </View>

      {renderContent()}
    </View>
  );
};

export default OrderTrackingScreen;
