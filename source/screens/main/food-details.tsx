import React, { useMemo, useState } from "react";
import { ScrollView, View, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChevronLeft,
  Heart,
  Star,
  Truck,
  Clock,
  Flame,
  Check,
  Plus,
  Minus,
} from "lucide-react-native";
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
} from "@/components/ui/actionsheet";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { productDetails } from "@/mocks/products";
import { ProductSize } from "@/types/product";
import { useAppDispatch } from "@/store/hooks";
import { addItem } from "@/store/slices/cart";
import { formatPrice } from "@/utils/formats";
import { useTheme } from "@/theme";

/**
 * Cuisinier mock associé au restaurant affiché. Le catalogue front n'expose pas
 * encore le `cookerID` réel (API plats/restaurants non branchée) : valeur fixe
 * en attendant, cohérente avec le payload de création de commande (#12).
 */
const MOCK_COOKER_ID = 6;

/** Suppléments payants (mock) — image + prix, ajustent le prix unitaire. */
type Extra = { id: string; name: string; price: number; image: string };
const EXTRAS: Extra[] = [
  {
    id: "cheese",
    name: "Extra fromage",
    price: 1.5,
    image: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200&h=200&fit=crop&q=80",
  },
  {
    id: "bacon",
    name: "Bacon croustillant",
    price: 2,
    image: "https://images.unsplash.com/photo-1528607929212-2636ec44253e?w=200&h=200&fit=crop&q=80",
  },
  {
    id: "onion",
    name: "Oignons caramélisés",
    price: 1,
    image: "https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=200&h=200&fit=crop&q=80",
  },
  {
    id: "sauce",
    name: "Double sauce maison",
    price: 0.8,
    image: "https://images.unsplash.com/photo-1607013251379-e6eecfffe234?w=200&h=200&fit=crop&q=80",
  },
  {
    id: "egg",
    name: "Œuf au plat",
    price: 1.2,
    image: "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=200&h=200&fit=crop&q=80",
  },
];

type TabsParamList = {
  Home: undefined;
  Cart: { paddingBottom: boolean };
};

type RootStackParamList = {
  Home: undefined;
  CategoriesDetails: undefined;
  FoodDetails: { productId: string };
  Cart: { paddingBottom: boolean };
  Tabs: {
    screen: keyof TabsParamList;
    params?: TabsParamList[keyof TabsParamList];
  };
};

type FoodDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, "FoodDetails">;

const HERO_HEIGHT = 320;

