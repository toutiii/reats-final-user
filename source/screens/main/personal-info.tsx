import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { User, Phone, RotateCcw, Save } from "lucide-react-native";
import { skipToken } from "@reduxjs/toolkit/query";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Input, InputField, InputSlot, InputIcon } from "@/components/ui/input";
import { Button, ButtonText, ButtonIcon } from "@/components/ui/button";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToast, Toast, ToastTitle } from "@/components/ui/toast";
import { AppAlertConfirm } from "@/components/common/app-alert-confirm";
import { AppAlertSuccess } from "@/components/common/app-alert-success";
import ScreenHeader from "@/components/common/screen-header";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useAppSelector } from "@/store/hooks";
import { useTheme } from "@/theme";
import {
  useGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
} from "@/store/api/customerApi";

interface ProfileForm {
  firstname: string;
  lastname: string;
  phone: string;
}

interface FormField {
  id: keyof ProfileForm;
  label: string;
  placeholder: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  type: "text" | "phone";
}

type RootStackParamList = {
  Home: undefined;
  Profile: undefined;
  PersonalInfo: undefined;
};

type PersonalInfoScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "PersonalInfo"
>;

const formFields: FormField[] = [
  {
    id: "firstname",
    label: "Prénom",
    placeholder: "Entre ton prénom",
    icon: User,
    type: "text",
  },
  {
    id: "lastname",
    label: "Nom",
    placeholder: "Entre ton nom",
    icon: User,
    type: "text",
  },
  {
    id: "phone",
    label: "Téléphone",
    placeholder: "Entre ton numéro",
    icon: Phone,
    type: "phone",
  },
];

const emptyForm: ProfileForm = { firstname: "", lastname: "", phone: "" };

