import React, { useState } from "react";
import { ScrollView, View, StatusBar } from "react-native";
import { Check } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";

interface Language {
  id: string;
  label: string;
  native: string;
  flag: string;
  available: boolean;
}

const LANGUAGES: Language[] = [
  { id: "fr", label: "Français", native: "Français", flag: "🇫🇷", available: true },
  { id: "en", label: "Anglais", native: "English", flag: "🇬🇧", available: true },
  { id: "es", label: "Espagnol", native: "Español", flag: "🇪🇸", available: false },
  { id: "de", label: "Allemand", native: "Deutsch", flag: "🇩🇪", available: false },
  { id: "it", label: "Italien", native: "Italiano", flag: "🇮🇹", available: false },
  { id: "pt", label: "Portugais", native: "Português", flag: "🇵🇹", available: false },
  { id: "ar", label: "Arabe", native: "العربية", flag: "🇸🇦", available: false },
];

const LanguageScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors, statusBarStyle } = useTheme();
  const [selected, setSelected] = useState<string>("fr");

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader title="Langue" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      >
        <View className="px-5">
          <Text className="text-typography-500 text-sm leading-5 mb-5">
            Choisis la langue de l'application. Ton choix s'applique à toute l'interface.
          </Text>

          <VStack className="bg-background-50 rounded-2xl overflow-hidden">
            {LANGUAGES.map((language, index) => {
              const active = selected === language.id;
              return (
                <PressableScale
                  key={language.id}
                  scaleTo={0.99}
                  disabled={!language.available}
                  onPress={() => setSelected(language.id)}
                  className={`px-3.5 py-3.5 ${index === 0
? ""
: "border-t border-background-100"}`}
                  style={{ opacity: language.available
? 1
: 0.45 }}
                >
                  <HStack className="items-center gap-3">
                    <Text className="text-2xl">{language.flag}</Text>
                    <VStack className="flex-1 gap-0.5">
                      <Text className="text-typography-900 text-sm font-semibold">
                        {language.native}
                      </Text>
                      <Text className="text-typography-500 text-2xs font-medium">
                        {language.available
? language.label
: `${language.label} • bientôt`}
                      </Text>
                    </VStack>

                    {active
? (
                      <View className="w-6 h-6 rounded-full bg-primary-500 items-center justify-center">
                        <Check size={14} color={colors.onBrand} strokeWidth={3} />
                      </View>
                    )
: (
                      <View className="w-6 h-6 rounded-full border-2 border-background-200" />
                    )}
                  </HStack>
                </PressableScale>
              );
            })}
          </VStack>
        </View>
      </ScrollView>
    </View>
  );
};

export default LanguageScreen;
