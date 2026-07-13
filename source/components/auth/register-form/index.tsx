import { Alert, AlertIcon, AlertText } from "@/components/ui/alert";
import { Button, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { AlertCircleIcon, InfoIcon } from "@/components/ui/icon";
import { Input, InputField, InputSlot, InputIcon } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { User } from "lucide-react-native";
import { FormInputControlPhone } from "@/components/common/form-input-control-phone";
import { ICountry } from "@/types";
import { StackNavigation } from "@/types/navigation";
import { registerValidationSchema, RegisterFormData } from "@/utils/validation";
import { toE164 } from "@/utils/formats";
import { getAuthErrorMessageFromCode } from "@/utils/getAuthErrorMessage";
import { useRegisterCustomerMutation } from "@/store/api/authApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearError } from "@/store/slices/auth";
import { useTheme } from "@/theme";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

const RegisterForm = () => {
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const [country, setCountry] = useState<ICountry>({
    calling_codes: [33],
    key: "FR",
    emoji: "🇫🇷",
    value: "France",
  });

  const [registerCustomer, { isLoading }] = useRegisterCustomerMutation();
  const { error: authError, errorCode } = useAppSelector((state) => state.auth);

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    mode: "onTouched",
    resolver: yupResolver(registerValidationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      phone: "",
    },
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data: RegisterFormData) => {
    const phone = toE164(data.phone, country.key);
    if (!phone) {
      return;
    }

    try {
      await registerCustomer({
        firstname: data.firstName,
        lastname: data.lastName,
        phone,
      }).unwrap();
      navigation.navigate("Auth", { screen: "OTPScreen" });
    } catch {
      // Error is surfaced through the auth slice and the Alert below.
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios"
? "padding"
: undefined}
    >
      <ScrollView
        className="flex-1 bg-white rounded-t-3xl"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <VStack className="px-6 pt-8 flex-1" space="lg">
      <View>
        <Controller
          control={control}
          name="firstName"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormControl
              isInvalid={!!errors.firstName}
              size="md"
              isDisabled={isLoading}
              isRequired={true}
            >
              <FormControlLabel>
                <FormControlLabelText>Prénom</FormControlLabelText>
              </FormControlLabel>
              <Input
                size="xl"
                variant="outline"
                className="my-1 bg-background-50 rounded-2xl border border-background-50"
              >
                <InputSlot className="pl-4">
                  <InputIcon as={User} size="md" style={{ color: colors.iconMuted }} />
                </InputSlot>
                <InputField
                  type="text"
                  placeholder="Entrez votre prénom"
                  placeholderTextColor={colors.placeholder}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  className="text-base text-typography-900 font-medium"
                />
              </Input>
              {errors.firstName && (
                <FormControlError>
                  <FormControlErrorIcon as={AlertCircleIcon} />
                  <FormControlErrorText>{errors.firstName.message}</FormControlErrorText>
                </FormControlError>
              )}
            </FormControl>
          )}
        />
      </View>

      <View>
        <Controller
          control={control}
          name="lastName"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormControl
              isInvalid={!!errors.lastName}
              size="md"
              isDisabled={isLoading}
              isRequired={true}
            >
              <FormControlLabel>
                <FormControlLabelText>Nom</FormControlLabelText>
              </FormControlLabel>
              <Input
                size="xl"
                variant="outline"
                className="my-1 bg-background-50 rounded-2xl border border-background-50"
              >
                <InputSlot className="pl-4">
                  <InputIcon as={User} size="md" style={{ color: colors.iconMuted }} />
                </InputSlot>
                <InputField
                  type="text"
                  placeholder="Entrez votre nom"
                  placeholderTextColor={colors.placeholder}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  className="text-base text-typography-900 font-medium"
                />
              </Input>
              {errors.lastName && (
                <FormControlError>
                  <FormControlErrorIcon as={AlertCircleIcon} />
                  <FormControlErrorText>{errors.lastName.message}</FormControlErrorText>
                </FormControlError>
              )}
            </FormControl>
          )}
        />
      </View>

      <FormInputControlPhone
        control={control}
        name="phone"
        error={errors.phone?.message}
        defaultValue={watch("phone")}
        label="Numéro de téléphone"
        placeholder="Entrez votre numéro de téléphone"
        country={country}
        setCountry={setCountry}
        textInfo="Format: +33 X XX XX XX XX"
        isRequired={true}
        isDisabled={isLoading}
      />

      {authError && (
        <Alert action="error" variant="solid">
          <AlertIcon as={InfoIcon} />
          <AlertText>{getAuthErrorMessageFromCode(errorCode)}</AlertText>
        </Alert>
      )}

      <Button
        size="xl"
        className="my-2 h-14 rounded-full bg-primary-500"
        onPress={handleSubmit(onSubmit)}
        isDisabled={isLoading}
      >
        {isLoading
? (
          <ActivityIndicator size="small" color="white" />
        )
: (
          <ButtonText size="md" className="text-white font-semibold">S&apos;inscrire</ButtonText>
        )}
      </Button>

      {/* Divider */}
      <View className="flex-row items-center my-1">
        <View className="flex-1 h-px bg-background-100" />
        <Text className="mx-4 text-typography-400 text-sm">Ou</Text>
        <View className="flex-1 h-px bg-background-100" />
      </View>

      {/* Login Link */}
      <View className="flex-row justify-center">
        <Text className="text-sm text-typography-500 font-medium">Tu as déjà un compte ? </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("Auth", { screen: "LoginScreen" })}
          disabled={isLoading}
        >
          <Text className="text-sm text-primary-500 font-bold">Se connecter</Text>
        </TouchableOpacity>
      </View>
        </VStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterForm;
