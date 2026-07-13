import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { User, Phone, Edit3, Save } from "lucide-react-native";
import { skipToken } from "@reduxjs/toolkit/query";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { Input, InputField, InputSlot, InputIcon } from "@/components/ui/input";
import { Button, ButtonText, ButtonIcon } from "@/components/ui/button";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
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
  const { userId, customer } = useAppSelector((state) => state.auth);

  const { isLoading, isFetching } = useGetCustomerProfileQuery(userId ?? skipToken);
  const [updateProfile, { isLoading: isSaving }] = useUpdateCustomerProfileMutation();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [focusedField, setFocusedField] = useState<keyof ProfileForm | null>(null);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const toast = useToast();

  // Garde le formulaire aligné sur le store tant qu'on n'édite pas.
  useEffect(() => {
    if (customer && !isEditing) {
      setForm({
        firstname: customer.firstname,
        lastname: customer.lastname,
        phone: customer.phone,
      });
    }
  }, [customer, isEditing]);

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
      setIsEditing(false);
      setShowSuccess(true);
    } catch {
      setShowConfirm(false);
      notify("La mise à jour a échoué. Réessaie.", "error");
    }
  };

  const handleCancel = (): void => {
    if (customer) {
      setForm({
        firstname: customer.firstname,
        lastname: customer.lastname,
        phone: customer.phone,
      });
    }
    setFocusedField(null);
    setIsEditing(false);
  };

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

      <ScreenHeader showNotification
        title="Informations personnelles"
        onBack={() => navigation.goBack()}
        rightIcon={Edit3}
        onRightPress={() => setIsEditing((prev) => !prev)}
        rightDisabled={isSaving || !customer}
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Identité : avatar plat + nom compact */}
        <View className="items-center pt-6 pb-7">
          <Avatar size="xl" className="bg-primary-500">
            {photoUri && <AvatarImage source={{ uri: photoUri }} />}
            <AvatarFallbackText style={{ color: colors.onBrand }} className="font-bold">
              {initials}
            </AvatarFallbackText>
          </Avatar>

          <Text className="text-typography-900 text-base font-bold mt-3">
            {customer
? `${customer.firstname} ${customer.lastname}`
: ""}
          </Text>
          <Text className="text-typography-400 text-sm font-medium mt-0.5">
            {customer?.phone}
          </Text>
        </View>

        <View className="h-px bg-background-100 mx-5" />

        {/* Champs de profil */}
        <View className="px-5 pt-6">
          {formFields.map((field) => {
            const isFocused = focusedField === field.id;
            const iconColor = isFocused
? colors.brand
: colors.iconMuted;
            return (
              <View key={field.id} className="mb-5">
                <Text className="text-2xs font-semibold uppercase tracking-wider text-typography-400 mb-2">
                  {field.label}
                </Text>

                <Input
                  variant="outline"
                  size="lg"
                  isDisabled={!isEditing || isSaving}
                  className={`bg-background-50 rounded-xl border ${
                    isFocused
? "border-primary-500"
: "border-background-50"
                  }`}
                >
                  <InputSlot className="pl-3.5">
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
                    className="text-sm text-typography-900 font-medium"
                  />
                </Input>
              </View>
            );
          })}
        </View>

        {/* Actions d'édition */}
        {isEditing && (
          <View className="px-5 pt-1">
            <HStack className="gap-3">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 border-background-100 rounded-xl h-14"
                onPress={handleCancel}
                isDisabled={isSaving}
              >
                <ButtonText className="text-typography-700 font-semibold">
                  Annuler
                </ButtonText>
              </Button>

              <Button
                size="lg"
                className="flex-1 bg-primary-500 rounded-xl h-14"
                onPress={requestSave}
                isDisabled={isSaving}
              >
                <ButtonIcon as={Save} size="sm" className="mr-2 text-white" />
                <ButtonText className="text-white font-semibold">Enregistrer</ButtonText>
              </Button>
            </HStack>
          </View>
        )}

        {isFetching && !isEditing && (
          <View className="items-center pt-4">
            <ActivityIndicator size="small" color={colors.brand} />
          </View>
        )}
      </ScrollView>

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
