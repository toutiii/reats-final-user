import React, { useState, useEffect } from "react";
import { ScrollView, View, Alert } from "react-native";
import { Heart, Star, Clock, MapPin, HeartOff } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
interface FavoriteItem {
  id: string;
  type: "restaurant" | "product";
  name: string;
  description: string;
  image: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  distance: string;
  price?: string;
  originalPrice?: string;
  category: string;
  isPromoted?: boolean;
}

type RootStackParamList = {
  FoodDetails: undefined;
  RestaurantDetails: undefined;
  Favourites: undefined;
};

type FavouritesScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "Favourites">;
  route: RouteProp<RootStackParamList, "Favourites">;
};

type FilterKey = "all" | "restaurants" | "products";

const FavouritesScreen: React.FC<FavouritesScreenNavigationProp> = ({ navigation }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  // Mock data
  const mockFavorites: FavoriteItem[] = [
    {
      id: "1",
      type: "restaurant",
      name: "Chez Pierre",
      description: "Cuisine française authentique • Bistrot",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&h=200&fit=crop",
      rating: 4.8,
      reviewCount: 124,
      deliveryTime: "25-35",
      distance: "1.2 km",
      category: "Français",
      isPromoted: true,
    },
    {
      id: "2",
      type: "product",
      name: "Pizza Margherita",
      description: "Tomate, mozzarella, basilic frais",
      image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop",
      rating: 4.6,
      reviewCount: 89,
      deliveryTime: "15-25",
      distance: "0.8 km",
      price: "12,90 €",
      originalPrice: "15,90 €",
      category: "Pizza",
    },
    {
      id: "3",
      type: "restaurant",
      name: "Sushi Tokyo",
      description: "Sushi frais • Cuisine japonaise",
      image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300&h=200&fit=crop",
      rating: 4.9,
      reviewCount: 203,
      deliveryTime: "30-40",
      distance: "2.1 km",
      category: "Japonais",
    },
    {
      id: "4",
      type: "product",
      name: "Burger Classique",
      description: "Bœuf, cheddar, salade, tomate, oignons",
      image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=300&h=200&fit=crop",
      rating: 4.4,
      reviewCount: 156,
      deliveryTime: "20-30",
      distance: "1.5 km",
      price: "9,50 €",
      category: "Burger",
    },
    {
      id: "5",
      type: "restaurant",
      name: "Green Bowl",
      description: "Bowls santé • Végétarien • Bio",
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop",
      rating: 4.7,
      reviewCount: 92,
      deliveryTime: "20-30",
      distance: "0.9 km",
      category: "Santé",
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setFavorites(mockFavorites);
      setLoading(false);
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredFavorites = favorites.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "restaurants" && item.type === "restaurant") ||
      (activeFilter === "products" && item.type === "product");

    return matchesSearch && matchesFilter;
  });

  const handleRemoveFavorite = (itemId: string, itemName: string) => {
    Alert.alert("Retirer des favoris", `Voulez-vous retirer « ${itemName} » de vos favoris ?`, [
      { text: "Annuler", style: "cancel" },
      {
        text: "Retirer",
        style: "destructive",
        onPress: () => {
          setFavorites((prev) => prev.filter((item) => item.id !== itemId));
        },
      },
    ]);
  };

  const handleItemPress = (item: FavoriteItem) => {
    if (item.type === "restaurant") {
      navigation.navigate("RestaurantDetails");
    } else {
      navigation.navigate("FoodDetails");
    }
  };

  const FILTERS: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "Tous", count: favorites.length },
    {
      key: "restaurants",
      label: "Restaurants",
      count: favorites.filter((item) => item.type === "restaurant").length,
    },
    {
      key: "products",
      label: "Produits",
      count: favorites.filter((item) => item.type === "product").length,
    },
  ];

  const FavoriteCard: React.FC<{ item: FavoriteItem }> = ({ item }) => (
    <PressableScale scaleTo={0.98} className="mb-3" onPress={() => handleItemPress(item)}>
      <VStack className="bg-background-50 rounded-2xl overflow-hidden">
        <View className="relative" style={{ aspectRatio: 16 / 9 }}>
          <FoodImage uri={item.image} className="w-full h-full" />

          {item.isPromoted
? (
            <View className="absolute top-2.5 left-2.5 rounded-full bg-black/45 px-2 py-0.5">
              <Text className="text-white text-2xs font-bold">Sponsorisé</Text>
            </View>
          )
: null}

          <PressableScale
            scaleTo={0.85}
            hitSlop={8}
            onPress={() => handleRemoveFavorite(item.id, item.name)}
            className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-black/45 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="Retirer des favoris"
          >
            <Heart size={16} color={colors.danger} fill={colors.danger} strokeWidth={2} />
          </PressableScale>

          <View className="absolute bottom-2.5 left-2.5 flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-0.5">
            <Star size={10} color={colors.star} fill={colors.star} strokeWidth={0} />
            <Text className="text-white text-2xs font-bold">{item.rating}</Text>
          </View>
        </View>

        <VStack className="px-3.5 py-3 gap-1">
          <HStack className="items-start justify-between gap-3">
            <Text className="text-typography-900 text-sm font-bold flex-1" numberOfLines={1}>
              {item.name}
            </Text>
            {item.price
? (
              <HStack className="items-center gap-1.5">
                <Text className="text-primary-500 text-sm font-bold">{item.price}</Text>
                {item.originalPrice
? (
                  <Text className="text-typography-400 text-2xs line-through">
                    {item.originalPrice}
                  </Text>
                )
: null}
              </HStack>
            )
: null}
          </HStack>

          <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
            {item.description}
          </Text>

          <HStack className="items-center gap-3 mt-1.5">
            <View className="rounded-full bg-background-100 px-2 py-0.5">
              <Text className="text-typography-600 text-2xs font-medium">{item.category}</Text>
            </View>
            <HStack className="items-center gap-1">
              <Clock size={12} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">
                {item.deliveryTime} min
              </Text>
            </HStack>
            <HStack className="items-center gap-1">
              <MapPin size={12} color={colors.iconMuted} strokeWidth={1.8} />
              <Text className="text-typography-600 text-2xs font-medium">{item.distance}</Text>
            </HStack>
          </HStack>
        </VStack>
      </VStack>
    </PressableScale>
  );

  const EmptyState: React.FC = () => (
    <View className="items-center justify-center px-8 pt-16">
      <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
        <HeartOff size={28} color={colors.iconMuted} strokeWidth={1.8} />
      </View>
      <Text className="text-typography-900 text-base font-bold text-center mb-1">
        Aucun favori trouvé
      </Text>
      <Text className="text-typography-500 text-sm text-center leading-5 max-w-xs">
        {searchQuery
          ? `Rien ne correspond à « ${searchQuery} ». Essaie un autre terme.`
          : "Tu n'as pas encore de favori. Explore nos restaurants et plats pour en ajouter."}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-background-0">
        <ScreenHeader showNotification title="Mes favoris" onBack={() => navigation.goBack()} />
        <View className="flex-1 items-center justify-center">
          <Text className="text-typography-500 text-sm">Chargement...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title="Mes favoris"
        subtitle={`${favorites.length} favori${favorites.length > 1
? "s"
: ""}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-5 pt-3">
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher dans mes favoris"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          className="mt-4 mb-5"
        >
          {FILTERS.map((filter) => {
            const active = activeFilter === filter.key;
            return (
              <PressableScale
                key={filter.key}
                scaleTo={0.95}
                onPress={() => setActiveFilter(filter.key)}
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
                  {filter.label}
                </Text>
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
                    {filter.count}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </ScrollView>

        {filteredFavorites.length > 0
? (
          <View className="px-5">
            {filteredFavorites.map((item) => (
              <FavoriteCard key={item.id} item={item} />
            ))}
          </View>
        )
: (
          <EmptyState />
        )}
      </ScrollView>
    </View>
  );
};

export default FavouritesScreen;
