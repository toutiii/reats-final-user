import React from "react";
import { ScrollView, View, StatusBar, Linking } from "react-native";
import {
  MessageCircle,
  Mail,
  Phone,
  Clock,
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

interface ContactMethod {
  id: string;
  title: string;
  value: string;
  icon: LucideIcon;
  accent: boolean;
  action: () => void;
}

const SUPPORT_EMAIL = "support@reats.app";
const SUPPORT_PHONE = "+33123456789";

const ContactScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const { colors, statusBarStyle } = useTheme();

  const openUrl = (url: string): void => {
    Linking.openURL(url).catch(() => undefined);
  };

  const methods: ContactMethod[] = [
    {
      id: "chat",
      title: "Chat en direct",
      value: "Réponse en quelques minutes",
      icon: MessageCircle,
      accent: true,
      action: () => undefined,
    },
    {
      id: "email",
      title: "Email",
      value: SUPPORT_EMAIL,
      icon: Mail,
      accent: false,
      action: () => openUrl(`mailto:${SUPPORT_EMAIL}`),
    },
    {
      id: "phone",
      title: "Téléphone",
      value: "01 23 45 67 89",
      icon: Phone,
      accent: false,
      action: () => openUrl(`tel:${SUPPORT_PHONE}`),
    },
  ];

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader title="Nous contacter" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}
      >
        <View className="px-5">
          <Text className="text-typography-500 text-sm leading-5 mb-5">
            Une question, un souci sur une commande ? Notre équipe te répond 7j/7.
          </Text>

          {/* Moyens de contact */}
          <VStack className="gap-3">
            {methods.map((method) => {
              const Icon = method.icon;
              return (
                <PressableScale
                  key={method.id}
                  scaleTo={0.98}
                  onPress={method.action}
                  className="bg-background-50 rounded-2xl px-4 py-3.5"
                >
                  <HStack className="items-center gap-3.5">
                    <View
                      className={`w-11 h-11 rounded-xl items-center justify-center ${
                        method.accent
? "bg-primary-500"
: "bg-background-100"
                      }`}
                    >
                      <Icon
                        size={20}
                        color={method.accent
? colors.onBrand
: colors.icon}
                        strokeWidth={2}
                      />
                    </View>
                    <VStack className="flex-1 gap-0.5">
                      <Text className="text-typography-900 text-sm font-bold">
                        {method.title}
                      </Text>
                      <Text className="text-typography-500 text-2xs font-medium">
                        {method.value}
                      </Text>
                    </VStack>
                    <ChevronRight size={18} color={colors.iconMuted} strokeWidth={2} />
                  </HStack>
                </PressableScale>
              );
            })}
          </VStack>

          {/* Horaires */}
          <View className="bg-background-50 rounded-2xl p-4 mt-5">
            <HStack className="items-center gap-2.5 mb-3">
              <Clock size={17} color={colors.brand} strokeWidth={2} />
              <Text className="text-typography-900 text-sm font-bold">Horaires du support</Text>
            </HStack>
            <VStack className="gap-2">
              <HStack className="items-center justify-between">
                <Text className="text-typography-500 text-sm">Lundi - Vendredi</Text>
                <Text className="text-typography-900 text-sm font-semibold">8h - 23h</Text>
              </HStack>
              <View className="h-px bg-background-100" />
              <HStack className="items-center justify-between">
                <Text className="text-typography-500 text-sm">Samedi - Dimanche</Text>
                <Text className="text-typography-900 text-sm font-semibold">9h - 22h</Text>
              </HStack>
            </VStack>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ContactScreen;
