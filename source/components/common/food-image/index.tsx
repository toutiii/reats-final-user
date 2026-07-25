import React, { useEffect, useState } from "react";
import { Image, ImageResizeMode, View, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

interface FoodImageProps {
  uri: string;
  /** Classes appliquées au conteneur (dimensions, rayon, etc.) */
  className?: string;
  style?: ViewStyle;
  resizeMode?: ImageResizeMode;
  /** Dégradé de lisibilité en bas de l'image (pour poser du texte/badges) */
  gradient?: boolean;
  /** Intensité du dégradé bas (0 = aucun) */
  gradientOpacity?: number;
}

/**
 * Image produit/restaurant avec skeleton shimmer pendant le chargement
 * et dégradé de lisibilité réel (expo-linear-gradient).
 * Remplace les placeholders gris statiques et les `bg-gradient-to-t`
 * qui ne rendent rien en React Native.
 */
const FoodImage: React.FC<FoodImageProps> = ({
  uri,
  className = "",
  style,
  resizeMode = "cover",
  gradient = false,
  gradientOpacity = 0.45,
}) => {
  const [loaded, setLoaded] = useState(false);
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      -1,
      false
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 0.5, 1], [0.5, 0.9, 0.5]),
  }));

  const imageStyle = useAnimatedStyle(() => ({
    opacity: withTiming(loaded ? 1 : 0, { duration: 280 }),
  }));

  return (
    <View className={`overflow-hidden bg-background-100 ${className}`} style={style}>
      {!loaded && (
        <Animated.View
          style={shimmerStyle}
          className="absolute inset-0 bg-background-200"
        />
      )}

      <Animated.View style={[imageStyle, { flex: 1 }]}>
        <Image
          source={{ uri }}
          className="w-full h-full"
          resizeMode={resizeMode}
          onLoadEnd={() => setLoaded(true)}
        />
      </Animated.View>

      {gradient && (
        <LinearGradient
          colors={["transparent", `rgba(0,0,0,${gradientOpacity})`]}
          locations={[0.45, 1]}
          className="absolute inset-0"
        />
      )}
    </View>
  );
};

export default FoodImage;
