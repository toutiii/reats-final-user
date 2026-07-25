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
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { getDish, dishDetail, getRestaurantById } from "@/mocks/catalog";
import { MainStackParamList } from "@/types/navigation";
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

/** Upsell : desserts et boissons proposés dans le tunnel d'ajout au panier. */
type Upsell = { id: string; cartId: number; name: string; price: number; image: string };

const DESSERTS: Upsell[] = [
  {
    id: "tiramisu",
    cartId: 9001,
    name: "Tiramisu",
    price: 4.5,
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "fondant",
    cartId: 9002,
    name: "Fondant chocolat",
    price: 4.9,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "cheesecake",
    cartId: 9003,
    name: "Cheesecake",
    price: 4.2,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "cookie",
    cartId: 9004,
    name: "Cookie maison",
    price: 2.5,
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=300&h=300&fit=crop&q=80",
  },
];

const DRINKS: Upsell[] = [
  {
    id: "coca",
    cartId: 9101,
    name: "Coca-Cola",
    price: 2.5,
    image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "limonade",
    cartId: 9102,
    name: "Limonade maison",
    price: 3.2,
    image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "jus",
    cartId: 9103,
    name: "Jus d'orange",
    price: 3,
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300&h=300&fit=crop&q=80",
  },
  {
    id: "eau",
    cartId: 9104,
    name: "Eau minérale",
    price: 1.8,
    image: "https://images.unsplash.com/photo-1560023907-5f339617ea30?w=300&h=300&fit=crop&q=80",
  },
];

