import React from "react";
import { ScrollView, View, StatusBar, Linking } from "react-native";
import {
  FileText,
  ShieldCheck,
  ScrollText,
  Globe,
  Heart,
  ChevronRight,
  UtensilsCrossed,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { StackNavigation } from "@/types/navigation";
import { useTheme } from "@/theme";

interface LegalLink {
  id: string;
  title: string;
  icon: LucideIcon;
  url: string;
}

const APP_VERSION = "2.1.0";
const APP_BUILD = "247";

const LEGAL_LINKS: LegalLink[] = [
  { id: "terms", title: "Conditions d'utilisation", icon: FileText, url: "https://reats.app/cgu" },
  { id: "privacy", title: "Politique de confidentialité", icon: ShieldCheck, url: "https://reats.app/confidentialite" },
  { id: "licenses", title: "Licences open source", icon: ScrollText, url: "https://reats.app/licences" },
  { id: "website", title: "Site web", icon: Globe, url: "https://reats.app" },
];

const AboutScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors, statusBarStyle } = useTheme();

  const openUrl = (url: string): void => {
    Linking.openURL(url).catch(() => undefined);
  };

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader title="À propos" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      >
        {/* Identité de l'app */}
        <View className="items-center pt-4 pb-7">
          <View className="w-20 h-20 rounded-3xl bg-primary-500 items-center justify-center">
            <UtensilsCrossed size={38} color={colors.onBrand} strokeWidth={2} />
          </View>
          <Text className="text-typography-900 text-xl font-bold mt-4">reats</Text>
          <Text className="text-typography-400 text-2xs font-medium mt-1">
            Version {APP_VERSION} • Build {APP_BUILD}
          </Text>
        </View>

        <View className="px-5">
          <Text className="text-typography-500 text-sm leading-6 text-center mb-6">
            Le meilleur des cuisines du monde, livré chez toi. reats connecte les meilleurs
            restaurants et cuisiniers à des gourmands exigeants.
          </Text>

          {/* Liens légaux */}
          <VStack className="bg-background-50 rounded-2xl overflow-hidden">
            {LEGAL_LINKS.map((link, index) => {
              const Icon = link.icon;
              return (
                <PressableScale
                  key={link.id}
                  scaleTo={0.99}
                  onPress={() => openUrl(link.url)}
                  className={`px-3.5 py-3.5 ${index === 0
? ""
: "border-t border-background-100"}`}
                >
                  <HStack className="items-center gap-3">
                    <View className="w-9 h-9 rounded-xl bg-background-100 items-center justify-center">
                      <Icon size={18} color={colors.icon} strokeWidth={1.9} />
                    </View>
                    <Text className="flex-1 text-typography-900 text-sm font-semibold">
                      {link.title}
                    </Text>
                    <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
                  </HStack>
                </PressableScale>
              );
            })}
          </VStack>

          {/* Signature */}
          <HStack className="items-center justify-center gap-1.5 mt-8">
            <Text className="text-typography-400 text-2xs font-medium">Fait avec</Text>
            <Heart size={12} color={colors.danger} fill={colors.danger} strokeWidth={0} />
            <Text className="text-typography-400 text-2xs font-medium">à Paris</Text>
          </HStack>
          <Text className="text-typography-400 text-2xs text-center mt-1">
            © 2026 reats. Tous droits réservés.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default AboutScreen;
