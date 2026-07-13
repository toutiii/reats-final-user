import React from "react";
import { View } from "react-native";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { SearchIcon, SlidersHorizontal } from "lucide-react-native";
import PressableScale from "@/components/common/pressable-scale";
import { useTheme } from "@/theme";

interface SearchBarProps {
  value?: string;
  onChangeText?: (_text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  /** Affiche le bouton filtre à droite. */
  onFilterPress?: () => void;
  /** Désactive la saisie et rend la barre cliquable (renvoie vers l'écran recherche). */
  onPress?: () => void;
  autoFocus?: boolean;
  className?: string;
}

/**
 * Barre de recherche partagée — grammaire plate (fond teinté, pas d'ombre).
 * Sans `onChangeText`, en lui passant `onPress`, elle se comporte comme un
 * bouton qui ouvre l'écran de recherche.
 */
const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  placeholder = "Rechercher un plat, un restaurant",
  onFilterPress,
  onPress,
  autoFocus,
  className = "",
}) => {
  const { colors } = useTheme();
  const readOnly = !!onPress;

  return (
    <View className={`flex-row items-center ${className}`}>
      <PressableScale
        scaleTo={readOnly
? 0.98
: 1}
        onPress={onPress}
        disabled={!readOnly}
        className="flex-1"
      >
        <View pointerEvents={readOnly
? "none"
: "auto"}>
          <Input
            size="lg"
            isReadOnly={readOnly}
            className="bg-background-50 rounded-xl border-0 h-12"
          >
            <InputSlot className="pl-4">
              <InputIcon as={SearchIcon} className="text-typography-400" />
            </InputSlot>
            <InputField
              value={value}
              onChangeText={onChangeText}
              onSubmitEditing={onSubmit}
              returnKeyType="search"
              autoFocus={autoFocus}
              placeholder={placeholder}
              placeholderTextColor={colors.placeholder}
              className="text-typography-900 text-sm font-medium"
            />
          </Input>
        </View>
      </PressableScale>

      {onFilterPress && (
        <PressableScale
          scaleTo={0.9}
          onPress={onFilterPress}
          className="ml-3 w-12 h-12 rounded-xl bg-primary-500 items-center justify-center"
        >
          <SlidersHorizontal size={18} color={colors.onBrand} strokeWidth={2} />
        </PressableScale>
      )}
    </View>
  );
};

export default SearchBar;
