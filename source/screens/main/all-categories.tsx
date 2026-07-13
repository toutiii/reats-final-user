import React, { useState } from "react";
import { ScrollView, View, TouchableOpacity } from "react-native";
import {
  Pizza,
  Coffee,
  Salad,
  IceCream,
  Beef,
  Fish,
  Cookie,
  Soup,
  Sandwich,
  Cherry,
  Croissant,
  Wine,
  Search,
  ChevronRight,
  Grid3x3,
  LayoutGrid,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

interface Category {
  id: number;
  name: string;
  icon: LucideIcon;
  count: number;
  popular?: boolean;
  new?: boolean;
}

const CATEGORIES: Category[] = [
  { id: 1, name: "Pizza", icon: Pizza, count: 24, popular: true },
  { id: 2, name: "Burgers", icon: Beef, count: 18 },
  { id: 3, name: "Sushi", icon: Fish, count: 32, popular: true },
  { id: 4, name: "Pâtes", icon: Soup, count: 15, new: true },
  { id: 5, name: "Salades", icon: Salad, count: 21 },
  { id: 6, name: "Desserts", icon: IceCream, count: 28, popular: true },
  { id: 7, name: "Boissons", icon: Coffee, count: 19 },
  { id: 8, name: "Sandwichs", icon: Sandwich, count: 16 },
  { id: 9, name: "Boulangerie", icon: Croissant, count: 22, new: true },
  { id: 10, name: "Snacks", icon: Cookie, count: 25 },
  { id: 11, name: "Fruits", icon: Cherry, count: 14 },
  { id: 12, name: "Vins", icon: Wine, count: 12 },
];

const AllCategoriesScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const filteredCategories = CATEGORIES.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const popularCount = CATEGORIES.filter((c) => c.popular).length;
  const totalDishes = CATEGORIES.reduce((sum, cat) => sum + cat.count, 0);

  const goDetails = () => navigation.navigate("Main", { screen: "CategoriesDetails" });

  const Badge: React.FC<{ label: string }> = ({ label }) => (
    <Text className="text-primary-500 text-2xs font-bold uppercase tracking-wider">{label}</Text>
  );

  const GridCategoryCard: React.FC<{ category: Category }> = ({ category }) => {
    const Icon = category.icon;
    return (
      <PressableScale scaleTo={0.96} className="flex-1 m-1.5" onPress={goDetails}>
        <VStack className="bg-background-50 rounded-2xl items-center pt-6 pb-5 px-4">
          <View className="w-16 h-16 rounded-2xl bg-background-100 items-center justify-center mb-3">
            <Icon size={28} color={colors.icon} strokeWidth={1.8} />
          </View>
          <Text className="text-typography-900 text-sm font-bold text-center">{category.name}</Text>
          <Text className="text-typography-500 text-2xs font-medium mt-0.5">
            {category.count} plats
          </Text>
          {category.popular
? (
            <View className="mt-1.5">
              <Badge label="Populaire" />
            </View>
          )
: category.new
? (
            <View className="mt-1.5">
              <Badge label="Nouveau" />
            </View>
          )
: null}
        </VStack>
      </PressableScale>
    );
  };

  const ListCategoryCard: React.FC<{ category: Category }> = ({ category }) => {
    const Icon = category.icon;
    return (
      <PressableScale scaleTo={0.98} className="mb-3" onPress={goDetails}>
        <HStack className="items-center bg-background-50 rounded-2xl p-3.5">
          <View className="w-12 h-12 rounded-2xl bg-background-100 items-center justify-center">
            <Icon size={24} color={colors.icon} strokeWidth={1.8} />
          </View>
          <VStack className="flex-1 ml-3.5 gap-0.5">
            <HStack className="items-center gap-2">
              <Text className="text-typography-900 text-sm font-bold">{category.name}</Text>
              {category.popular
? <Badge label="Populaire" />
: null}
              {category.new
? <Badge label="Nouveau" />
: null}
            </HStack>
            <Text className="text-typography-500 text-2xs font-medium">
              {category.count} plats disponibles
            </Text>
          </VStack>
          <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
        </HStack>
      </PressableScale>
    );
  };

  const StatTile: React.FC<{ label: string; value: number; accent?: boolean }> = ({
    label,
    value,
    accent,
  }) => (
    <View className={`flex-1 rounded-2xl px-3.5 py-3 ${accent
? "bg-orange-50"
: "bg-background-50"}`}>
      <Text
        className={`text-2xs font-semibold uppercase tracking-wider mb-1 ${
          accent
? "text-primary-600"
: "text-typography-400"
        }`}
      >
        {label}
      </Text>
      <Text className={`text-lg font-bold ${accent
? "text-primary-600"
: "text-typography-900"}`}>
        {value}
      </Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title="Toutes les catégories"
        onBack={() => navigation.goBack()}
        rightIcon={viewMode === "grid"
? LayoutGrid
: Grid3x3}
        onRightPress={() => setViewMode(viewMode === "grid"
? "list"
: "grid")}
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
            placeholder="Rechercher une catégorie"
          />

          <HStack className="gap-3 mt-4 mb-5">
            <StatTile label="Catégories" value={filteredCategories.length} />
            <StatTile label="Plats" value={totalDishes} accent />
            <StatTile label="Populaires" value={popularCount} />
          </HStack>
        </View>

        {filteredCategories.length > 0
? (
          <View className="px-5">
            {viewMode === "grid"
? (
              <View className="flex-row flex-wrap -m-1.5">
                {filteredCategories.map((category) => (
                  <View key={category.id} className="w-1/2">
                    <GridCategoryCard category={category} />
                  </View>
                ))}
              </View>
            )
: (
              <View>
                {filteredCategories.map((category) => (
                  <ListCategoryCard key={category.id} category={category} />
                ))}
              </View>
            )}
          </View>
        )
: (
          <View className="items-center justify-center px-8 pt-16">
            <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
              <Search size={28} color={colors.iconMuted} strokeWidth={1.8} />
            </View>
            <Text className="text-typography-900 text-base font-bold text-center mb-1">
              Aucun résultat
            </Text>
            <Text className="text-typography-500 text-sm text-center leading-5 mb-5 max-w-xs">
              Rien ne correspond à « {searchQuery} »
            </Text>
            <TouchableOpacity
              className="px-5 h-11 rounded-xl bg-primary-500 items-center justify-center"
              onPress={() => setSearchQuery("")}
              activeOpacity={0.85}
            >
              <Text className="text-white font-semibold text-sm">Effacer la recherche</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default AllCategoriesScreen;
