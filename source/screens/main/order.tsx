import React, { useState } from "react";
import { ScrollView, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import ScreenHeader from "@/components/common/screen-header";
import { AppAlertConfirm } from "@/components/common/app-alert-confirm";
import { useTheme } from "@/theme";
import {
  useGetActiveOrdersQuery,
  useGetOrderHistoryQuery,
  useUpdateOrderStatusMutation,
} from "@/store/api/ordersApi";
import type { Order, OrderStatus } from "@/store/api/types";
import { formatPrice } from "@/utils/formats";

type RootStackParamList = {
  Order: undefined;
  OrderTracking: { orderId: number };
};

type OrderScreenNavigationProp = StackNavigationProp<RootStackParamList, "Order">;

type TabType = "ongoing" | "history";

const STATUS_LABEL: Record<OrderStatus, string> = {
  draft: "Brouillon",
  pending: "En attente",
  accepted: "Acceptée",
  preparing: "En préparation",
  ready: "Prête",
  delivering: "En livraison",
  completed: "Livrée",
  cancelled: "Annulée",
  not_accepted: "Non acceptée",
};

/** Couleur de statut par token : livrée = succès, annulée/refusée = danger, sinon accent. */
const statusColorClass = (status: OrderStatus): string => {
  if (status === "completed") {
    return "text-success-600";
  }
  if (status === "cancelled" || status === "not_accepted") {
    return "text-error-500";
  }
  return "text-primary-500";
};

const itemCount = (order: Order): number => {
  const dishes = order.dishes_items.reduce((total, line) => total + line.dish_quantity, 0);
  const drinks = order.drinks_items.reduce((total, line) => total + line.drink_quantity, 0);
  return dishes + drinks;
};

const orderImage = (order: Order): string => {
  const firstDish = order.dishes_items[0]?.dish;
  return firstDish?.photo ?? "";
};

const cookerName = (order: Order): string =>
  `${order.cooker.firstname} ${order.cooker.lastname}`.trim() || "Restaurant";

const OrderScreen: React.FC = () => {
  const navigation = useNavigation<OrderScreenNavigationProp>();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>("ongoing");
  const [orderToCancel, setOrderToCancel] = useState<number | null>(null);

  const active = useGetActiveOrdersQuery(undefined, { skip: activeTab !== "ongoing" });
  const history = useGetOrderHistoryQuery(undefined, { skip: activeTab !== "history" });
  const [updateOrderStatus, { isLoading: isCancelling }] = useUpdateOrderStatusMutation();

  const current = activeTab === "ongoing"
? active
: history;
  const orders = current.data?.data.results ?? [];

  const handleCancel = async () => {
    if (orderToCancel === null) {
      return;
    }
    try {
      await updateOrderStatus({ orderId: orderToCancel, status: "cancelled" }).unwrap();
    } finally {
      setOrderToCancel(null);
    }
  };

  /** Onglet plat : libellé serré, soulignement orange sous l'actif. */
  const TabButton: React.FC<{ tab: TabType; title: string }> = ({ tab, title }) => {
    const isActive = activeTab === tab;
    return (
      <TouchableOpacity className="flex-1 pb-3" onPress={() => setActiveTab(tab)} activeOpacity={0.8}>
        <Text
          className={`text-center text-sm font-bold ${
            isActive
? "text-primary-500"
: "text-typography-400"
          }`}
        >
          {title}
        </Text>
        {isActive
? (
          <View className="absolute bottom-0 left-8 right-8 h-0.5 bg-primary-500 rounded-full" />
        )
: null}
      </TouchableOpacity>
    );
  };

  /** Carte commande plate : vignette, méta fine, montant accent, actions plates. */
  const OrderCard: React.FC<{ order: Order }> = ({ order }) => (
    <View className="bg-background-50 rounded-2xl p-3.5 mb-3">
      <HStack className="items-start gap-3">
        <FoodImage uri={orderImage(order)} className="w-14 h-14 rounded-xl" />
        <VStack className="flex-1">
          <HStack className="items-start justify-between mb-1">
            <Text className="text-typography-900 text-sm font-bold flex-1" numberOfLines={1}>
              {cookerName(order)}
            </Text>
            <Text className="text-typography-400 text-2xs font-medium ml-2">#{order.id}</Text>
          </HStack>

          <HStack className="items-center mb-1.5">
            <Text className="text-primary-500 text-sm font-bold">
              {formatPrice(order.total_amount)}
            </Text>
            <View className="w-1 h-1 bg-typography-300 rounded-full mx-2" />
            <Text className="text-typography-500 text-2xs font-medium">
              {itemCount(order)} article{itemCount(order) > 1
? "s"
: ""}
            </Text>
          </HStack>

          <Text className={`text-2xs font-bold mb-3 ${statusColorClass(order.status)}`}>
            {STATUS_LABEL[order.status]}
          </Text>

          {activeTab === "ongoing"
? (
            <HStack className="gap-2.5">
              <PressableScale
                scaleTo={0.97}
                className="flex-1 h-10 bg-primary-500 rounded-xl items-center justify-center"
                onPress={() => navigation.navigate("OrderTracking", { orderId: order.id })}
              >
                <Text className="text-sm font-bold" style={{ color: colors.onBrand }}>
                  Suivre
                </Text>
              </PressableScale>
              <PressableScale
                scaleTo={0.97}
                className="flex-1 h-10 rounded-xl items-center justify-center border border-background-200"
                onPress={() => setOrderToCancel(order.id)}
              >
                <Text className="text-typography-600 text-sm font-bold">Annuler</Text>
              </PressableScale>
            </HStack>
          )
: (
            <PressableScale
              scaleTo={0.97}
              className="h-10 rounded-xl items-center justify-center border border-background-200"
              onPress={() => navigation.navigate("OrderTracking", { orderId: order.id })}
            >
              <Text className="text-typography-600 text-sm font-bold">Voir le détail</Text>
            </PressableScale>
          )}
        </VStack>
      </HStack>
    </View>
  );

  const renderList = () => {
    if (current.isLoading) {
      return (
        <View className="items-center justify-center py-24">
          <ActivityIndicator color={colors.brand} />
        </View>
      );
    }

    if (orders.length === 0) {
      return (
        <View className="items-center justify-center py-24 px-8">
          <Text className="text-typography-900 text-base font-bold text-center mb-1">
            {activeTab === "ongoing"
? "Aucune commande en cours"
: "Aucune commande passée"}
          </Text>
          <Text className="text-typography-500 text-sm text-center">
            {activeTab === "ongoing"
              ? "Tes commandes actives apparaîtront ici."
              : "Ton historique de commandes apparaîtra ici."}
          </Text>
        </View>
      );
    }

    return orders.map((order) => <OrderCard key={order.id} order={order} />);
  };

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification title="Mes commandes" onBack={() => navigation.goBack()} />

      {/* Onglets plats séparés par un filet de fond */}
      <View className="px-6 border-b border-background-100">
        <HStack className="relative">
          <TabButton tab="ongoing" title="En cours" />
          <TabButton tab="history" title="Historique" />
        </HStack>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        {renderList()}
      </ScrollView>

      <AppAlertConfirm
        isOpen={orderToCancel !== null}
        onClose={() => setOrderToCancel(null)}
        onConfirm={handleCancel}
        title="Annuler la commande ?"
        description="Cette action est définitive. Si le paiement a déjà été autorisé, il sera libéré."
        confirmLabel="Annuler la commande"
        cancelLabel="Garder"
        action="negative"
        isLoading={isCancelling}
      />
    </View>
  );
};

export default OrderScreen;
