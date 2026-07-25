import React from "react";
import { Pressable, PressableProps, ViewStyle, StyleProp } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { PRESS_SCALE, scaleIn, scaleOut } from "@/constants/motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps extends PressableProps {
  /** Échelle atteinte à l'appui (défaut 0.97, mettre 0.96 pour les gros CTA) */
  scaleTo?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * Pressable avec enfoncement en ressort (feel iOS / Apple).
 * Remplace les `pressed && { transform: [{ scale }] }` instantanés
 * par un mouvement physique interruptible et homogène.
 */
const PressableScale: React.FC<PressableScaleProps> = ({
  scaleTo = PRESS_SCALE,
  style,
  children,
  onPressIn,
  onPressOut,
  ...props
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...props}
      style={[animatedStyle, style]}
      onPressIn={(e) => {
        scale.value = scaleIn(scaleTo);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = scaleOut();
        onPressOut?.(e);
      }}
    >
      {children}
    </AnimatedPressable>
  );
};

export default PressableScale;