const PersonalInfoScreen: React.FC = () => {
  const navigation = useNavigation<PersonalInfoScreenNavigationProp>();
  const { colors, statusBarStyle } = useTheme();
  const insets = useSafeAreaInsets();
  const { userId, customer } = useAppSelector((state) => state.auth);

  const { isLoading, isFetching } = useGetCustomerProfileQuery(userId ?? skipToken);
  const [updateProfile, { isLoading: isSaving }] = useUpdateCustomerProfileMutation();

  const [hydrated, setHydrated] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<keyof ProfileForm | null>(null);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const toast = useToast();

  // Pré-remplit une fois avec les infos du store, puis laisse l'utilisateur éditer.
  useEffect(() => {
    if (customer && !hydrated) {
      setForm({
        firstname: customer.firstname,
        lastname: customer.lastname,
        phone: customer.phone,
      });
      setHydrated(true);
    }
  }, [customer, hydrated]);

  const notify = (message: string, action: "success" | "error"): void => {
    toast.show({
      placement: "top",
      render: ({ id }) => (
        <Toast nativeID={`toast-${id}`} action={action} variant="solid">
          <ToastTitle>{message}</ToastTitle>
        </Toast>
      ),
    });
  };

  const handleFieldChange = (field: keyof ProfileForm, value: string): void => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const requestSave = (): void => {
    const missing = formFields.filter((field) => !form[field.id].trim());
    if (missing.length > 0) {
      notify(`Renseigne : ${missing.map((field) => field.label).join(", ")}`, "error");
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmSave = async (): Promise<void> => {
    if (!customer) {
      return;
    }

    try {
      await updateProfile({
        customerId: customer.id,
        firstname: form.firstname.trim(),
        lastname: form.lastname.trim(),
        phone: form.phone.trim(),
      }).unwrap();
      setShowConfirm(false);
      setShowSuccess(true);
    } catch {
      setShowConfirm(false);
      notify("La mise à jour a échoué. Réessaie.", "error");
    }
  };

  const handleReset = (): void => {
    if (customer) {
      setForm({
        firstname: customer.firstname,
        lastname: customer.lastname,
        phone: customer.phone,
      });
    }
    setFocusedField(null);
  };

  const isDirty = customer
    ? form.firstname !== customer.firstname ||
      form.lastname !== customer.lastname ||
      form.phone !== customer.phone
    : false;

  const initials = customer
    ? `${customer.firstname.charAt(0)}${customer.lastname.charAt(0)}`.toUpperCase()
    : "";
  const photoUri = customer?.photo && customer.photo.startsWith("http")
    ? customer.photo
    : undefined;

  if (isLoading && !customer) {
    return (
      <View className="flex-1 bg-background-0 items-center justify-center">
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background-0">
      <StatusBar barStyle={statusBarStyle} backgroundColor="transparent" translucent />

      <ScreenHeader
        showNotification
        title="Informations personnelles"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Identité : avatar plat + nom compact */}
        <View className="items-center pt-6 pb-7">
          <Avatar size="2xl" className="bg-primary-500">
            {photoUri && <AvatarImage source={{ uri: photoUri }} />}
            <AvatarFallbackText style={{ color: colors.onBrand }} className="font-bold">
              {initials}
            </AvatarFallbackText>
          </Avatar>

          <Text className="text-typography-900 text-lg font-bold mt-3.5">
            {customer
? `${customer.firstname} ${customer.lastname}`
: ""}
          </Text>
          {isFetching
? (
            <View className="mt-1">
              <ActivityIndicator size="small" color={colors.brand} />
            </View>
          )
: (
            <Text className="text-typography-400 text-sm font-medium mt-0.5">
              {customer?.phone}
            </Text>
          )}
        </View>

        {/* Champs de profil — éditables directement */}
        <View className="px-5 pt-2">
          <Text className="text-2xs font-bold uppercase tracking-wider text-typography-400 mb-4">
            Coordonnées
          </Text>

          {formFields.map((field) => {
            const isFocused = focusedField === field.id;
            const iconColor = isFocused
? colors.brand
: colors.iconMuted;
            return (
              <View key={field.id} className="mb-4">
                <Text className="text-xs font-semibold text-typography-500 mb-2">
                  {field.label}
                </Text>

                <Input
                  variant="outline"
                  size="xl"
                  isDisabled={isSaving}
                  className={`bg-background-50 rounded-2xl border ${
                    isFocused
? "border-primary-500"
: "border-background-50"
                  }`}
                >
                  <InputSlot className="pl-4">
                    <InputIcon as={field.icon} size="md" style={{ color: iconColor }} />
                  </InputSlot>
                  <InputField
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.placeholder}
                    value={form[field.id]}
                    onChangeText={(text) => handleFieldChange(field.id, text)}
                    onFocus={() => setFocusedField(field.id)}
                    onBlur={() => setFocusedField(null)}
                    keyboardType={field.type === "phone"
? "phone-pad"
: "default"}
                    autoCapitalize={field.type === "phone"
? "none"
: "words"}
                    className="text-base text-typography-900 font-medium"
                  />
                </Input>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Barre d'action collée en bas */}
      <View
        style={{ paddingBottom: insets.bottom + 12 }}
        className="px-5 pt-3 border-t border-background-100 bg-background-0"
      >
        <HStack className="gap-3">
          {isDirty && (
            <Button
              variant="outline"
              size="xl"
              className="border-background-100 rounded-2xl h-14 px-5"
              onPress={handleReset}
              isDisabled={isSaving}
              accessibilityLabel="Réinitialiser"
            >
              <ButtonIcon as={RotateCcw} size="sm" style={{ color: colors.iconMuted }} />
            </Button>
          )}

          <Button
            size="xl"
            className="flex-1 bg-primary-500 rounded-2xl h-14"
            onPress={requestSave}
            isDisabled={isSaving || !isDirty}
          >
            <ButtonIcon as={Save} size="sm" className="mr-2 text-white" />
            <ButtonText className="text-white text-base font-semibold">
              {isDirty
? "Enregistrer"
: "À jour"}
            </ButtonText>
          </Button>
        </HStack>
      </View>

      <AppAlertConfirm
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmSave}
        title="Enregistrer les modifications ?"
        description="Tes informations personnelles vont être mises à jour."
        confirmLabel="Enregistrer"
        isLoading={isSaving}
      />

      <AppAlertSuccess
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="C'est enregistré"
        description="Tes informations personnelles ont été mises à jour."
      />
    </View>
  );
};

export default PersonalInfoScreen;
