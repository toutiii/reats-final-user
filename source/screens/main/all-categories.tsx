import React from "react";
import { ScrollView, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import ScreenHeader from "@/components/common/screen-header";
import CountryFlag from "@/components/common/country-flag";
import PressableScale from "@/components/common/pressable-scale";
import { countries } from "@/mocks/countries";
import { useTheme } from "@/theme";

const AllCategoriesScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors } = useTheme();

  const goCountry = (countryId: number) =>
    navigation.navigate("Main", { screen: "CategoriesDetails", params: { countryId } });

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader
        showNotification
        title="Cuisines du monde"
        subtitle={`${countries.length} pays`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingTop: 8 }}
      >
        {countries.map((country) => (
          <PressableScale
            key={country.id}
            scaleTo={0.98}
            className="mb-3"
            onPress={() => goCountry(country.id)}
          >
            <HStack className="items-center bg-background-50 rounded-2xl p-3.5">
              <View className="w-12 h-12 rounded-xl bg-background-100 items-center justify-center">
                <CountryFlag code={country.code} color={colors.icon} size={32} />
              </View>
              <VStack className="flex-1 ml-3.5 gap-0.5">
                <Text className="text-typography-900 text-sm font-bold">{country.name}</Text>
                <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
                  {country.cuisine}
                </Text>
              </VStack>
              <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
            </HStack>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
};

export default AllCategoriesScreen;
