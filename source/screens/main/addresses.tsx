import React, { useState, useEffect } from "react";
import {
  ScrollView,
  View,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  Save,
  Home,
  Building,
  MapPin,
  Check,
  AlertCircle,
} from "lucide-react-native";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Input, InputField } from "@/components/ui/input";
import { Button, ButtonText, ButtonIcon } from "@/components/ui/button";
import { useNavigation, useRoute } from "@react-navigation/native";
import { RouteProp } from "@react-navigation/native";
import { StackNavigation } from "@/types/navigation";
import ScreenHeader from "@/components/common/screen-header";
import PressableScale from "@/components/common/pressable-scale";
import { AppAlertSuccess } from "@/components/common/app-alert-success";
import { useTheme } from "@/theme";

type AddressType = "home" | "work" | "other";

interface AddressTypeOption {
  type: AddressType;
  label: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  description: string;
}

interface ValidationErrors {
  label?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

interface FieldConfig {
  field: keyof ValidationErrors;
  label: string;
  placeholder: string;
  required?: boolean;
  keyboardType?: "default" | "numeric";
  helpText?: string;
}

type RootStackParamList = {
  AddAddress: { addressId?: string } | undefined;
  [key: string]: object | undefined;
};

type AddAddressRouteProp = RouteProp<RootStackParamList, "AddAddress">;

const addressTypes: AddressTypeOption[] = [
  {
    type: "home",
    label: "Domicile",
    icon: Home,
    description: "Ta résidence principale",
  },
  {
    type: "work",
    label: "Bureau",
    icon: Building,
    description: "Ton lieu de travail",
  },
  {
    type: "other",
    label: "Autre",
    icon: MapPin,
    description: "Adresse personnalisée",
  },
];

const fieldConfigs: FieldConfig[] = [
  {
    field: "label",
    label: "Libellé",
    placeholder: "ex : Maison, Bureau, Salle de sport",
    required: true,
    helpText: "Un nom facile à retenir pour cette adresse",
  },
  {
    field: "address",
    label: "Adresse complète",
    placeholder: "Numéro et nom de rue",
    required: true,
    helpText: "Inclus le numéro, le nom de rue, le bâtiment",
  },
  {
    field: "city",
    label: "Ville",
    placeholder: "Ville, région",
    required: true,
  },
  {
    field: "postalCode",
    label: "Code postal",
    placeholder: "12345",
    keyboardType: "numeric",
  },
];

const AddAddressScreen: React.FC = () => {
  const navigation = useNavigation<StackNavigation>();
  const route = useRoute<AddAddressRouteProp>();
  const { colors, statusBarStyle } = useTheme();

  const addressId = route.params?.addressId;
  const isEditing = Boolean(addressId);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  const [formData, setFormData] = useState({
    label: "",
    type: "home" as AddressType,
    address: "",
    city: "",
    postalCode: "",
    isDefault: false,
  });

  useEffect(() => {
    // Pré-remplissage en mode édition (données mockées).
    if (isEditing && addressId) {
      setFormData({
        label: "Domicile",
        type: "home",
        address: "2118 Thornridge Cir",
        city: "Syracuse, NY 13201",
        postalCode: "13201",
        isDefault: true,
      });
    }
  }, [isEditing, addressId]);

  const validateField = (field: string, value: string): string | undefined => {
    switch (field) {
      case "label":
        if (!value.trim()) return "Le libellé est requis";
        if (value.length < 2) return "Au moins 2 caractères";
        break;
      case "address":
        if (!value.trim()) return "L'adresse est requise";
        if (value.length < 5) return "L'adresse doit être plus détaillée";
        break;
      case "city":
        if (!value.trim()) return "La ville est requise";
        break;
      case "postalCode":
        if (value && !/^\d{5}$/.test(value)) return "Code postal invalide (5 chiffres)";
        break;
    }
    return undefined;
  };

  const handleFieldChange = (field: string, value: string | boolean): void => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (typeof value === "string" && touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleBlur = (field: string): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(
      field,
      formData[field as keyof typeof formData] as string
    );
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleSave = async (): Promise<void> => {
    const newErrors: ValidationErrors = {};
    let hasError = false;

    fieldConfigs.forEach(({ field }) => {
      const error = validateField(field, formData[field] as string);
      if (error) {
        newErrors[field] = error;
        hasError = true;
      }
    });

    if (hasError) {
      setErrors(newErrors);
      setTouched({ label: true, address: true, city: true, postalCode: true });
      return;
    }

    setIsSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setShowSuccess(true);
    } finally {
      setIsSaving(false);
    }
  };

  // Bloc de champ rendu inline (pas un sous-composant) pour éviter le remount
  // à chaque frappe, qui ferait perdre le focus du clavier.
  const renderField = ({
    field,
    label,
    placeholder,
    required,
    keyboardType = "default",
    helpText,
  }: FieldConfig) => {
    const value = formData[field];
    const error = touched[field] && errors[field];
    const hasValue = value.trim().length > 0;

    return (
      <View key={field} className="mb-5">
        {/* Libellé de champ compact + indicateur de validité */}
        <HStack className="items-center justify-between mb-2">
          <HStack className="items-center">
            <Text className="text-2xs font-semibold uppercase tracking-wider text-typography-400">
              {label}
            </Text>
            {required && <View className="ml-1.5 w-1.5 h-1.5 rounded-full bg-primary-500" />}
          </HStack>
          {hasValue && !error && (
            <HStack className="items-center gap-1">
              <Check size={12} color={colors.success} strokeWidth={2.4} />
              <Text className="text-success-600 text-2xs font-semibold">Valide</Text>
            </HStack>
          )}
        </HStack>

        {/* Champ plat, teinté, bordure d'état sans ombre */}
        <Input
          variant="outline"
          size="md"
          isDisabled={isSaving}
          className={`bg-background-50 rounded-xl ${
            error
? "border-error-500"
: "border-background-100"
          }`}
        >
          <InputField
            placeholder={placeholder}
            value={value}
            onChangeText={(text) => handleFieldChange(field, text)}
            onBlur={() => handleBlur(field)}
            keyboardType={keyboardType}
            autoCapitalize="words"
            className="text-typography-900 text-sm"
            placeholderTextColor={colors.placeholder}
          />
        </Input>

        {error
? (
          <HStack className="items-center gap-1.5 mt-2 px-0.5">
            <AlertCircle size={12} color={colors.danger} strokeWidth={2} />
            <Text className="text-2xs text-error-500 font-medium">{error}</Text>
          </HStack>
        )
: helpText
? (
          <Text className="text-2xs text-typography-400 mt-2 px-0.5">{helpText}</Text>
        )
: null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader showNotification
        title={isEditing
? "Modifier l'adresse"
: "Nouvelle adresse"}
        subtitle={isEditing
? "Mets à jour tes informations"
: "Ajoute un lieu de livraison"}
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios"
? "padding"
: "height"}
        keyboardVerticalOffset={Platform.OS === "ios"
? 0
: 20}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
        >
          <View className="px-5 pt-2">
            {/* Note d'aide plate */}
            <HStack className="items-center bg-background-50 rounded-2xl p-3.5 mb-6">
              <View className="w-9 h-9 rounded-xl bg-primary-500 items-center justify-center mr-3">
                <MapPin size={18} color={colors.onBrand} strokeWidth={2} />
              </View>
              <Text className="text-typography-600 text-2xs font-medium flex-1 leading-4">
                Une adresse complète garantit une livraison rapide et sans erreur.
              </Text>
            </HStack>

            {/* Type d'adresse */}
            <View className="mb-6">
              <Text className="text-2xs font-semibold uppercase tracking-wider text-typography-400 mb-2.5">
                Type d'adresse
              </Text>

              <HStack className="gap-3">
                {addressTypes.map((option) => {
                  const Icon = option.icon;
                  const isSelected = formData.type === option.type;

                  return (
                    <PressableScale
                      key={option.type}
                      scaleTo={0.96}
                      onPress={() => handleFieldChange("type", option.type)}
                      className={`flex-1 items-center gap-2 py-4 rounded-2xl ${
                        isSelected
? "bg-primary-500"
: "bg-background-50"
                      }`}
                    >
                      <Icon
                        size={22}
                        color={isSelected
? colors.onBrand
: colors.icon}
                        strokeWidth={1.8}
                      />
                      <Text
                        className={`text-2xs font-semibold ${
                          isSelected
? "text-white"
: "text-typography-600"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </HStack>
            </View>

            {fieldConfigs.map(renderField)}

            {/* Adresse par défaut : ligne plate + case accent orange */}
            <PressableScale
              scaleTo={0.98}
              onPress={() => handleFieldChange("isDefault", !formData.isDefault)}
              className="bg-background-50 rounded-2xl p-4 mt-1"
            >
              <HStack className="items-center justify-between">
                <HStack className="flex-1 items-center mr-4">
                  <View className="w-10 h-10 rounded-xl bg-background-100 items-center justify-center mr-3">
                    <Home size={18} color={colors.icon} strokeWidth={1.8} />
                  </View>

                  <VStack className="flex-1">
                    <Text className="text-sm font-semibold text-typography-900">
                      Adresse par défaut
                    </Text>
                    <Text className="text-2xs text-typography-400 mt-0.5">
                      Ton lieu de livraison principal
                    </Text>
                  </VStack>
                </HStack>

                <View
                  className={`w-6 h-6 rounded-lg items-center justify-center ${
                    formData.isDefault
                      ? "bg-primary-500"
                      : "border border-background-200 bg-background-0"
                  }`}
                >
                  {formData.isDefault && (
                    <Check size={15} color={colors.onBrand} strokeWidth={2.6} />
                  )}
                </View>
              </HStack>
            </PressableScale>
          </View>
        </ScrollView>

        {/* Barre d'actions plate (sans ombre) */}
        <View className="px-5 pt-4 pb-8 bg-background-0 border-t border-background-100">
          <HStack className="gap-3">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 h-12 border-background-200 bg-background-50 rounded-xl"
              onPress={() => navigation.goBack()}
              isDisabled={isSaving}
            >
              <ButtonText className="text-typography-700 font-semibold">Annuler</ButtonText>
            </Button>

            <Button
              size="lg"
              className="flex-1 h-12 bg-primary-500 rounded-xl"
              onPress={handleSave}
              isDisabled={isSaving}
            >
              {!isSaving && <ButtonIcon as={Save} size="sm" className="mr-2 text-white" />}
              <ButtonText className="text-white font-semibold">
                {isSaving
? "Enregistrement…"
: isEditing
? "Mettre à jour"
: "Enregistrer"}
              </ButtonText>
            </Button>
          </HStack>
        </View>
      </KeyboardAvoidingView>

      <AppAlertSuccess
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          navigation.goBack();
        }}
        title={isEditing
? "Adresse mise à jour"
: "Adresse ajoutée"}
        description="Tes informations de livraison ont bien été enregistrées."
      />
    </View>
  );
};

export default AddAddressScreen;
