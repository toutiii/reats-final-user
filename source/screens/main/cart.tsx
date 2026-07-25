import React, { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Plus, Minus, X, ShoppingCart, MapPin } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import ScreenHeader from "@/components/common/screen-header";
import { useTheme } from "@/theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  decrementItem,
  incrementItem,
  removeItem,
  selectCartItems,
  selectCartServiceFees,
  selectCartSubtotal,
  type CartItem,
} from "@/store/slices/cart";
import { formatPrice } from "@/utils/formats";
import { useTabBarScrollHandler } from "@/components/common/tab-bar/scroll-context";

type RootStackParamList = {
  FoodDetails: undefined;
  Cart: { paddingBottom?: boolean };
  Checkout: undefined;
};

type CartScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "Cart">;
  route: RouteProp<RootStackParamList, "Cart">;
};

/** Identifiant de ligne (kind + id + size) pour cibler un article dans le panier. */
type CartLineKey = Pick<CartItem, "kind" | "id" | "size">;
const lineKey = (item: CartItem): CartLineKey => ({
  kind: item.kind,
  id: item.id,
  size: item.size,
});

interface CartItemProps {
  item: CartItem;
  isEditMode: boolean;
  onIncrement: (_key: CartLineKey) => void;
  onDecrement: (_key: CartLineKey) => void;
  onRemove: (_key: CartLineKey) => void;
  navigation: StackNavigationProp<RootStackParamList, "Cart">;
}

/** État vide : illustration teintée plate et CTA plat vers les restaurants. */
const EmptyCartComponent: React.FC<{ onBackPress: () => void }> = ({ onBackPress }) => {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
        <ShoppingCart size={28} color={colors.brand} strokeWidth={1.8} />
      </View>
      <Text className="text-typography-900 text-base font-bold text-center mb-1">
        Ton panier est vide
      </Text>
      <Text className="text-typography-500 text-sm text-center leading-5 max-w-xs mb-6">
        Tu n'as encore rien ajouté. Explore les restaurants pour trouver ton prochain repas.
      </Text>
      <PressableScale
        scaleTo={0.97}
        className="h-14 w-full bg-primary-500 rounded-xl items-center justify-center"
        onPress={onBackPress}
      >
        <Text className="text-white text-sm font-semibold">Découvrir les restaurants</Text>
      </PressableScale>
    </View>
  );
};

/** Carte article plate : vignette, nom/taille/prix, contrôle quantité rond. */
const CartItemComponent: React.FC<CartItemProps> = ({
  item,
  isEditMode,
  onIncrement,
  onDecrement,
  onRemove,
  navigation,
}) => {
  const { colors } = useTheme();
  return (
    <View className="bg-background-50 rounded-2xl p-3 mb-3">
      <HStack className="items-center">
        <FoodImage
          uri={item.image ?? ""}
          className="w-16 h-16 rounded-xl"
          gradient
          gradientOpacity={0.12}
        />

        <TouchableOpacity
          className="flex-1 ml-3"
          activeOpacity={0.7}
          onPress={() => navigation.navigate("FoodDetails")}
        >
          <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
            {item.name}
          </Text>
          {item.size
? (
            <Text className="text-typography-500 text-2xs font-medium mt-0.5">{item.size}</Text>
          )
: null}
          <Text className="text-primary-500 text-sm font-bold mt-1">{formatPrice(item.price)}</Text>
        </TouchableOpacity>

        <VStack className="items-end justify-between self-stretch py-0.5">
          {isEditMode
? (
            <PressableScale
              scaleTo={0.85}
              className="w-7 h-7 rounded-full bg-background-100 items-center justify-center"
              onPress={() => onRemove(lineKey(item))}
            >
              <X size={14} color={colors.danger} strokeWidth={2} />
            </PressableScale>
          )
: (
            <View className="h-7" />
          )}

          <HStack className="items-center">
            <PressableScale
              scaleTo={0.85}
              className="w-8 h-8 rounded-full bg-background-100 items-center justify-center"
              onPress={() => onDecrement(lineKey(item))}
            >
              <Minus size={14} color={colors.icon} strokeWidth={2} />
            </PressableScale>
            <Text className="text-typography-900 text-sm font-bold w-9 text-center">
              {item.quantity}
            </Text>
            <PressableScale
              scaleTo={0.85}
              className="w-8 h-8 rounded-full bg-primary-500 items-center justify-center"
              onPress={() => onIncrement(lineKey(item))}
            >
              <Plus size={14} color={colors.onBrand} strokeWidth={2} />
            </PressableScale>
          </HStack>
        </VStack>
      </HStack>
    </View>
  );
};

