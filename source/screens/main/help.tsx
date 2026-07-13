import React from "react";
import { ScrollView, View, StatusBar } from "react-native";
import {
  ShoppingBag,
  Truck,
  CreditCard,
  User,
  RotateCcw,
  Tag,
  MessageCircle,
  ChevronRight,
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

interface Topic {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

const TOPICS: Topic[] = [
  { id: "orders", title: "Commandes", subtitle: "Passer, suivre, modifier", icon: ShoppingBag },
  { id: "delivery", title: "Livraison", subtitle: "Délais, frais, zones", icon: Truck },
  { id: "payment", title: "Paiement", subtitle: "Cartes et remboursements", icon: CreditCard },
  { id: "account", title: "Compte", subtitle: "Profil et sécurité", icon: User },
  { id: "refund", title: "Remboursements", subtitle: "Litiges et retours", icon: RotateCcw },
  { id: "promo", title: "Promotions", subtitle: "Codes et offres", icon: Tag },
];

const HelpScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors, statusBarStyle } = useTheme();

  const goFaqs = () => navigation.navigate("Main", { screen: "FAQs" });
  const goContact = () => navigation.navigate("Main", { screen: "Contact" });

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader title="Centre d'aide" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      >
        <View className="px-5">
          <Text className="text-typography-500 text-sm leading-5 mb-5">
            Trouve une réponse par thème, consulte la FAQ ou contacte l'équipe.
          </Text>

          {/* Thèmes d'aide → FAQ */}
          <View className="flex-row flex-wrap justify-between">
            {TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <PressableScale
                  key={topic.id}
                  scaleTo={0.97}
                  onPress={goFaqs}
                  className="w-[48%] bg-background-50 rounded-2xl p-4 mb-3"
                >
                  <View className="w-10 h-10 rounded-xl bg-background-100 items-center justify-center mb-3">
                    <Icon size={19} color={colors.icon} strokeWidth={2} />
                  </View>
                  <Text className="text-typography-900 text-sm font-bold mb-0.5">
                    {topic.title}
                  </Text>
                  <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
                    {topic.subtitle}
                  </Text>
                </PressableScale>
              );
            })}
          </View>

          {/* Accès FAQ complète */}
          <PressableScale
            scaleTo={0.98}
            onPress={goFaqs}
            className="bg-background-50 rounded-2xl px-4 py-3.5 mt-1"
          >
            <HStack className="items-center gap-3.5">
              <View className="w-11 h-11 rounded-xl bg-background-100 items-center justify-center">
                <MessageCircle size={20} color={colors.icon} strokeWidth={2} />
              </View>
              <VStack className="flex-1 gap-0.5">
                <Text className="text-typography-900 text-sm font-bold">
                  Questions fréquentes
                </Text>
                <Text className="text-typography-500 text-2xs font-medium">
                  Toutes les réponses en un endroit
                </Text>
              </VStack>
              <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
            </HStack>
          </PressableScale>

          {/* Contact */}
          <View className="bg-primary-500 rounded-2xl p-5 mt-4">
            <Text className="text-white text-sm font-bold mb-1">
              Tu n'as pas trouvé ?
            </Text>
            <Text className="text-white/80 text-2xs leading-4 mb-4">
              Notre équipe support te répond 7j/7, en quelques minutes.
            </Text>
            <PressableScale
              scaleTo={0.97}
              onPress={goContact}
              className="h-11 rounded-xl bg-white items-center justify-center"
            >
              <Text className="text-primary-600 text-sm font-bold">Nous contacter</Text>
            </PressableScale>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HelpScreen;
