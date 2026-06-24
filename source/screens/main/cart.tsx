import React, { useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, Plus, Minus, X, ShoppingCart, MapPin } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { enter } from "@/constants/motion";

type RootStackParamList = {
  FoodDetails: undefined;
  Cart: { paddingBottom?: boolean };
  Order: undefined;
};

type CartScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "Cart">;
  route: RouteProp<RootStackParamList, "Cart">;
};

interface CartItem {
  id: number;
  name: string;
  subtitle: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

interface CartItemProps {
  item: CartItem;
  index: number;
  isEditMode: boolean;
  updateQuantity: (id: number, change: number) => void;
  removeItem: (id: number) => void;
  navigation: any;
}

const EmptyCartComponent: React.FC<{ onBackPress: () => void }> = ({ onBackPress }) => (
  <View className="flex-1 items-center justify-center px-8">
    <Animated.View
      entering={enter(0)}
      className="w-24 h-24 rounded-full bg-orange-50 items-center justify-center mb-6"
    >
      <ShoppingCart size={40} color="#FF7622" strokeWidth={1.6} />
    </Animated.View>
    <Animated.View entering={enter(1)} className="items-center">
      <Text className="text-gray-900 text-[22px] font-extrabold text-center mb-2 tracking-tight">
        Ton panier est vide
      </Text>
      <Text className="text-gray-500 text-[15px] text-center leading-6 max-w-xs mb-8">
        Tu n'as encore rien ajouté. Explore les restaurants pour trouver ton prochain repas.
      </Text>
    </Animated.View>
    <Animated.View entering={enter(2)} className="w-full">
      <PressableScale
        scaleTo={0.97}
        className="h-14 bg-orange-500 rounded-2xl items-center justify-center"
        style={{
          shadowColor: "#FF7622",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.35,
          shadowRadius: 14,
          elevation: 8,
        }}
        onPress={onBackPress}
      >
        <Text className="text-white text-[16px] font-extrabold tracking-tight">
          Découvrir les restaurants
        </Text>
      </PressableScale>
    </Animated.View>
  </View>
);

const CartItemComponent: React.FC<CartItemProps> = ({
  item,
  index,
  isEditMode,
  updateQuantity,
  removeItem,
  navigation,
}) => {
  return (
    <Animated.View entering={enter(index)} className="mb-3">
      <View
        className="bg-white rounded-3xl p-3"
        style={{
          shadowColor: "#0f172a",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
          elevation: 2,
        }}
      >
        <HStack className="items-center">
          <FoodImage
            uri={item.image}
            className="w-20 h-20 rounded-2xl"
            gradient
            gradientOpacity={0.12}
          />

          <TouchableOpacity
            className="flex-1 ml-3.5"
            activeOpacity={0.7}
            onPress={() => navigation.navigate("FoodDetails")}
          >
            <Text className="text-gray-900 text-[16px] font-extrabold tracking-tight" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-gray-400 text-[13px] font-medium mt-0.5">
              {item.subtitle} · {item.size}
            </Text>
            <Text className="text-gray-900 text-[17px] font-extrabold mt-1.5">
              ${item.price}
            </Text>
          </TouchableOpacity>

          <VStack className="items-end justify-between self-stretch py-0.5">
            {isEditMode ? (
              <Animated.View entering={FadeIn.duration(180)}>
                <PressableScale
                  scaleTo={0.85}
                  className="w-7 h-7 rounded-full bg-red-500 items-center justify-center"
                  onPress={() => removeItem(item.id)}
                >
                  <X size={14} color="#FFFFFF" strokeWidth={2.6} />
                </PressableScale>
              </Animated.View>
            ) : (
              <View className="h-7" />
            )}

            <HStack className="items-center">
              <PressableScale
                scaleTo={0.85}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                onPress={() => updateQuantity(item.id, -1)}
              >
                <Minus size={14} color="#1f2937" strokeWidth={2.6} />
              </PressableScale>
              <Text className="text-gray-900 text-[16px] font-extrabold w-9 text-center">
                {item.quantity}
              </Text>
              <PressableScale
                scaleTo={0.85}
                className="w-8 h-8 rounded-full bg-orange-500 items-center justify-center"
                onPress={() => updateQuantity(item.id, 1)}
              >
                <Plus size={14} color="#FFFFFF" strokeWidth={2.6} />
              </PressableScale>
            </HStack>
          </VStack>
        </HStack>
      </View>
    </Animated.View>
  );
};

const CartScreen: React.FC<CartScreenNavigationProp> = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const showTabSpace = !route.params?.paddingBottom;

  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 1,
      name: "Pizza Calzone",
      subtitle: "European",
      size: '14"',
      price: 64,
      quantity: 2,
      image:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=300&fit=crop",
    },
    {
      id: 2,
      name: "Pizza Calzone",
      subtitle: "European",
      size: '14"',
      price: 32,
      quantity: 1,
      image:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=300&fit=crop",
    },
  ]);

  const updateQuantity = (id: number, change: number) =>
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );

  const removeItem = (id: number) =>
    setCartItems((prev) => prev.filter((item) => item.id !== id));

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = subtotal > 0 ? 2 : 0;
  const total = subtotal + deliveryFee;
  const isCartEmpty = cartItems.length === 0;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View style={{ paddingTop: insets.top + 8 }} className="bg-gray-50 px-5 pb-3">
        <HStack className="items-center justify-between">
          <PressableScale
            scaleTo={0.9}
            className="w-11 h-11 items-center justify-center rounded-2xl bg-white"
            style={{
              shadowColor: "#0f172a",
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 2,
            }}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={22} color="#1f2937" strokeWidth={2.6} />
          </PressableScale>

          <Text className="text-gray-900 text-[18px] font-extrabold tracking-tight">
            {isEditMode ? "Modifier le panier" : "Mon panier"}
          </Text>

          {!isCartEmpty ? (
            <TouchableOpacity
              className="px-3 py-2 rounded-xl active:bg-gray-100"
              onPress={() => setIsEditMode(!isEditMode)}
              activeOpacity={0.7}
            >
              <Text className="text-orange-500 text-[13px] font-extrabold">
                {isEditMode ? "OK" : "Modifier"}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="w-11" />
          )}
        </HStack>
      </View>

      {isCartEmpty ? (
        <EmptyCartComponent onBackPress={() => navigation.goBack()} />
      ) : (
        <>
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: 20, paddingBottom: 12 }}
          >
            {cartItems.map((item, index) => (
              <CartItemComponent
                key={item.id}
                item={item}
                index={index}
                isEditMode={isEditMode}
                updateQuantity={updateQuantity}
                removeItem={removeItem}
                navigation={navigation}
              />
            ))}
          </ScrollView>

          {/* Récap sticky */}
          <View
            className="bg-white rounded-t-3xl px-5 pt-5"
            style={{
              paddingBottom: insets.bottom + (showTabSpace ? 84 : 16),
              shadowColor: "#0f172a",
              shadowOffset: { width: 0, height: -6 },
              shadowOpacity: 0.08,
              shadowRadius: 18,
              elevation: 12,
            }}
          >
            {/* Adresse de livraison */}
            <HStack className="items-center mb-4">
              <View className="w-9 h-9 rounded-full bg-orange-50 items-center justify-center mr-3">
                <MapPin size={17} color="#FF7622" strokeWidth={2.2} />
              </View>
              <VStack className="flex-1">
                <Text className="text-gray-400 text-[11px] font-bold uppercase tracking-wider">
                  Livré à
                </Text>
                <Text className="text-gray-900 text-[14px] font-semibold" numberOfLines={1}>
                  2118 Thornridge Cir, Syracuse
                </Text>
              </VStack>
              <TouchableOpacity className="px-2 py-1 active:opacity-60" activeOpacity={0.7}>
                <Text className="text-orange-500 text-[13px] font-extrabold">Changer</Text>
              </TouchableOpacity>
            </HStack>

            <View className="h-px bg-gray-100 mb-4" />

            {/* Détail des montants */}
            <HStack className="items-center justify-between mb-2">
              <Text className="text-gray-500 text-[14px] font-medium">Sous-total</Text>
              <Text className="text-gray-900 text-[14px] font-semibold">${subtotal}</Text>
            </HStack>
            <HStack className="items-center justify-between mb-3">
              <Text className="text-gray-500 text-[14px] font-medium">Livraison</Text>
              <Text className="text-gray-900 text-[14px] font-semibold">${deliveryFee}</Text>
            </HStack>
            <HStack className="items-center justify-between mb-5">
              <Text className="text-gray-900 text-[16px] font-extrabold tracking-tight">Total</Text>
              <Text className="text-gray-900 text-[22px] font-extrabold tracking-tight">
                ${total}
              </Text>
            </HStack>

            <PressableScale
              scaleTo={0.97}
              className="h-14 bg-orange-500 rounded-2xl items-center justify-center"
              style={{
                shadowColor: "#FF7622",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.35,
                shadowRadius: 14,
                elevation: 8,
              }}
              onPress={() => navigation.navigate("Order")}
            >
              <Text className="text-white text-[16px] font-extrabold tracking-tight">
                Commander · ${total}
              </Text>
            </PressableScale>
          </View>
        </>
      )}
    </View>
  );
};

export default CartScreen;
