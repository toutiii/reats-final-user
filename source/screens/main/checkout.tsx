import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { skipToken } from "@reduxjs/toolkit/query";
import { useStripe } from "@stripe/stripe-react-native";
import { AlertCircle, CreditCard, MapPin } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  clearCart,
  selectCart,
  selectCartServiceFees,
  selectCartSubtotal,
  selectCreateOrderItems,
} from "@/store/slices/cart";
import { useCreateOrderMutation } from "@/store/api/ordersApi";
import { useGetCustomerProfileQuery } from "@/store/api/customerApi";
import type { OrderDraft } from "@/store/api/types";
import { formatPrice } from "@/utils/formats";
import { useTheme } from "@/theme";

type CheckoutStackParamList = {
  Checkout: undefined;
  OrderTracking: { orderId: number };
  Cart: { paddingBottom?: boolean };
};

type CheckoutNavigationProp = StackNavigationProp<CheckoutStackParamList, "Checkout">;

/**
 * Adresse de livraison par défaut. L'API adresses n'étant pas encore branchée
 * côté front, on retombe sur cet `addressID` tant que le panier n'en porte pas.
 */
const MOCK_ADDRESS_ID = 10;

const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<CheckoutNavigationProp>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const cart = useAppSelector(selectCart);
  const subtotal = useAppSelector(selectCartSubtotal);
  const serviceFees = useAppSelector(selectCartServiceFees);
  const orderItems = useAppSelector(selectCreateOrderItems);
  const customerId = useAppSelector(
    (state) => state.auth.customer?.id ?? state.auth.userId,
  );

  const { data: profileResponse } = useGetCustomerProfileQuery(customerId ?? skipToken);
  const stripeCustomerId = profileResponse?.data.stripe_id ?? null;

  const [createOrder] = useCreateOrderMutation();
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [status, setStatus] = useState<"preparing" | "ready" | "error">("preparing");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState<boolean>(false);
  const preparedRef = useRef<boolean>(false);

  const addressId = cart.addressId ?? MOCK_ADDRESS_ID;

  const prepare = useCallback(async () => {
    if (customerId === null || cart.cookerId === null || cart.items.length === 0) {
      setStatus("error");
      setErrorMessage("Ton panier est vide ou ton compte n'est pas identifié.");
      return;
    }

    setStatus("preparing");
    setErrorMessage(null);

    try {
      const created = await createOrder({
        customerID: customerId,
        addressID: addressId,
        cookerID: cart.cookerId,
        ...orderItems,
      }).unwrap();

      const order = created.data;
      setDraft(order);

      const initResult = await initPaymentSheet({
        merchantDisplayName: "Reats",
        paymentIntentClientSecret: order.stripe_payment_intent_secret,
        ...(stripeCustomerId
          ? {
              customerId: stripeCustomerId,
              customerEphemeralKeySecret: order.ephemeral_key,
            }
          : {}),
        allowsDelayedPaymentMethods: false,
        returnURL: "reats://stripe-redirect",
      });

      if (initResult.error) {
        setStatus("error");
        setErrorMessage(initResult.error.message);
        return;
      }

      setStatus("ready");
    } catch {
      setStatus("error");
      setErrorMessage("Impossible de préparer le paiement. Réessaie dans un instant.");
    }
  }, [
    addressId,
    cart.cookerId,
    cart.items.length,
    createOrder,
    customerId,
    initPaymentSheet,
    orderItems,
    stripeCustomerId,
  ]);

  useEffect(() => {
    if (preparedRef.current) {
      return;
    }
    preparedRef.current = true;
    void prepare();
  }, [prepare]);

  const handlePay = async () => {
    if (status !== "ready" || draft === null || isPaying) {
      return;
    }

    setIsPaying(true);
    const { error } = await presentPaymentSheet();
    setIsPaying(false);

    if (error) {
      // L'annulation utilisateur n'est pas une erreur : on reste sur l'écran.
      if (error.code !== "Canceled") {
        setErrorMessage(error.message);
      }
      return;
    }

    // Paiement autorisé : le webhook Stripe bascule la commande en `pending`.
    dispatch(clearCart());
    navigation.replace("OrderTracking", { orderId: draft.id });
  };

  const displaySubtotal = draft?.sub_total ?? subtotal;
  const displayServiceFees = draft?.service_fees ?? serviceFees;
  const displayDelivery = draft?.delivery_fees ?? null;
  const displayTotal = draft?.total_amount ?? displaySubtotal + displayServiceFees;

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification title="Paiement" onBack={() => navigation.goBack()} right={<View className="w-10" />} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 12 }}
      >
        {/* Adresse — carte plate, séparation par la surface */}
        <View className="bg-background-50 rounded-2xl p-4 mb-3">
          <HStack className="items-center">
            <View className="w-9 h-9 rounded-full bg-background-100 items-center justify-center mr-3">
              <MapPin size={16} color={colors.brand} strokeWidth={2} />
            </View>
            <VStack className="flex-1">
              <Text className="text-typography-500 text-2xs font-semibold uppercase tracking-wider">
                Livré à
              </Text>
              <Text className="text-typography-900 text-sm font-semibold mt-0.5" numberOfLines={1}>
                2118 Thornridge Cir, Syracuse
              </Text>
            </VStack>
          </HStack>
        </View>

        {/* Récapitulatif des articles — carte plate */}
        <View className="bg-background-50 rounded-2xl p-4 mb-3">
          <Text className="text-typography-900 text-sm font-bold mb-3">
            {cart.restaurantName ?? "Ta commande"}
          </Text>
          {cart.items.map((item) => (
            <HStack
              key={`${item.kind}-${item.id}-${item.size ?? ""}`}
              className="items-center justify-between mb-2"
            >
              <Text className="text-typography-600 text-sm font-medium flex-1" numberOfLines={1}>
                {item.quantity}× {item.name}
              </Text>
              <Text className="text-typography-900 text-sm font-semibold">
                {formatPrice(item.price * item.quantity)}
              </Text>
            </HStack>
          ))}
        </View>

        {/* Détail des montants — carte plate, lignes serrées */}
        <View className="bg-background-50 rounded-2xl p-4">
          <HStack className="items-center justify-between mb-2">
            <Text className="text-typography-500 text-sm font-medium">Sous-total</Text>
            <Text className="text-typography-900 text-sm font-semibold">
              {formatPrice(displaySubtotal)}
            </Text>
          </HStack>
          <HStack className="items-center justify-between mb-2">
            <Text className="text-typography-500 text-sm font-medium">Frais de service</Text>
            <Text className="text-typography-900 text-sm font-semibold">
              {formatPrice(displayServiceFees)}
            </Text>
          </HStack>
          <HStack className="items-center justify-between mb-3">
            <Text className="text-typography-500 text-sm font-medium">Livraison</Text>
            <Text className="text-typography-900 text-sm font-semibold">
              {displayDelivery === null
? "…"
: formatPrice(displayDelivery)}
            </Text>
          </HStack>
          <View className="h-px bg-background-100 mb-3" />
          <HStack className="items-center justify-between">
            <Text className="text-typography-900 text-sm font-semibold">Total</Text>
            <Text className="text-typography-900 text-xl font-bold">
              {formatPrice(displayTotal)}
            </Text>
          </HStack>
        </View>

        {status === "error" && errorMessage
? (
          <HStack className="items-center mt-4 px-1">
            <AlertCircle size={16} color={colors.danger} strokeWidth={2} />
            <Text className="text-danger text-2xs font-medium ml-2 flex-1">{errorMessage}</Text>
          </HStack>
        )
: null}
      </ScrollView>

      {/* CTA paiement — barre plate, séparation par un filet */}
      <View
        className="bg-background-0 border-t border-background-100 px-5 pt-4"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        {status === "error"
? (
          <PressableScale
            scaleTo={0.97}
            className="h-14 bg-background-100 rounded-xl items-center justify-center"
            onPress={() => {
              preparedRef.current = false;
              void prepare();
            }}
          >
            <Text className="text-typography-900 text-sm font-semibold">Réessayer</Text>
          </PressableScale>
        )
: (
          <PressableScale
            scaleTo={0.97}
            className="h-14 bg-primary-500 rounded-xl items-center justify-center"
            style={{ opacity: status === "ready"
? 1
: 0.5 }}
            onPress={handlePay}
          >
            {status === "preparing" || isPaying
? (
              <ActivityIndicator color={colors.onBrand} />
            )
: (
              <HStack className="items-center">
                <CreditCard size={18} color={colors.onBrand} strokeWidth={2} />
                <Text className="text-white text-sm font-semibold ml-2">
                  Payer · {formatPrice(displayTotal)}
                </Text>
              </HStack>
            )}
          </PressableScale>
        )}
      </View>
    </View>
  );
};

export default CheckoutScreen;
