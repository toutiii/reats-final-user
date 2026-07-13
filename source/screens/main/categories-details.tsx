import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Flame, UtensilsCrossed } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import SectionHeader from "@/components/common/section-header";
import ProductCard from "@/components/common/product-card";
import RestaurantCard from "@/components/common/restaurant-card";
import Filters from "@/components/filters";
import { StackNavigation } from "@/types/navigation";
import { restaurants } from "@/mocks/restaurants";
import { Restaurant } from "@/types/restaurant";
import { products } from "@/mocks/products";
import { Product } from "@/types/product";

const CategoriesDetailsScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const [selectedCategory] = useState<string>("Burger");

  const goSearch = (): void => {
    navigation.navigate("Main", { screen: "Search" });
  };

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title={selectedCategory}
        subtitle={`${products.length} plats disponibles`}
        onBack={() => navigation.goBack()}
        right={<Filters />}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-5 pt-3 mb-6">
          <SearchBar
            onPress={goSearch}
            placeholder="Rechercher un plat, un restaurant"
          />
        </View>

        <View className="mb-7">
          <SectionHeader title="Plats populaires" icon={Flame} />
          <View className="px-5 flex-row flex-wrap justify-between">
            {products.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        </View>

        <View>
          <SectionHeader title="Restaurants ouverts" icon={UtensilsCrossed} />
          <View className="px-5">
            {restaurants.map((restaurant: Restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default CategoriesDetailsScreen;
