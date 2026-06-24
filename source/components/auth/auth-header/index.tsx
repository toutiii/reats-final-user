import { Center } from "@/components/ui/center";
import Animated, {
  FadeIn,
  FadeInUp,
  FadeInDown
} from "react-native-reanimated";

interface AuthHeaderProps {
  category?: string;
  title: string;
  description: string;
  showSeparator?: boolean;
  delayOffset?: number;
}

const AuthHeader = ({
  category,
  title,
  description,
  showSeparator = true,
  delayOffset = 0
}: AuthHeaderProps) => {
  return (
    <>
      {/* Page Information Header */}
      <Animated.View
        entering={FadeInDown.delay(80 + delayOffset).duration(380)}
        className="mt-8 mb-12 relative z-10"
      >
        {/* Page Category */}
        {category ? (
          <Animated.Text
            entering={FadeIn.delay(120 + delayOffset).duration(320)}
            className="text-primary-300 text-sm font-medium uppercase tracking-widest text-center opacity-80"
            style={{ letterSpacing: 2 }}
          >
            {category}
          </Animated.Text>
        ) : null}

        {/* Page Title */}
        <Animated.Text
          entering={FadeInUp.delay(180 + delayOffset).duration(380)}
          className="text-white text-4xl font-extrabold text-center mt-2 opacity-90"
          style={{ letterSpacing: 1 }}
        >
          {title}
        </Animated.Text>

        {/* Page Description */}
        <Animated.Text
          entering={FadeInUp.delay(240 + delayOffset).duration(360)}
          className="text-slate-300 text-sm text-center mt-3 opacity-70 leading-5"
          style={{ letterSpacing: 0.3 }}
        >
          {description}
        </Animated.Text>
      </Animated.View>

      {/* Brand Section - More compact */}
      {showSeparator && (
        <Center className="justify-center pb-8 relative z-10">
          <Animated.View
            entering={FadeInUp.delay(300 + delayOffset).duration(400)}
            className="relative items-center"
          >
            {/* Elegant separator */}
            <Animated.View
              entering={FadeIn.delay(360 + delayOffset).duration(360)}
              className="w-16 h-px bg-gradient-to-r from-transparent via-primary-400 to-transparent mt-6 opacity-60"
            />
          </Animated.View>
        </Center>
      )}
    </>
  );
};

export default AuthHeader;