const CartScreen: React.FC<CartScreenNavigationProp> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const showTabSpace = !route.params?.paddingBottom;
  const dispatch = useAppDispatch();
  const onScroll = useTabBarScrollHandler();

  const cartItems = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartSubtotal);
  const serviceFees = useAppSelector(selectCartServiceFees);

  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  const total = subtotal + serviceFees;
  const isCartEmpty = cartItems.length === 0;

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title={isEditMode
? "Modifier le panier"
: "Mon panier"}
        onBack={() => navigation.goBack()}
        right={
          !isCartEmpty
? (
            <TouchableOpacity
              className="px-3 py-2 rounded-xl active:bg-background-50"
              onPress={() => setIsEditMode(!isEditMode)}
              activeOpacity={0.7}
            >
              <Text className="text-primary-500 text-xs font-semibold">
                {isEditMode
? "OK"
: "Modifier"}
              </Text>
            </TouchableOpacity>
          )
: (
            <View className="w-10" />
          )
        }
      />

      {isCartEmpty
? (
        <EmptyCartComponent onBackPress={() => navigation.goBack()} />
      )
: (
        <>
          <Animated.ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 }}
          >
            {cartItems.map((item) => (
              <CartItemComponent
                key={`${item.kind}-${item.id}-${item.size ?? ""}`}
                item={item}
                isEditMode={isEditMode}
                onIncrement={(key) => dispatch(incrementItem(key))}
                onDecrement={(key) => dispatch(decrementItem(key))}
                onRemove={(key) => dispatch(removeItem(key))}
                navigation={navigation}
              />
            ))}
          </Animated.ScrollView>

          {/* Panneau récap : filet haut, aucune ombre */}
          <View
            className="bg-background-0 border-t border-background-100 px-5 pt-4"
            style={{
              paddingBottom: insets.bottom + (showTabSpace
? 84
: 16),
            }}
          >
            {/* Adresse de livraison */}
            <HStack className="items-center mb-4">
              <View className="w-9 h-9 rounded-xl bg-background-50 items-center justify-center mr-3">
                <MapPin size={16} color={colors.brand} strokeWidth={1.8} />
              </View>
              <VStack className="flex-1">
                <Text className="text-typography-400 text-2xs font-semibold uppercase tracking-wider">
                  Livré à
                </Text>
                <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
                  2118 Thornridge Cir, Syracuse
                </Text>
              </VStack>
              <TouchableOpacity className="px-2 py-1 active:opacity-60" activeOpacity={0.7}>
                <Text className="text-primary-500 text-xs font-semibold">Changer</Text>
              </TouchableOpacity>
            </HStack>

            <View className="h-px bg-background-100 mb-4" />

            {/* Détail des montants */}
            <HStack className="items-center justify-between mb-2">
              <Text className="text-typography-500 text-sm font-medium">Sous-total</Text>
              <Text className="text-typography-900 text-sm font-semibold">
                {formatPrice(subtotal)}
              </Text>
            </HStack>
            <HStack className="items-center justify-between mb-2">
              <Text className="text-typography-500 text-sm font-medium">Frais de service</Text>
              <Text className="text-typography-900 text-sm font-semibold">
                {formatPrice(serviceFees)}
              </Text>
            </HStack>
            <HStack className="items-center justify-between mb-3">
              <Text className="text-typography-500 text-sm font-medium">Livraison</Text>
              <Text className="text-typography-400 text-2xs font-medium">
                Calculée à l'étape suivante
              </Text>
            </HStack>
            <HStack className="items-center justify-between mb-4">
              <Text className="text-typography-500 text-2xs font-semibold uppercase tracking-wider">
                Total
              </Text>
              <Text className="text-typography-900 text-xl font-bold">{formatPrice(total)}</Text>
            </HStack>

            <PressableScale
              scaleTo={0.97}
              className="h-14 bg-primary-500 rounded-xl items-center justify-center"
              onPress={() => navigation.navigate("Checkout")}
            >
              <Text className="text-white text-sm font-semibold">
                Commander · {formatPrice(total)}
              </Text>
            </PressableScale>
          </View>
        </>
      )}
    </View>
  );
};

export default CartScreen;
