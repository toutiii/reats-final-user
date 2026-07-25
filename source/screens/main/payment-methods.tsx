import React from "react";
import { Alert, ScrollView, View, Switch } from "react-native";
import {
  CreditCard,
  DollarSign,
  Smartphone,
  Trash2,
  Plus,
  Shield,
  Check,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
type PaymentMethod = {
  id: string;
  type: "card" | "paypal" | "apple" | "google";
  isDefault: boolean;
  cardNumber?: string;
  cardHolder?: string;
  expiryDate?: string;
  email?: string;
  icon: React.ComponentType<any>;
  backgroundColor: string;
  textColor: string;
};

type RootStackParamList = {
  PaymentMethods: undefined;
};

type PaymentMethodsScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "PaymentMethods">;
  route: RouteProp<RootStackParamList, "PaymentMethods">;
};

const PaymentMethodsScreen: React.FC<PaymentMethodsScreenNavigationProp> = ({ navigation }) => {
  const { colors } = useTheme();

  // Données factices (écran de démo, aucune vraie donnée bancaire)
  const [paymentMethods, setPaymentMethods] = React.useState<PaymentMethod[]>([
    {
      id: "card1",
      type: "card",
      isDefault: true,
      cardNumber: "•••• •••• •••• 4242",
      cardHolder: "RONALD RICHARDS",
      expiryDate: "12/25",
      icon: CreditCard,
      backgroundColor: "#F97316",
      textColor: "#FFFFFF",
    },
    {
      id: "paypal1",
      type: "paypal",
      isDefault: false,
      email: "ronald.richards@example.com",
      icon: DollarSign,
      backgroundColor: "#3B82F6",
      textColor: "#FFFFFF",
    },
    {
      id: "apple1",
      type: "apple",
      isDefault: false,
      email: "ronald.richards@icloud.com",
      icon: Smartphone,
      backgroundColor: "#1F2937",
      textColor: "#FFFFFF",
    },
  ]);

  const [autoSaveCards, setAutoSaveCards] = React.useState(true);

  const setDefaultPaymentMethod = (id: string) => {
    const updatedMethods = paymentMethods.map((method) => ({
      ...method,
      isDefault: method.id === id,
    }));
    setPaymentMethods(updatedMethods);
  };

  const deletePaymentMethod = (id: string) => {
    Alert.alert(
      "Supprimer la méthode de paiement",
      "Êtes-vous sûr de vouloir supprimer cette méthode de paiement ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            const isDefault = paymentMethods.find((m) => m.id === id)?.isDefault;
            const filtered = paymentMethods.filter((method) => method.id !== id);

            if (isDefault && filtered.length > 0) {
              filtered[0].isDefault = true;
            }

            setPaymentMethods(filtered);
          },
        },
      ],
    );
  };

  const addNewCard = () => {
    Alert.alert("Ajouter une carte", "Fonctionnalité à venir", [{ text: "OK" }]);
  };

  const getPaymentMethodName = (type: string) => {
    switch (type) {
      case "card":
        return "Carte bancaire";
      case "paypal":
        return "PayPal";
      case "apple":
        return "Apple Pay";
      case "google":
        return "Google Pay";
      default:
        return "Autre";
    }
  };

  // Détail secondaire d'une méthode (numéro masqué ou e-mail)
  const getMethodDetail = (method: PaymentMethod) =>
    (method.type === "card"
? method.cardNumber
: method.email);

  /** Ligne de méthode plate. Carte par défaut = seule surface accent (orange). */
  const PaymentMethodRow: React.FC<{ method: PaymentMethod }> = ({ method }) => {
    const Icon = method.icon;
    const detail = getMethodDetail(method);

    if (method.isDefault) {
      // Surface marque unique pour la méthode par défaut
      return (
        <View className="bg-primary-500 rounded-2xl p-3.5 mb-3">
          <HStack className="items-center gap-3.5">
            <View className="w-11 h-11 rounded-xl bg-white/20 items-center justify-center">
              <Icon size={20} color={colors.onBrand} strokeWidth={1.8} />
            </View>
            <VStack className="flex-1 gap-0.5">
              <HStack className="items-center gap-2">
                <Text className="text-white text-sm font-semibold">
                  {getPaymentMethodName(method.type)}
                </Text>
                <Text className="text-white/70 text-2xs font-semibold uppercase tracking-wider">
                  Par défaut
                </Text>
              </HStack>
              {detail
? (
                <Text className="text-white/80 text-2xs font-medium" numberOfLines={1}>
                  {detail}
                </Text>
              )
: null}
            </VStack>
            <View className="w-7 h-7 rounded-full bg-white/20 items-center justify-center">
              <Check size={15} color={colors.onBrand} strokeWidth={2.4} />
            </View>
            <PressableScale
              scaleTo={0.9}
              hitSlop={8}
              onPress={() => deletePaymentMethod(method.id)}
              accessibilityRole="button"
              accessibilityLabel="Supprimer la méthode"
            >
              <Trash2 size={18} color={colors.onBrand} strokeWidth={2} />
            </PressableScale>
          </HStack>
        </View>
      );
    }

    // Méthode secondaire : ligne plate, radio pour définir par défaut
    return (
      <PressableScale
        scaleTo={0.98}
        className="mb-3"
        onPress={() => setDefaultPaymentMethod(method.id)}
      >
        <HStack className="items-center gap-3.5 bg-background-50 rounded-2xl p-3.5">
          <View className="w-11 h-11 rounded-xl bg-background-100 items-center justify-center">
            <Icon size={20} color={colors.icon} strokeWidth={1.8} />
          </View>
          <VStack className="flex-1 gap-0.5">
            <Text className="text-typography-900 text-sm font-semibold">
              {getPaymentMethodName(method.type)}
            </Text>
            {detail
? (
              <Text className="text-typography-500 text-2xs font-medium" numberOfLines={1}>
                {detail}
              </Text>
            )
: null}
          </VStack>
          <View className="w-5 h-5 rounded-full border-2 border-background-100" />
          <PressableScale
            scaleTo={0.9}
            hitSlop={8}
            onPress={() => deletePaymentMethod(method.id)}
            accessibilityRole="button"
            accessibilityLabel="Supprimer la méthode"
          >
            <Trash2 size={18} color={colors.iconMuted} strokeWidth={2} />
          </PressableScale>
        </HStack>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification title="Méthodes de paiement" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-5 pt-3">
          {/* Intro */}
          <Text className="text-typography-500 text-sm leading-5 mb-5">
            Gère tes méthodes de paiement et choisis ton option par défaut.
          </Text>

          {/* Liste des méthodes */}
          {paymentMethods.map((method) => (
            <PaymentMethodRow key={method.id} method={method} />
          ))}

          {/* CTA ajouter une carte */}
          <PressableScale scaleTo={0.98} className="mt-2 mb-6" onPress={addNewCard}>
            <HStack className="items-center justify-center gap-2 h-14 rounded-xl bg-primary-500">
              <Plus size={19} color={colors.onBrand} strokeWidth={2.2} />
              <Text className="text-white text-sm font-semibold">Ajouter une carte</Text>
            </HStack>
          </PressableScale>

          {/* Options de paiement */}
          <View className="bg-background-50 rounded-2xl p-4 mb-5">
            <Text className="text-typography-900 text-sm font-semibold mb-3">
              Options de paiement
            </Text>
            <HStack className="items-center justify-between gap-4">
              <VStack className="flex-1 gap-0.5">
                <Text className="text-typography-700 text-sm font-medium">
                  Enregistrer les nouvelles cartes
                </Text>
                <Text className="text-typography-500 text-2xs leading-4">
                  Enregistre automatiquement tes nouvelles cartes pour tes prochains achats.
                </Text>
              </VStack>
              <Switch
                value={autoSaveCards}
                onValueChange={setAutoSaveCards}
                trackColor={{ false: colors.border, true: colors.brand }}
                thumbColor={colors.onBrand}
                ios_backgroundColor={colors.border}
              />
            </HStack>
          </View>

          {/* Bandeau sécurité */}
          <HStack className="items-center gap-3 px-1">
            <View className="w-8 h-8 rounded-full bg-background-100 items-center justify-center">
              <Shield size={15} color={colors.iconMuted} strokeWidth={1.8} />
            </View>
            <Text className="text-typography-500 text-2xs leading-4 flex-1">
              Tes informations de paiement sont sécurisées et chiffrées selon les standards de
              l'industrie.
            </Text>
          </HStack>
        </View>
      </ScrollView>
    </View>
  );
};

export default PaymentMethodsScreen;
