import React from "react";
import { Image } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";

interface AuthHeaderProps {
  title: string;
  description: string;
  showSeparator?: boolean;
  delayOffset?: number;
}

/**
 * En-tête d'auth sur fond sombre — lockup de marque (logo + reats) en haut,
 * halo diffus, gros titre net et sous-titre discret.
 */
const AuthHeader: React.FC<AuthHeaderProps> = ({ title, description, delayOffset = 0 }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(80 + delayOffset).duration(400)}
      className="items-center mt-2 mb-10 relative z-10"
    >
      {/* Lockup de marque */}
      <HStack className="items-center gap-2 mb-9">
        <Image
          source={require("@/assets/images/logos/logo.png")}
          style={{ width: 30, height: 30 }}
          resizeMode="contain"
        />
        <Text className="text-white text-xl font-bold tracking-tight">reats</Text>
      </HStack>

      <Animated.Text
        entering={FadeInUp.delay(160 + delayOffset).duration(400)}
        className="text-white text-3xl font-bold text-center tracking-tight"
      >
        {title}
      </Animated.Text>

      <Animated.Text
        entering={FadeInUp.delay(220 + delayOffset).duration(380)}
        className="text-slate-300 text-sm text-center leading-5 mt-3 px-8"
      >
        {description}
      </Animated.Text>
    </Animated.View>
  );
};

export default AuthHeader;