const FoodDetailsScreen: React.FC = () => {
  const navigation = useNavigation<FoodDetailsScreenNavigationProp>();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const [quantity, setQuantity] = useState<number>(1);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [selectedSizeId, setSelectedSizeId] = useState<string>("14");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [showExtrasSheet, setShowExtrasSheet] = useState<boolean>(false);
  const [note, setNote] = useState<string>("");

  const handleQuantityChange = (change: number) =>
    setQuantity((prev) => Math.max(1, prev + change));
  const handleSizeSelect = (sizeId: string) => setSelectedSizeId(sizeId);
  const handleFavoriteToggle = () => setIsFavorite((v) => !v);
  const toggleExtra = (id: string) =>
    setSelectedExtras((prev) =>
      (prev.includes(id)
? prev.filter((x) => x !== id)
: [...prev, id]),
    );

  /** Prix unitaire = base + suppléments cochés. */
  const unitPrice = useMemo(
    () =>
      productDetails.basePrice +
      EXTRAS.filter((extra) => selectedExtras.includes(extra.id)).reduce(
        (sum, extra) => sum + extra.price,
        0,
      ),
    [selectedExtras],
  );
  const total = unitPrice * quantity;

  /** Étape finale : ajoute au panier (prix = base + suppléments) puis file au panier. */
  const handleConfirm = () => {
    const selectedSize = productDetails.sizes.find((size) => size.id === selectedSizeId);
    dispatch(
      addItem({
        cookerId: MOCK_COOKER_ID,
        restaurantName: productDetails.restaurant,
        item: {
          kind: "dish",
          id: Number(productDetails.id),
          name: productDetails.name,
          price: unitPrice,
          image: productDetails.image,
          size: selectedSize?.label,
          quantity,
        },
      }),
    );
    setShowExtrasSheet(false);
    navigation.navigate("Cart", { paddingBottom: true });
  };

  /** Chip taille : tuile plate, teintée orange si active, sans ombre. */
  const SizeOption: React.FC<{ size: ProductSize }> = ({ size }) => {
    const active = selectedSizeId === size.id;
    return (
      <PressableScale
        scaleTo={0.94}
        className={`px-5 h-11 rounded-xl items-center justify-center ${
          active
? "bg-primary-500"
: "bg-background-50"
        }`}
        onPress={() => handleSizeSelect(size.id)}
      >
        <Text className={`text-sm font-semibold ${active
? "text-white"
: "text-typography-600"}`}>
          {size.label}
        </Text>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      {/* Contrôles flottants sur le héros */}
      <View style={{ top: insets.top + 6 }} className="absolute left-0 right-0 px-5 z-50">
        <HStack className="items-center justify-between">
          <PressableScale
            scaleTo={0.9}
            className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={20} color="#FFFFFF" strokeWidth={2} />
          </PressableScale>

          <PressableScale
            scaleTo={0.9}
            className="w-10 h-10 bg-black/40 rounded-full items-center justify-center"
            onPress={handleFavoriteToggle}
          >
            <Heart
              size={19}
              color={isFavorite
? colors.danger
: "#FFFFFF"}
              fill={isFavorite
? colors.danger
: "transparent"}
              strokeWidth={2}
            />
          </PressableScale>
        </HStack>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 150 }}
      >
        {/* Héros */}
        <View>
          <FoodImage
            uri="https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&h=700&fit=crop"
            style={{ height: HERO_HEIGHT }}
            className="w-full"
            gradient
            gradientOpacity={0.25}
          />
        </View>

        {/* Feuille de contenu qui chevauche le héros */}
        <View className="bg-background-0 rounded-t-3xl -mt-6 pt-6 px-5">
          <View className="w-10 h-1 rounded-full bg-background-100 self-center mb-5" />

          {/* Badge populaire */}
          <HStack className="items-center gap-1.5 self-start bg-orange-50 rounded-full px-2.5 py-1 mb-3">
            <Flame size={12} color={colors.brand} strokeWidth={2.2} />
            <Text className="text-primary-600 text-2xs font-bold uppercase tracking-wider">
              Populaire
            </Text>
          </HStack>

          <Text className="text-typography-900 text-xl font-bold mb-1.5">
            {productDetails.name}
          </Text>

          <Text className="text-primary-500 text-2xs font-semibold mb-4">
            {productDetails.restaurant}
          </Text>

          {/* Méta : note, livraison, délai, calories */}
          <HStack className="items-center gap-4 mb-4 flex-wrap">
            <HStack className="items-center gap-1">
              <Star size={14} color={colors.star} fill={colors.star} strokeWidth={0} />
              <Text className="text-typography-900 text-sm font-bold">{productDetails.rating}</Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Truck size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-semibold">
                {productDetails.deliveryInfo}
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Clock size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-semibold">
                {productDetails.deliveryTime}
              </Text>
            </HStack>
            <Text className="text-typography-600 text-2xs font-semibold">≈ 850 kcal</Text>
          </HStack>

          <Text className="text-typography-600 text-sm leading-6 mb-6">
            {productDetails.description}
          </Text>

          {/* Sélecteur de taille */}
          <View className="mb-6">
            <HStack className="items-center gap-2 mb-3">
              <Text className="text-typography-900 text-sm font-bold">Taille</Text>
              <View className="bg-background-100 rounded-full px-2 py-0.5">
                <Text className="text-typography-500 text-2xs font-semibold">Obligatoire</Text>
              </View>
            </HStack>
            <HStack className="gap-2.5">
              {productDetails.sizes.map((size) => (
                <SizeOption key={size.id} size={size} />
              ))}
            </HStack>
          </View>

          {/* Instructions spéciales */}
          <View className="mb-6">
            <Text className="text-typography-900 text-sm font-bold mb-3">
              Instructions spéciales
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Ex : sans oignons, cuisson bien cuite…"
              placeholderTextColor={colors.placeholder}
              multiline
              className="bg-background-50 rounded-2xl px-4 py-3.5 text-typography-900 text-sm min-h-20"
              style={{ textAlignVertical: "top" }}
            />
          </View>

          {/* Ingrédients : liste texte, sans emoji */}
          <View className="mb-2">
            <Text className="text-typography-900 text-sm font-bold mb-2">Ingrédients</Text>
            <Text className="text-typography-500 text-sm leading-5">
              {productDetails.ingredients.map((ingredient) => ingredient.name).join(" · ")}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Barre sticky : stepper + CTA qui ouvre l'étape suppléments */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="absolute bottom-0 left-0 right-0 bg-background-0 border-t border-background-100 px-5 pt-4"
      >
        <HStack className="items-center gap-3">
          <View className="bg-background-100 rounded-xl p-1.5">
            <HStack className="items-center">
              <PressableScale
                scaleTo={0.85}
                className="w-9 h-9 items-center justify-center rounded-full bg-background-0"
                onPress={() => handleQuantityChange(-1)}
              >
                <Minus size={16} color={colors.icon} strokeWidth={2} />
              </PressableScale>
              <Text className="text-typography-900 text-base font-bold w-9 text-center">
                {quantity}
              </Text>
              <PressableScale
                scaleTo={0.85}
                className="w-9 h-9 items-center justify-center rounded-full bg-background-0"
                onPress={() => handleQuantityChange(1)}
              >
                <Plus size={16} color={colors.icon} strokeWidth={2} />
              </PressableScale>
            </HStack>
          </View>

          <PressableScale
            scaleTo={0.98}
            className="flex-1 h-14 bg-primary-500 rounded-xl flex-row items-center justify-center gap-2"
            onPress={() => setShowExtrasSheet(true)}
          >
            <Text className="text-white text-sm font-semibold">Ajouter au panier</Text>
            <View className="w-1 h-1 rounded-full bg-white/60" />
            <Text className="text-white text-sm font-bold">{formatPrice(total)}</Text>
          </PressableScale>
        </HStack>
      </View>

      {/* Étape suppléments : sheet avec images, puis validation vers le panier */}
      <Actionsheet isOpen={showExtrasSheet} onClose={() => setShowExtrasSheet(false)}>
        <ActionsheetBackdrop />
        <ActionsheetContent className="px-5 pb-8 bg-background-0">
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>

          <VStack className="w-full mt-2 mb-1">
            <Text className="text-typography-900 text-base font-bold">Un petit plus ?</Text>
            <Text className="text-typography-500 text-2xs font-medium mt-0.5">
              Ajoute des suppléments, puis passe au panier
            </Text>
          </VStack>

          <ScrollView
            className="w-full"
            style={{ maxHeight: 360 }}
            showsVerticalScrollIndicator={false}
          >
            {EXTRAS.map((extra, index) => {
              const active = selectedExtras.includes(extra.id);
              const last = index === EXTRAS.length - 1;
              return (
                <PressableScale
                  key={extra.id}
                  scaleTo={0.98}
                  onPress={() => toggleExtra(extra.id)}
                >
                  <HStack
                    className={`items-center gap-3 py-3 ${
                      last
? ""
: "border-b border-background-100"
                    }`}
                  >
                    <FoodImage uri={extra.image} className="w-12 h-12 rounded-xl" />
                    <VStack className="flex-1">
                      <Text className="text-typography-900 text-sm font-semibold">
                        {extra.name}
                      </Text>
                      <Text className="text-typography-500 text-2xs font-medium mt-0.5">
                        + {formatPrice(extra.price)}
                      </Text>
                    </VStack>
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center ${
                        active
? "bg-primary-500"
: "border-2 border-background-200"
                      }`}
                    >
                      {active
? <Check size={14} color={colors.onBrand} strokeWidth={3} />
: null}
                    </View>
                  </HStack>
                </PressableScale>
              );
            })}
          </ScrollView>

          <PressableScale
            scaleTo={0.98}
            className="h-14 w-full bg-primary-500 rounded-xl flex-row items-center justify-center gap-2 mt-4"
            onPress={handleConfirm}
          >
            <Text className="text-white text-sm font-semibold">Ajouter au panier</Text>
            <View className="w-1 h-1 rounded-full bg-white/60" />
            <Text className="text-white text-sm font-bold">{formatPrice(total)}</Text>
          </PressableScale>
        </ActionsheetContent>
      </Actionsheet>
    </View>
  );
};

export default FoodDetailsScreen;
