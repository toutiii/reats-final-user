import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { StackNavigation } from "@/types/navigation";

import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { Image, SafeAreaView, StatusBar, TouchableOpacity, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  interpolateColor,
  SharedValue
} from "react-native-reanimated";

// Shared motion language: one easing curve, one duration scale, one stagger step.
const EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_SOFT = Easing.out(Easing.quad);
const DURATION = 520;
const DURATION_EXIT = 170;
const DURATION_DOT = 300;
const DURATION_BG = 600;
const STAGGER = 55;
const RISE = 14;
const SLIDE = 48;

type OnboardingSlide = {
  id: number;
  title: string;
  description: string;
  backgroundColor: string;
  gradientColors: [string, string];
  accentColor: string;
  secondaryColor: string;
  icon: string;
  badges: [string, string];
  features: string[];
};

type FeatureChipProps = {
  feature: string;
  delay: number;
  accentColor: string;
};

type PlateHeroProps = {
  icon: string;
  accentColor: string;
  secondaryColor: string;
  badges: [string, string];
};

type ProgressDotProps = {
  active: boolean;
  color: string;
};

const onboardingData: OnboardingSlide[] = [
  {
    id: 1,
    title: "Découvre les\nmeilleurs restaurants",
    description: "Parcours les restaurants autour de toi et trouve ton prochain repas en quelques secondes.",
    backgroundColor: "#120D0A",
    gradientColors: ["#3A1D0E", "#120D0A"],
    accentColor: "#FF6347",
    secondaryColor: "#FF9472",
    icon: "🍽️",
    badges: ["🔥", "⭐"],
    features: ["Restaurants vérifiés", "Toutes les cuisines", "Avis clients réels"]
  },
  {
    id: 2,
    title: "Compose ton\nrepas idéal",
    description: "Ajoute tes plats préférés au panier et adapte chaque commande à ton goût.",
    backgroundColor: "#0A1413",
    gradientColors: ["#0E332E", "#0A1413"],
    accentColor: "#2EC4B6",
    secondaryColor: "#4DFFCD",
    icon: "🥡",
    badges: ["🥗", "✨"],
    features: ["Menus détaillés", "Plats personnalisables", "Panier en temps réel"]
  },
  {
    id: 3,
    title: "Livraison rapide\net suivie",
    description: "Suis ta commande en direct, de la cuisine jusqu'à ta porte.",
    backgroundColor: "#13100A",
    gradientColors: ["#3A2D0E", "#13100A"],
    accentColor: "#FFB700",
    secondaryColor: "#FFCE3D",
    icon: "🛵",
    badges: ["⚡", "📍"],
    features: ["Suivi en direct", "Livraison express", "Temps d'arrivée précis"]
  },
  {
    id: 4,
    title: "Paie et\nrégale-toi",
    description: "Règle en toute sécurité et note ton expérience après chaque commande.",
    backgroundColor: "#130A0E",
    gradientColors: ["#3A0E22", "#130A0E"],
    accentColor: "#FF4D6D",
    secondaryColor: "#FF7B9C",
    icon: "😋",
    badges: ["⭐", "💳"],
    features: ["Paiement sécurisé", "Sans contact", "Note tes plats"]
  }
];

const FeatureChip: React.FC<FeatureChipProps> = ({ feature, delay, accentColor }) => {
  const translateY: SharedValue<number> = useSharedValue(RISE);

  useEffect(() => {
    translateY.value = withDelay(delay, withTiming(0, { duration: DURATION, easing: EASE_OUT }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle((): any => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          backgroundColor: "rgba(255,255,255,0.06)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.1)",
        }
      ]}
      className="flex-row items-center self-start rounded-2xl px-4 py-3 mb-3"
    >
      <View
        className="w-6 h-6 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: accentColor }}
      >
        <Feather name="check" size={14} color="#FFFFFF" />
      </View>
      <Text className="text-white/90 text-base font-semibold">{feature}</Text>
    </Animated.View>
  );
};

const PlateHero: React.FC<PlateHeroProps> = ({ icon, accentColor, secondaryColor, badges }) => {
  const scale: SharedValue<number> = useSharedValue(0.94);

  useEffect(() => {
    scale.value = 0.94;
    scale.value = withTiming(1, { duration: DURATION, easing: EASE_OUT });
  }, [icon]);

  const containerStyle = useAnimatedStyle((): any => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[containerStyle]} className="items-center justify-center">
      {/* Soft glow halo */}
      <View className="absolute w-72 h-72 rounded-full">
        <View
          className="w-full h-full rounded-full"
          style={{ backgroundColor: accentColor, opacity: 0.14 }}
        />
      </View>

      {/* Concentric rings */}
      <View
        className="absolute w-64 h-64 rounded-full"
        style={{ borderWidth: 1, borderColor: `${accentColor}33` }}
      />
      <View
        className="absolute w-52 h-52 rounded-full"
        style={{ borderWidth: 1, borderColor: `${accentColor}22` }}
      />

      {/* Plate disc */}
      <View className="w-44 h-44 rounded-full overflow-hidden">
        <LinearGradient
          colors={[`${accentColor}55`, `${secondaryColor}22`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <View
            className="w-32 h-32 rounded-full items-center justify-center"
            style={{
              backgroundColor: "rgba(255,255,255,0.08)",
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.16)",
            }}
          >
            <Text
              className="text-6xl"
              style={{
                textShadowColor: "rgba(0,0,0,0.35)",
                textShadowOffset: { width: 0, height: 4 },
                textShadowRadius: 10,
              }}
            >
              {icon}
            </Text>
          </View>
        </LinearGradient>
      </View>

      {/* Floating badges */}
      <View
        className="absolute -top-1 -right-2 w-12 h-12 rounded-2xl items-center justify-center"
        style={{
          backgroundColor: "rgba(255,255,255,0.1)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.16)",
        }}
      >
        <Text className="text-xl">{badges[0]}</Text>
      </View>
      <View
        className="absolute -bottom-1 -left-2 w-11 h-11 rounded-2xl items-center justify-center"
        style={{
          backgroundColor: "rgba(255,255,255,0.1)",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.16)",
        }}
      >
        <Text className="text-lg">{badges[1]}</Text>
      </View>
    </Animated.View>
  );
};

