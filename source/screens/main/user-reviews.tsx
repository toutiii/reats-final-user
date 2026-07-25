import React, { useState } from "react";
import { ScrollView, View, Alert } from "react-native";
import { Star, Filter, Edit3, Trash2, Plus, MessageSquare } from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { StackNavigationProp } from "@react-navigation/stack";
import { RouteProp } from "@react-navigation/native";
import ScreenHeader from "@/components/common/screen-header";
import FoodImage from "@/components/common/food-image";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

// Types
interface UserReview {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  rating: number;
  date: string;
  comment: string;
  photos?: string[];
  orderItems: string[];
  restaurantReply?: {
    date: string;
    message: string;
  };
  isEditable: boolean;
}

interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
}

type RootStackParamList = {
  UserReviews: undefined;
  WriteReview: { restaurantId: string };
  EditReview: { reviewId: string };
};

type MyReviewsScreenNavigationProp = {
  navigation: StackNavigationProp<RootStackParamList, "UserReviews">;
  route: RouteProp<RootStackParamList, "UserReviews">;
};

type FilterKey = "all" | number;
type SortKey = "recent" | "rating" | "restaurant";

const MyReviewsScreen: React.FC<MyReviewsScreenNavigationProp> = ({ navigation }) => {
  const { colors } = useTheme();
  const [selectedFilter, setSelectedFilter] = useState<FilterKey>("all");
  const [sortBy, setSortBy] = useState<SortKey>("recent");

  // Statistiques des avis de l'utilisateur
  const reviewStats: ReviewStats = {
    totalReviews: 12,
    averageRating: 4.3,
    ratingDistribution: {
      5: 6,
      4: 4,
      3: 1,
      2: 1,
      1: 0,
    },
  };

  const myReviews: UserReview[] = [
    {
      id: "1",
      restaurantId: "rest1",
      restaurantName: "Chez Pierre",
      restaurantImage: "https://avatar.iran.liara.run/public/4",
      rating: 5,
      date: "2024-01-15",
      comment:
        "Excellent restaurant ! La qualité des plats est exceptionnelle et le service très rapide. Je recommande vivement le boeuf bourguignon, un délice absolu.",
      photos: [
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop",
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop",
      ],
      orderItems: ["Boeuf Bourguignon", "Tarte Tatin"],
      restaurantReply: {
        date: "2024-01-16",
        message:
          "Merci beaucoup pour ce superbe avis ! Nous sommes ravis que vous ayez apprécié votre expérience chez nous.",
      },
      isEditable: true,
    },
    {
      id: "2",
      restaurantId: "rest2",
      restaurantName: "Sushi Tokyo",
      restaurantImage: "https://avatar.iran.liara.run/public/4",
      rating: 4,
      date: "2024-01-10",
      comment:
        "Très bon restaurant japonais. Les sushis sont frais et délicieux. Service un peu lent mais la qualité est au rendez-vous.",
      orderItems: ["Plateau Sushi", "Miso"],
      isEditable: true,
    },
    {
      id: "3",
      restaurantId: "rest3",
      restaurantName: "Pizza Corner",
      restaurantImage: "https://avatar.iran.liara.run/public/4",
      rating: 5,
      date: "2024-01-08",
      comment:
        "Les meilleures pizzas de la ville ! Pâte fine et croustillante, ingrédients de qualité. Livraison rapide.",
      photos: ["https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop"],
      orderItems: ["Pizza Margherita", "Pizza 4 Fromages"],
      isEditable: true,
    },
    {
      id: "4",
      restaurantId: "rest4",
      restaurantName: "Green Bowl",
      restaurantImage: "https://avatar.iran.liara.run/public/4",
      rating: 4,
      date: "2024-01-05",
      comment:
        "Super concept de bowls santé ! Ingrédients frais et savoureux. Parfait pour un déjeuner équilibré.",
      orderItems: ["Buddha Bowl", "Smoothie Detox"],
      isEditable: true,
    },
    {
      id: "5",
      restaurantId: "rest5",
      restaurantName: "Le Bistrot",
      restaurantImage: "https://avatar.iran.liara.run/public/4",
      rating: 3,
      date: "2024-01-02",
      comment:
        "Correct mais sans plus. L'ambiance est sympa mais les plats manquent un peu de saveur pour le prix.",
      orderItems: ["Entrecôte", "Gratin Dauphinois"],
      isEditable: true,
    },
  ];

  // Filtrer les avis selon la note sélectionnée
  const filteredReviews = myReviews.filter((review) => {
    if (selectedFilter === "all") return true;
    return review.rating === selectedFilter;
  });

  // Trier les avis
  const sortedReviews = [...filteredReviews].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating;
      case "restaurant":
        return a.restaurantName.localeCompare(b.restaurantName);
      case "recent":
      default:
        return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleDeleteReview = (reviewId: string, restaurantName: string) => {
    Alert.alert("Supprimer l'avis", `Voulez-vous supprimer votre avis sur « ${restaurantName} » ?`, [
      { text: "Annuler", style: "cancel" },
      { text: "Supprimer", style: "destructive" },
    ]);
  };

  const handleEditReview = (reviewId: string) => {
    navigation.navigate("EditReview", { reviewId });
  };

  // Rangée d'étoiles monochrome, étoiles pleines en accent
  const RatingStars: React.FC<{ rating: number; size?: number }> = ({ rating, size = 13 }) => (
    <HStack className="items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          color={colors.star}
          fill={star <= rating
? colors.star
: "transparent"}
          strokeWidth={1.8}
        />
      ))}
    </HStack>
  );

  // Filtres par note : chip plate, teintée si active
  const FILTERS: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "Tous", count: reviewStats.totalReviews },
    ...[5, 4, 3, 2, 1].map((rating) => ({
      key: rating as FilterKey,
      label: `${rating}`,
      count: reviewStats.ratingDistribution[rating] || 0,
    })),
  ];

  const SORTS: { key: SortKey; label: string }[] = [
    { key: "recent", label: "Récents" },
    { key: "rating", label: "Notes" },
    { key: "restaurant", label: "Restaurant" },
  ];

  // Carte d'avis plate : en-tête restaurant, note, commentaire, photos, réponse
  const MyReviewCard: React.FC<{ review: UserReview }> = ({ review }) => (
    <View className="bg-background-50 rounded-2xl p-4 mb-3">
      <VStack className="gap-3.5">
        {/* En-tête restaurant */}
        <HStack className="items-start justify-between gap-3">
          <HStack className="items-center flex-1 gap-3">
            <View className="w-11 h-11 rounded-full overflow-hidden bg-background-100">
              <FoodImage uri={review.restaurantImage} className="w-full h-full" />
            </View>
            <VStack className="flex-1">
              <Text className="text-typography-900 text-sm font-semibold" numberOfLines={1}>
                {review.restaurantName}
              </Text>
              <Text className="text-typography-400 text-2xs mt-0.5">{formatDate(review.date)}</Text>
            </VStack>
          </HStack>

          <HStack className="gap-2">
            <PressableScale
              scaleTo={0.9}
              hitSlop={6}
              onPress={() => handleEditReview(review.id)}
              className="w-8 h-8 items-center justify-center rounded-full bg-background-100"
              accessibilityRole="button"
              accessibilityLabel="Modifier l'avis"
            >
              <Edit3 size={14} color={colors.iconMuted} strokeWidth={1.8} />
            </PressableScale>
            <PressableScale
              scaleTo={0.9}
              hitSlop={6}
              onPress={() => handleDeleteReview(review.id, review.restaurantName)}
              className="w-8 h-8 items-center justify-center rounded-full bg-background-100"
              accessibilityRole="button"
              accessibilityLabel="Supprimer l'avis"
            >
              <Trash2 size={14} color={colors.danger} strokeWidth={1.8} />
            </PressableScale>
          </HStack>
        </HStack>

        {/* Ma note */}
        <VStack className="gap-1">
          <RatingStars rating={review.rating} size={15} />
          <Text className="text-typography-500 text-2xs mt-0.5">
            Commande : {review.orderItems.join(", ")}
          </Text>
        </VStack>

        {/* Mon commentaire */}
        <Text className="text-typography-600 text-sm leading-5">{review.comment}</Text>

        {/* Mes photos */}
        {review.photos && review.photos.length > 0
? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1">
            {review.photos.map((photo, index) => (
              <View key={index} className="mx-1 w-24 h-24 rounded-xl overflow-hidden bg-background-100">
                <FoodImage uri={photo} className="w-full h-full" />
              </View>
            ))}
          </ScrollView>
        )
: null}

        {/* Réponse du restaurant */}
        {review.restaurantReply
? (
          <View className="bg-background-100 rounded-2xl p-3.5">
            <HStack className="items-center gap-3 mb-2">
              <View className="w-8 h-8 rounded-full bg-background-0 items-center justify-center">
                <Text className="text-typography-700 text-2xs font-bold">
                  {review.restaurantName.charAt(0)}
                </Text>
              </View>
              <VStack className="flex-1">
                <Text className="text-typography-900 text-xs font-semibold" numberOfLines={1}>
                  {review.restaurantName}
                </Text>
                <Text className="text-typography-400 text-2xs mt-0.5">
                  {formatDate(review.restaurantReply.date)}
                </Text>
              </VStack>
            </HStack>
            <Text className="text-typography-600 text-xs leading-5">
              {review.restaurantReply.message}
            </Text>
          </View>
        )
: null}
      </VStack>
    </View>
  );

  // Bloc résumé de note : moyenne, CTA, distribution monochrome + accent
  const StatsHeader: React.FC = () => (
    <View className="bg-background-50 rounded-2xl p-5 mb-5">
      <VStack className="gap-4">
        <HStack className="items-center justify-between">
          <VStack>
            <HStack className="items-center gap-2">
              <Text className="text-typography-900 text-xl font-bold">
                {reviewStats.averageRating}
              </Text>
              <RatingStars rating={Math.floor(reviewStats.averageRating)} size={16} />
            </HStack>
            <Text className="text-typography-500 text-2xs mt-1">
              Ma note moyenne • {reviewStats.totalReviews} avis
            </Text>
          </VStack>

          <PressableScale
            scaleTo={0.95}
            onPress={() => navigation.navigate("WriteReview", { restaurantId: "new" })}
            className="flex-row items-center gap-1.5 bg-primary-500 rounded-full px-4 h-9"
          >
            <Plus size={15} color={colors.onBrand} strokeWidth={2.2} />
            <Text className="text-white text-xs font-semibold">Nouvel avis</Text>
          </PressableScale>
        </HStack>

        {/* Distribution de mes notes */}
        <VStack className="gap-2">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = reviewStats.ratingDistribution[rating] || 0;
            const percentage =
              reviewStats.totalReviews > 0
? (count / reviewStats.totalReviews) * 100
: 0;

            return (
              <HStack key={rating} className="items-center gap-2.5">
                <Text className="text-typography-500 text-2xs w-3">{rating}</Text>
                <Star size={11} color={colors.star} fill={colors.star} strokeWidth={0} />
                <View className="flex-1 bg-background-100 rounded-full h-1.5">
                  <View
                    className="bg-primary-500 h-1.5 rounded-full"
                    style={{ width: `${percentage}%` }}
                  />
                </View>
                <Text className="text-typography-500 text-2xs w-6 text-right">{count}</Text>
              </HStack>
            );
          })}
        </VStack>
      </VStack>
    </View>
  );

  const EmptyState: React.FC = () => (
    <View className="items-center justify-center px-8 pt-16">
      <View className="w-16 h-16 rounded-2xl bg-background-50 items-center justify-center mb-4">
        <MessageSquare size={28} color={colors.iconMuted} strokeWidth={1.8} />
      </View>
      <Text className="text-typography-900 text-base font-bold text-center mb-1">
        Aucun avis pour le moment
      </Text>
      <Text className="text-typography-500 text-sm text-center leading-5 max-w-xs mb-5">
        Commande dans tes restaurants préférés et partage ton expérience.
      </Text>
      <PressableScale
        scaleTo={0.95}
        onPress={() => navigation.navigate("WriteReview", { restaurantId: "new" })}
        className="flex-row items-center gap-1.5 bg-primary-500 rounded-full px-5 h-11"
      >
        <Plus size={16} color={colors.onBrand} strokeWidth={2.2} />
        <Text className="text-white text-sm font-semibold">Écrire mon premier avis</Text>
      </PressableScale>
    </View>
  );

  return (
    <View className="flex-1 bg-background-0">
      <ScreenHeader showNotification
        title="Mes avis"
        subtitle={`${reviewStats.totalReviews} avis`}
        onBack={() => navigation.goBack()}
        rightIcon={Filter}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {myReviews.length > 0
? (
          <View className="px-5 pt-3">
            {/* Résumé de note */}
            <StatsHeader />

            {/* Filtres par note */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
              className="mb-5"
            >
              {FILTERS.map((filter) => {
                const active = selectedFilter === filter.key;
                return (
                  <PressableScale
                    key={String(filter.key)}
                    scaleTo={0.95}
                    onPress={() => setSelectedFilter(filter.key)}
                    className={`flex-row items-center gap-2 px-4 h-9 rounded-full ${
                      active
? "bg-primary-500"
: "bg-background-50"
                    }`}
                  >
                    {filter.key !== "all"
? (
                      <Star
                        size={12}
                        color={active
? colors.onBrand
: colors.star}
                        fill={active
? colors.onBrand
: colors.star}
                        strokeWidth={0}
                      />
                    )
: null}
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

            {/* Tri */}
            <HStack className="items-center justify-between mb-4">
              <Text className="text-typography-700 text-xs font-medium">
                {sortedReviews.length} avis trouvés
              </Text>
              <HStack className="gap-2">
                {SORTS.map((sort) => {
                  const active = sortBy === sort.key;
                  return (
                    <PressableScale
                      key={sort.key}
                      scaleTo={0.95}
                      onPress={() => setSortBy(sort.key)}
                      className={`px-3 h-8 items-center justify-center rounded-full ${
                        active
? "bg-primary-500"
: "bg-background-100"
                      }`}
                    >
                      <Text
                        className={`text-2xs font-semibold ${
                          active
? "text-white"
: "text-typography-600"
                        }`}
                      >
                        {sort.label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </HStack>
            </HStack>

            {/* Liste de mes avis */}
            {sortedReviews.map((review) => (
              <MyReviewCard key={review.id} review={review} />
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

export default MyReviewsScreen;
