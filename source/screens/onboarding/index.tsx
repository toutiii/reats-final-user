import { Heading } from "@/components/ui/heading";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { StackNavigation } from "@/types/navigation";
import PressableScale from "@/components/common/pressable-scale";

import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StatusBar,
  View,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  SharedValue,
} from "react-native-reanimated";

const { width: W } = Dimensions.get("window");
const BRAND = "#FF7622";

type OnboardingSlide = {
  id: number;
  title: string;
  description: string;
  backgroundImage: string;
  features: string[];
};

const onboardingData: OnboardingSlide[] = [
  {
    id: 1,
    title: "Des milliers de\nplats à découvrir",
    description:
      "Les plats de plusieurs restaurants, réunis au même endroit.",
    backgroundImage:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900&h=1600&fit=crop",
    features: ["Plusieurs restaurants", "Des milliers de plats", "Autour de toi"],
  },
  {
    id: 2,
    title: "Choisis et\ncommande facile",
    description:
      "Compare les plats, compose ton panier et commande en quelques taps.",
    backgroundImage:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&h=1600&fit=crop",
    features: ["Menus détaillés", "Plats sur mesure", "Panier en direct"],
  },
  {
    id: 3,
    title: "Livré chez toi,\nbien chaud",
    description: "Suis ta commande en direct et règle en un geste sécurisé.",
    backgroundImage:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=900&h=1600&fit=crop",
    features: ["Suivi en direct", "Livraison express", "Paiement sécurisé"],
  },
];

// Photo de fond avec crossfade au swipe, parallax et zoom Ken Burns
const Backdrop: React.FC<{
  uri: string;
  index: number;
  scrollX: SharedValue<number>;
  kenBurns: SharedValue<number>;
}> = ({ uri, index, scrollX, kenBurns }) => {
  const style = useAnimatedStyle(() => {
    const input = [(index - 1) * W, index * W, (index + 1) * W];
    return {
      opacity: interpolate(scrollX.value, input, [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateX: interpolate(
            scrollX.value,
            input,
            [W * 0.22, 0, -W * 0.22],
            Extrapolation.CLAMP
          ),
        },
        { scale: 1.08 + kenBurns.value * 0.08 },
      ],
    };
  });

  return (
    <Animated.Image
      source={{ uri }}
      resizeMode="cover"
      style={[
        { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: W },
        style,
      ]}
    />
  );
};

const Dot: React.FC<{ index: number; scrollX: SharedValue<number> }> = ({
  index,
  scrollX,
}) => {
  const style = useAnimatedStyle(() => {
    const input = [(index - 1) * W, index * W, (index + 1) * W];
    return {
      width: interpolate(scrollX.value, input, [7, 22, 7], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, input, [0.35, 1, 0.35], Extrapolation.CLAMP),
    };
  });
  return <Animated.View style={style} className="h-[7px] rounded-full bg-white" />;
};

