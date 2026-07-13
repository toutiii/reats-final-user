import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import {
  Search,
  ChevronDown,
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  LucideIcon,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import SearchBar from "@/components/common/search-bar";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface FAQCategory {
  id: string;
  name: string;
  icon: LucideIcon;
}

type RootStackParamList = {
  FAQs: undefined;
};

type FAQsScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "FAQs">;
  route: RouteProp<RootStackParamList, "FAQs">;
};

const FAQsScreen: React.FC<FAQsScreenNavigationProp> = ({ navigation }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  // Catégories utilisées comme chips de filtre
  const categories: FAQCategory[] = [
    { id: "orders", name: "Commandes", icon: HelpCircle },
    { id: "delivery", name: "Livraison", icon: MessageCircle },
    { id: "payment", name: "Paiement", icon: Mail },
    { id: "account", name: "Compte", icon: Phone },
  ];

  const faqs: FAQItem[] = [
    {
      id: "1",
      category: "orders",
      question: "Comment puis-je passer une commande ?",
      answer:
        "Pour passer une commande, il vous suffit de parcourir les restaurants disponibles, sélectionner vos plats préférés, les ajouter au panier et procéder au paiement. C'est simple et rapide !",
    },
    {
      id: "2",
      category: "orders",
      question: "Puis-je modifier ma commande après l'avoir passée ?",
      answer:
        "Vous pouvez modifier votre commande dans les 5 minutes suivant la confirmation, avant que le restaurant ne commence la préparation. Contactez le support client pour toute modification.",
    },
    {
      id: "3",
      category: "orders",
      question: "Comment annuler ma commande ?",
      answer:
        "Vous pouvez annuler votre commande gratuitement avant que le restaurant ne commence la préparation. Une fois la préparation commencée, des frais d'annulation peuvent s'appliquer.",
    },
    {
      id: "4",
      category: "delivery",
      question: "Combien de temps prend la livraison ?",
      answer:
        "Le temps de livraison varie généralement entre 20 à 45 minutes selon la distance et la charge du restaurant. Vous pouvez suivre votre commande en temps réel dans l'application.",
    },
    {
      id: "5",
      category: "delivery",
      question: "Quels sont les frais de livraison ?",
      answer:
        "Les frais de livraison varient selon la distance et le restaurant. Certains restaurants offrent la livraison gratuite pour les commandes supérieures à un montant minimum.",
    },
    {
      id: "6",
      category: "delivery",
      question: "Livrez-vous dans ma zone ?",
      answer:
        "Entrez votre adresse dans l'application pour voir les restaurants qui livrent dans votre zone. Nous étendons constamment notre zone de livraison.",
    },
    {
      id: "7",
      category: "payment",
      question: "Quels modes de paiement acceptez-vous ?",
      answer:
        "Nous acceptons les cartes de crédit/débit, PayPal, Apple Pay, Google Pay et les paiements en espèces à la livraison selon la disponibilité.",
    },
    {
      id: "8",
      category: "payment",
      question: "Mes informations de paiement sont-elles sécurisées ?",
      answer:
        "Oui, toutes vos informations de paiement sont cryptées et sécurisées selon les standards de l'industrie. Nous ne stockons jamais vos informations de carte complètes.",
    },
    {
      id: "9",
      category: "account",
      question: "Comment créer un compte ?",
      answer:
        "Téléchargez l'application, cliquez sur \"S'inscrire\", entrez votre email/téléphone et suivez les instructions. Vous pouvez aussi vous connecter via Google ou Facebook.",
    },
    {
      id: "10",
      category: "account",
      question: "Comment réinitialiser mon mot de passe ?",
      answer:
        "Cliquez sur \"Mot de passe oublié\" sur la page de connexion, entrez votre email et suivez les instructions dans l'email de réinitialisation que vous recevrez.",
    },
  ];

  // Filtrer selon la recherche et la catégorie active
  const filteredFAQs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Ouvrir / fermer un item d'accordéon
  const toggleExpansion = (id: string) => {
    const newExpandedItems = new Set(expandedItems);
    if (newExpandedItems.has(id)) {
      newExpandedItems.delete(id);
    } else {
      newExpandedItems.add(id);
    }
    setExpandedItems(newExpandedItems);
  };

  // Chip de filtre plat : teinté si actif, sinon fond neutre
  const FilterChip: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({
    label,
    active,
    onPress,
  }) => (
    <PressableScale
      scaleTo={0.95}
      onPress={onPress}
      className={`px-4 h-9 rounded-full items-center justify-center ${
        active
? "bg-primary-500"
: "bg-background-50"
      }`}
    >
      <Text
        className={`text-xs font-semibold ${active
? "text-white"
: "text-typography-600"}`}
      >
        {label}
      </Text>
    </PressableScale>
  );

  // Carte accordéon plate : question serrée + chevron qui pivote à l'ouverture
  const FAQItemComponent: React.FC<{ faq: FAQItem }> = ({ faq }) => {
    const isExpanded = expandedItems.has(faq.id);

    return (
      <PressableScale
        scaleTo={0.99}
        className="mb-2.5"
        onPress={() => toggleExpansion(faq.id)}
      >
        <View className="bg-background-50 rounded-2xl px-4 py-3.5">
          <HStack className="items-center justify-between gap-3">
            <Text className="flex-1 text-typography-900 text-sm font-semibold leading-5">
              {faq.question}
            </Text>
            <View
              style={{ transform: [{ rotate: isExpanded
? "180deg"
: "0deg" }] }}
            >
              <ChevronDown size={18} color={colors.iconMuted} strokeWidth={2} />
            </View>
          </HStack>

          {isExpanded
? (
            <View className="mt-3 pt-3 border-t border-background-100">
              <Text className="text-typography-500 text-sm leading-5">{faq.answer}</Text>
            </View>
          )
: null}
        </View>
      </PressableScale>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification title="FAQ" onBack={() => navigation.goBack()} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Recherche */}
        <View className="px-5 pt-3">
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Rechercher une question"
          />
        </View>

        {/* Chips de filtre par catégorie */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          className="mt-4 mb-5"
        >
          <FilterChip
            label="Tout"
            active={selectedCategory === "all"}
            onPress={() => setSelectedCategory("all")}
          />
          {categories.map((category) => (
            <FilterChip
              key={category.id}
              label={category.name}
              active={selectedCategory === category.id}
              onPress={() => setSelectedCategory(category.id)}
            />
          ))}
        </ScrollView>

        {/* Liste des questions */}
        <View className="px-5">
          {filteredFAQs.length > 0
? (
            filteredFAQs.map((faq) => <FAQItemComponent key={faq.id} faq={faq} />)
          )
: (
            <View className="items-center justify-center px-8 pt-12">
              <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
                <Search size={28} color={colors.iconMuted} strokeWidth={1.8} />
              </View>
              <Text className="text-typography-900 text-base font-bold text-center mb-1">
                Aucun résultat
              </Text>
              <Text className="text-typography-500 text-sm text-center">
                Essayez avec d'autres mots-clés
              </Text>
            </View>
          )}
        </View>

        {/* Support */}
        <View className="mx-5 mt-6 rounded-2xl bg-background-50 p-5">
          <VStack className="items-center">
            <View className="w-12 h-12 rounded-full bg-background-100 items-center justify-center mb-3">
              <MessageCircle size={22} color={colors.brand} strokeWidth={2} />
            </View>
            <Text className="text-typography-900 text-sm font-bold text-center mb-1">
              Besoin d'aide supplémentaire ?
            </Text>
            <Text className="text-typography-500 text-2xs text-center leading-4 mb-4">
              Notre équipe support est disponible 24h/7j pour vous aider
            </Text>

            <HStack className="gap-3 w-full">
              <PressableScale
                scaleTo={0.97}
                className="flex-1 h-11 rounded-xl bg-primary-500 items-center justify-center"
              >
                <HStack className="items-center gap-2">
                  <MessageCircle size={16} color={colors.onBrand} strokeWidth={2} />
                  <Text className="text-white text-sm font-semibold">Chat</Text>
                </HStack>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                className="flex-1 h-11 rounded-xl bg-background-100 items-center justify-center"
              >
                <HStack className="items-center gap-2">
                  <Mail size={16} color={colors.icon} strokeWidth={2} />
                  <Text className="text-typography-700 text-sm font-semibold">Email</Text>
                </HStack>
              </PressableScale>
            </HStack>
          </VStack>
        </View>
      </ScrollView>
    </View>
  );
};

export default FAQsScreen;