const ProgressDot: React.FC<ProgressDotProps> = ({ active, color }) => {
  const width: SharedValue<number> = useSharedValue(active
? 28
: 8);

  useEffect(() => {
    width.value = withTiming(active
? 28
: 8, { duration: DURATION_DOT, easing: EASE_OUT });
  }, [active]);

  const animatedStyle = useAnimatedStyle((): any => ({
    width: width.value,
  }));

  return (
    <Animated.View
      className="h-1.5 rounded-full"
      style={[
        animatedStyle,
        { backgroundColor: active
? color
: "rgba(255,255,255,0.22)" }
      ]}
    />
  );
};

const StartPage: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Animation values
  const bgProgress: SharedValue<number> = useSharedValue(0);
  const headerOpacity: SharedValue<number> = useSharedValue(0);
  const headerTranslateY: SharedValue<number> = useSharedValue(-8);
  const contentOpacity: SharedValue<number> = useSharedValue(0);
  const contentTranslateX: SharedValue<number> = useSharedValue(0);

  const animateIn = () => {
    contentOpacity.value = withTiming(1, { duration: DURATION, easing: EASE_OUT });
    contentTranslateX.value = withTiming(0, { duration: DURATION, easing: EASE_OUT });
  };

  const goToNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      performTransition(1, () => setCurrentIndex(currentIndex + 1));
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      performTransition(-1, () => setCurrentIndex(currentIndex - 1));
    }
  };

  const performTransition = (direction: number, callback: () => void) => {
    // Quick fade-out in place (no exit slide), then the new block glides in from the travel side.
    contentOpacity.value = withTiming(0, { duration: DURATION_EXIT, easing: EASE_SOFT });

    setTimeout(() => {
      callback();
      contentTranslateX.value = SLIDE * direction;
      animateIn();
    }, DURATION_EXIT);
  };

  const handleGetStarted = () => {
    navigation.navigate("Auth", {
      screen: "RegisterScreen",
    });
  };

  const handleSkip = () => {
    navigation.navigate("Auth", {
      screen: "LoginScreen",
    });
  };

  // Animated styles
  const backgroundStyle = useAnimatedStyle((): any => {
    const backgroundColor = interpolateColor(
      bgProgress.value,
      [0, 1, 2, 3],
      onboardingData.map(item => item.backgroundColor)
    );
    return { backgroundColor };
  });

  const headerStyle = useAnimatedStyle((): any => ({
    opacity: headerOpacity.value,
    transform: [{ translateY: headerTranslateY.value }],
  }));

  const contentStyle = useAnimatedStyle((): any => ({
    opacity: contentOpacity.value,
    transform: [{ translateX: contentTranslateX.value }],
  }));

  // Background colour follows the active slide
  useEffect(() => {
    bgProgress.value = withTiming(currentIndex, { duration: DURATION_BG, easing: EASE_OUT });
  }, [currentIndex]);

  // First mount: header settles in, then the content cascade
  useEffect(() => {
    headerOpacity.value = withTiming(1, { duration: DURATION, easing: EASE_OUT });
    headerTranslateY.value = withTiming(0, { duration: DURATION, easing: EASE_OUT });
    animateIn();
  }, []);

  const currentSlide = onboardingData[currentIndex];
  const isLastSlide = currentIndex === onboardingData.length - 1;

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={currentSlide.backgroundColor} />
      <Animated.View style={[{ flex: 1 }, backgroundStyle]}>

        {/* Accent gradient glow from the top */}
        <LinearGradient
          colors={currentSlide.gradientColors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.7 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: "65%" }}
        />

        {/* Bottom depth for legibility */}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.55)"]}
          style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "55%" }}
        />

        <SafeAreaView className="flex-1">
          {/* Header */}
          <Animated.View style={[headerStyle]} className="flex-row justify-between items-center px-6 py-5">
            <HStack className="items-center" space="sm">
              <Image
                source={require("@/assets/images/logos/logo.png")}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
              />
              <Text className="text-white text-lg font-black tracking-tight">Reats</Text>
            </HStack>

            <TouchableOpacity
              onPress={handleSkip}
              className="rounded-full px-5 py-2.5"
              style={{
                backgroundColor: "rgba(255,255,255,0.1)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.15)",
              }}
            >
              <Text className="text-white font-bold text-sm">Passer</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Content */}
          <Animated.View style={[{ flex: 1 }, contentStyle]} className="px-6">

            {/* Hero illustration */}
            <View className="flex-1 items-center justify-center pt-6 pb-2">
              <PlateHero
                icon={currentSlide.icon}
                accentColor={currentSlide.accentColor}
                secondaryColor={currentSlide.secondaryColor}
                badges={currentSlide.badges}
              />
            </View>

            {/* Text content */}
            <VStack className="mb-6">
              <View>
                <View
                  className="self-start rounded-full px-3 py-1 mb-4"
                  style={{
                    backgroundColor: `${currentSlide.accentColor}26`,
                    borderWidth: 1,
                    borderColor: `${currentSlide.accentColor}40`,
                  }}
                >
                  <Text
                    className="text-xs font-bold tracking-widest uppercase"
                    style={{ color: currentSlide.secondaryColor }}
                  >
                    Étape {currentSlide.id} / {onboardingData.length}
                  </Text>
                </View>

                <Heading className="text-4xl font-black text-white mb-4 leading-tight tracking-tight">
                  {currentSlide.title}
                </Heading>

                <Text className="text-lg text-white/65 mb-7 leading-relaxed">
                  {currentSlide.description}
                </Text>
              </View>

              {/* Features as glass chips */}
              <VStack className="mb-2">
                {currentSlide.features.map((feature, index) => (
                  <FeatureChip
                    key={feature}
                    feature={feature}
                    delay={STAGGER * (1 + index)}
                    accentColor={currentSlide.accentColor}
                  />
                ))}
              </VStack>
            </VStack>

            {/* Navigation */}
            <View>
              <VStack className="pb-8">
                {isLastSlide
                  ? (
                    <HStack className="gap-3">
                      <TouchableOpacity
                        onPress={goToPrevious}
                        activeOpacity={0.85}
                        className="flex-1 rounded-2xl h-14 items-center justify-center"
                        style={{
                          backgroundColor: "rgba(255,255,255,0.08)",
                          borderWidth: 1.5,
                          borderColor: "rgba(255,255,255,0.18)",
                        }}
                      >
                        <Text className="text-white font-bold text-base">
                          Retour
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={handleGetStarted}
                        activeOpacity={0.85}
                        className="rounded-2xl overflow-hidden h-14"
                        style={{
                          flex: 2,
                          shadowColor: currentSlide.accentColor,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.4,
                          shadowRadius: 14,
                          elevation: 10,
                        }}
                      >
                        <LinearGradient
                          colors={[currentSlide.accentColor, currentSlide.secondaryColor]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
                        />
                        <View className="flex-1 items-center justify-center">
                          <Text className="text-base font-black text-white tracking-wide" numberOfLines={1}>
                            Créer mon compte
                          </Text>
                          <View style={{ position: "absolute", right: 16 }}>
                            <Feather name="arrow-right" size={18} color="#FFFFFF" />
                          </View>
                        </View>
                      </TouchableOpacity>
                    </HStack>
                  )
                  : (
                    <HStack className="gap-3">
                      {currentIndex > 0 && (
                        <TouchableOpacity
                          onPress={goToPrevious}
                          activeOpacity={0.85}
                          className="flex-1 rounded-2xl h-14 items-center justify-center"
                          style={{
                            backgroundColor: "rgba(255,255,255,0.08)",
                            borderWidth: 1.5,
                            borderColor: "rgba(255,255,255,0.18)",
                          }}
                        >
                          <Text className="text-white font-bold text-base">
                            Retour
                          </Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        onPress={goToNext}
                        activeOpacity={0.85}
                        className="flex-1 rounded-2xl overflow-hidden h-14"
                        style={{
                          shadowColor: currentSlide.accentColor,
                          shadowOffset: { width: 0, height: 6 },
                          shadowOpacity: 0.35,
                          shadowRadius: 12,
                          elevation: 8,
                        }}
                      >
                        <LinearGradient
                          colors={[currentSlide.accentColor, currentSlide.secondaryColor]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
                        />
                        <View className="flex-1 items-center justify-center">
                          <Text className="text-white font-bold text-base">
                            Continuer
                          </Text>
                          <View style={{ position: "absolute", right: 16 }}>
                            <Feather name="arrow-right" size={18} color="#FFFFFF" />
                          </View>
                        </View>
                      </TouchableOpacity>
                    </HStack>
                  )}

                {/* Progress dots */}
                <HStack className="justify-center gap-2 mt-6">
                  {onboardingData.map((_, index) => (
                    <ProgressDot
                      key={index}
                      active={index === currentIndex}
                      color={currentSlide.accentColor}
                    />
                  ))}
                </HStack>
              </VStack>
            </View>
          </Animated.View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
};

export default StartPage;