/** Étapes du tunnel d'ajout au panier. */
const STEPS = [
  { title: "Personnalise", subtitle: "Ajoute des suppléments à ton plat" },
  { title: "Un dessert pour finir ?", subtitle: "Termine sur une note sucrée" },
  { title: "Et une boisson ?", subtitle: "De quoi accompagner ton repas" },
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
  const route = useRoute<RouteProp<MainStackParamList, "FoodDetails">>();
  const dish = getDish(route.params?.productId);
  const detail = dishDetail(dish);
  const restaurant = getRestaurantById(dish.restaurantId);
  const deliveryInfo = restaurant.deliveryFee === "Free"
? "Offerte"
: restaurant.deliveryFee;
  const [quantity, setQuantity] = useState<number>(1);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [selectedSizeId, setSelectedSizeId] = useState<string>(detail.sizes[0]?.id ?? "");
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [selectedUpsells, setSelectedUpsells] = useState<string[]>([]);
  const [showExtrasSheet, setShowExtrasSheet] = useState<boolean>(false);
  const [step, setStep] = useState<number>(0);
  const [note, setNote] = useState<string>("");

  const openSheet = () => {
    setStep(0);
    setShowExtrasSheet(true);
  };
  const nextStep = () => setStep((s) => Math.min(2, s + 1));
  const prevStep = () => {
    if (step === 0) {
      setShowExtrasSheet(false);
    } else {
      setStep((s) => Math.max(0, s - 1));
    }
  };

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
  const toggleUpsell = (id: string) =>
    setSelectedUpsells((prev) =>
      (prev.includes(id)
? prev.filter((x) => x !== id)
: [...prev, id]),
    );

  const upsellItems = useMemo(
    () => [...DESSERTS, ...DRINKS].filter((item) => selectedUpsells.includes(item.id)),
    [selectedUpsells],
  );
  const upsellTotal = useMemo(
    () => upsellItems.reduce((sum, item) => sum + item.price, 0),
    [upsellItems],
  );

  /** Prix unitaire = base + suppléments cochés. */
  const unitPrice = useMemo(
    () =>
      detail.basePrice +
      EXTRAS.filter((extra) => selectedExtras.includes(extra.id)).reduce(
        (sum, extra) => sum + extra.price,
        0,
      ),
    [selectedExtras, detail.basePrice],
  );
  const total = unitPrice * quantity;
  /** Total de l'étape sheet : plat + desserts/boissons ajoutés. */
  const sheetTotal = total + upsellTotal;

  /** Étape finale : ajoute le plat (+ upsells) au panier puis file au panier. */
  const handleConfirm = () => {
    const selectedSize = detail.sizes.find((size) => size.id === selectedSizeId);
    dispatch(
      addItem({
        cookerId: MOCK_COOKER_ID,
        restaurantName: dish.restaurant,
        item: {
          kind: "dish",
          id: dish.id,
          name: dish.name,
          price: unitPrice,
          image: dish.image,
          size: selectedSize?.label,
          quantity,
        },
      }),
    );

    // Desserts et boissons choisis dans le tunnel, ajoutés au même panier.
    upsellItems.forEach((item) => {
      dispatch(
        addItem({
          cookerId: MOCK_COOKER_ID,
          restaurantName: dish.restaurant,
          item: {
            kind: "dish",
            id: item.cartId,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1,
          },
        }),
      );
    });

    setShowExtrasSheet(false);
    navigation.navigate("Cart", { paddingBottom: true });
  };

  /** Chip taille : tuile plate, teintée orange si active, sans ombre. */
  const SizeOption: React.FC<{ size: ProductSize }> = ({ size }) => {
    const active = selectedSizeId === size.id;
    return (
      <PressableScale
        scaleTo={1}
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

  /** Carte upsell (dessert / boisson) en grille : image + bouton d'ajout, prix. */
  const UpsellCard: React.FC<{ item: Upsell }> = ({ item }) => {
    const active = selectedUpsells.includes(item.id);
    return (
      <PressableScale
        scaleTo={1}
        className="w-[48%] mb-3"
        onPress={() => toggleUpsell(item.id)}
      >
        <View className="relative">
          <FoodImage uri={item.image} className="w-full h-28 rounded-2xl" />
          <View
            className={`absolute top-2 right-2 w-7 h-7 rounded-full items-center justify-center ${
              active
? "bg-primary-500"
: "bg-black/45"
            }`}
          >
            {active
? <Check size={15} color={colors.onBrand} strokeWidth={3} />
: <Plus size={15} color="#FFFFFF" strokeWidth={2.5} />}
          </View>
        </View>
        <Text className="text-typography-900 text-sm font-semibold mt-2" numberOfLines={1}>
          {item.name}
        </Text>
        <Text className="text-primary-600 text-2xs font-bold mt-0.5">
          {formatPrice(item.price)}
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
            uri={dish.image}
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
            {dish.name}
          </Text>

          <Text className="text-primary-500 text-2xs font-semibold mb-4">
            {dish.restaurant}
          </Text>

          {/* Méta : note, livraison, délai */}
          <HStack className="items-center gap-4 mb-4 flex-wrap">
            {typeof dish.rating === "number"
? (
              <HStack className="items-center gap-1">
                <Star size={14} color={colors.star} fill={colors.star} strokeWidth={0} />
                <Text className="text-typography-900 text-sm font-bold">{dish.rating}</Text>
              </HStack>
            )
: null}
            <HStack className="items-center gap-1">
              <Truck size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-semibold">{deliveryInfo}</Text>
            </HStack>
            <HStack className="items-center gap-1">
              <Clock size={14} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-semibold">
                {restaurant.deliveryTime}
              </Text>
            </HStack>
          </HStack>

          <Text className="text-typography-600 text-sm leading-6 mb-6">
            {detail.description}
          </Text>

          {/* Sélecteur de taille (si le plat en propose) */}
          {detail.sizes.length > 0
? (
            <View className="mb-6">
              <HStack className="items-center gap-2 mb-3">
                <Text className="text-typography-900 text-sm font-bold">Taille</Text>
                <View className="bg-background-100 rounded-full px-2 py-0.5">
                  <Text className="text-typography-500 text-2xs font-semibold">Obligatoire</Text>
                </View>
              </HStack>
              <HStack className="gap-2.5">
                {detail.sizes.map((size) => (
                  <SizeOption key={size.id} size={size} />
                ))}
              </HStack>
            </View>
          )
: null}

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
          {detail.ingredients.length > 0
? (
            <View className="mb-2">
              <Text className="text-typography-900 text-sm font-bold mb-2">Ingrédients</Text>
              <Text className="text-typography-500 text-sm leading-5">
                {detail.ingredients.map((ingredient) => ingredient.name).join(" · ")}
              </Text>
            </View>
          )
: null}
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
            onPress={openSheet}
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

          {/* En-tête tunnel : retour + progression par étape */}
          <HStack className="w-full items-center gap-3 mt-1 mb-4">
            <PressableScale
              scaleTo={0.9}
              onPress={prevStep}
              className="w-9 h-9 items-center justify-center rounded-full bg-background-50"
            >
              <ChevronLeft size={19} color={colors.icon} strokeWidth={2} />
            </PressableScale>
            <HStack className="flex-1 items-center gap-1.5">
              {STEPS.map((s, i) => (
                <View
                  key={s.title}
                  className={`flex-1 h-1 rounded-full ${
                    i <= step
? "bg-primary-500"
: "bg-background-100"
                  }`}
                />
              ))}
            </HStack>
            <Text className="text-typography-400 text-2xs font-bold w-7 text-right">
              {step + 1}/3
            </Text>
          </HStack>

          <VStack className="w-full mb-3">
            <Text className="text-typography-900 text-lg font-bold">{STEPS[step].title}</Text>
            <Text className="text-typography-500 text-2xs font-medium mt-0.5">
              {STEPS[step].subtitle}
            </Text>
          </VStack>

          <ScrollView
            className="w-full"
            style={{ maxHeight: 380 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Étape 1 : suppléments */}
            {step === 0
? (
              <View>
                {EXTRAS.map((extra, index) => {
                  const active = selectedExtras.includes(extra.id);
                  const last = index === EXTRAS.length - 1;
                  return (
                    <PressableScale
                      key={extra.id}
                      scaleTo={1}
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
              </View>
            )
: null}

            {/* Étape 2 : desserts */}
            {step === 1
? (
              <View className="flex-row flex-wrap justify-between pt-1">
                {DESSERTS.map((item) => (
                  <UpsellCard key={item.id} item={item} />
                ))}
              </View>
            )
: null}

            {/* Étape 3 : boissons */}
            {step === 2
? (
              <View className="flex-row flex-wrap justify-between pt-1">
                {DRINKS.map((item) => (
                  <UpsellCard key={item.id} item={item} />
                ))}
              </View>
            )
: null}
          </ScrollView>

          <VStack className="w-full mt-4 gap-1">
            <PressableScale
              scaleTo={0.98}
              className="h-14 w-full bg-primary-500 rounded-xl flex-row items-center justify-center gap-2"
              onPress={step === 2
? handleConfirm
: nextStep}
            >
              <Text className="text-white text-sm font-semibold">
                {step === 2
? "Ajouter au panier"
: "Continuer"}
              </Text>
              <View className="w-1 h-1 rounded-full bg-white/60" />
              <Text className="text-white text-sm font-bold">{formatPrice(sheetTotal)}</Text>
            </PressableScale>

            {step > 0
? (
              <PressableScale
                scaleTo={0.97}
                className="h-10 items-center justify-center"
                onPress={step === 2
? handleConfirm
: nextStep}
              >
                <Text className="text-typography-500 text-sm font-semibold">Passer</Text>
              </PressableScale>
            )
: null}
          </VStack>
        </ActionsheetContent>
      </Actionsheet>
    </View>
  );
};

export default FoodDetailsScreen;