const StartPage: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ElementRef<typeof Animated.ScrollView>>(null);
  const [index, setIndex] = useState(0);

  const scrollX = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((e) => {
    scrollX.value = e.contentOffset.x;
  });

  const kenBurns = useSharedValue(0);
  useEffect(() => {
    kenBurns.value = withRepeat(
      withTiming(1, { duration: 8000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, []);

  const isLast = index === onboardingData.length - 1;

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / W));
  };

  const goNext = () => {
    if (!isLast) {
      scrollRef.current?.scrollTo({ x: (index + 1) * W, animated: true });
    } else {
      navigation.navigate("Auth", { screen: "RegisterScreen" });
    }
  };

  const goLogin = () => navigation.navigate("Auth", { screen: "LoginScreen" });

  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Fonds photo (crossfade + parallax) */}
      {onboardingData.map((slide, i) => (
        <Backdrop
          key={slide.id}
          uri={slide.backgroundImage}
          index={i}
          scrollX={scrollX}
          kenBurns={kenBurns}
        />
      ))}

      {/* Scrim de profondeur (lisibilité du texte) */}
      <LinearGradient
        colors={["rgba(0,0,0,0.55)", "rgba(0,0,0,0)"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.35 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: "40%" }}
      />
      <LinearGradient
        colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.85)", "rgba(0,0,0,0.97)"]}
        locations={[0, 0.55, 1]}
        style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "75%" }}
      />

      {/* Pager swipable */}
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        onMomentumScrollEnd={onMomentumEnd}
        className="flex-1"
      >
        {onboardingData.map((slide) => (
          <View
            key={slide.id}
            style={{ width: W, paddingTop: insets.top, paddingBottom: 230 }}
            className="flex-1 justify-end px-6"
          >
            <Animated.View entering={FadeIn.duration(500)}>
              <View
                className="self-start rounded-full px-3 py-1 mb-4"
                style={{
                  backgroundColor: `${BRAND}26`,
                  borderWidth: 1,
                  borderColor: `${BRAND}55`,
                }}
              >
                <Text
                  className="text-[11px] font-extrabold tracking-widest uppercase"
                  style={{ color: "#FFB07A" }}
                >
                  {`0${slide.id}`} / {`0${onboardingData.length}`}
                </Text>
              </View>

              <Heading className="text-white text-[34px] font-black leading-[40px] tracking-tight mb-4">
                {slide.title}
              </Heading>

              <Text className="text-white/70 text-[16px] leading-6 mb-5">
                {slide.description}
              </Text>

              <HStack className="flex-wrap gap-2">
                {slide.features.map((feature) => (
                  <View
                    key={feature}
                    className="rounded-full px-3 py-1.5 flex-row items-center"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.1)",
                      borderWidth: 1,
                      borderColor: "rgba(255,255,255,0.14)",
                    }}
                  >
                    <Feather name="check" size={12} color={BRAND} />
                    <Text className="text-white/90 text-[12.5px] font-semibold ml-1.5">
                      {feature}
                    </Text>
                  </View>
                ))}
              </HStack>
            </Animated.View>
          </View>
        ))}
      </Animated.ScrollView>

      {/* Header fixe */}
      <View
        style={{ top: insets.top + 8 }}
        className="absolute left-0 right-0 px-6 flex-row items-center justify-between"
      >
        <HStack className="items-center" space="sm">
          <Image
            source={require("@/assets/images/logos/logo.png")}
            style={{ width: 26, height: 26 }}
            resizeMode="contain"
          />
          <Text className="text-white text-lg font-black tracking-tight">Reats</Text>
        </HStack>

        <PressableScale
          scaleTo={0.92}
          onPress={goLogin}
          className="rounded-full px-4 py-2"
          style={{
            backgroundColor: "rgba(255,255,255,0.12)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.16)",
          }}
        >
          <Text className="text-white font-bold text-[13px]">Passer</Text>
        </PressableScale>
      </View>

      {/* Contrôles fixes en bas */}
      <View
        style={{ paddingBottom: insets.bottom + 18 }}
        className="absolute bottom-0 left-0 right-0 px-6"
      >
        <HStack className="items-center justify-center gap-2 mb-6">
          {onboardingData.map((slide, i) => (
            <Dot key={slide.id} index={i} scrollX={scrollX} />
          ))}
        </HStack>

        <PressableScale
          scaleTo={0.97}
          onPress={goNext}
          className="h-14 rounded-2xl flex-row items-center justify-center"
          style={{
            backgroundColor: BRAND,
            shadowColor: BRAND,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.45,
            shadowRadius: 16,
            elevation: 10,
          }}
        >
          <Text className="text-white text-[16px] font-extrabold tracking-tight mr-2">
            {isLast ? "Commencer" : "Continuer"}
          </Text>
          <Feather name="arrow-right" size={18} color="#FFFFFF" />
        </PressableScale>

        <VStack className="items-center mt-4">
          <PressableScale scaleTo={0.96} onPress={goLogin} className="py-1">
            <Text className="text-white/65 text-[14px] font-medium">
              Tu as déjà un compte ?{" "}
              <Text className="text-white font-bold">Se connecter</Text>
            </Text>
          </PressableScale>
        </VStack>
      </View>
    </View>
  );
};

export default StartPage;
