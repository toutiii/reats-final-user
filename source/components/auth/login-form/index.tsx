import { Alert, AlertIcon, AlertText } from "@/components/ui/alert";
import { Button, ButtonText } from "@/components/ui/button";
import { InfoIcon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { FormInputControlPhone } from "@/components/common/form-input-control-phone";
import { ICountry } from "@/types";
import { StackNavigation } from "@/types/navigation";
import { loginValidationSchema, LoginFormData } from "@/utils/validation";
import { toE164 } from "@/utils/formats";
import { getAuthErrorMessageFromCode } from "@/utils/getAuthErrorMessage";
import { useSendAuthOtpMutation } from "@/store/api/authApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearError } from "@/store/slices/auth";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, TouchableOpacity, View } from "react-native";

const LoginForm = () => {
  const navigation = useNavigation<StackNavigation>();
  const dispatch = useAppDispatch();
  const [country, setCountry] = useState<ICountry>({
    calling_codes: [33],
    key: "FR",
    emoji: "🇫🇷",
    value: "France",
  });

  const [sendAuthOtp, { isLoading }] = useSendAuthOtpMutation();
  const { error: authError, errorCode } = useAppSelector((state) => state.auth);

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    mode: "onTouched",
    resolver: yupResolver(loginValidationSchema),
    defaultValues: {
      phone: "",
    },
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const onSubmit = async (data: LoginFormData) => {
    const phone = toE164(data.phone, country.key);
    if (!phone) {
      return;
    }

    try {
      await sendAuthOtp({ phone }).unwrap();
      navigation.navigate("Auth", { screen: "OTPScreen" });
    } catch {
      // Error is surfaced through the auth slice and the Alert below.
    }
  };

  return (
    <VStack className="px-6 pt-8 flex-1 bg-white rounded-t-3xl" space="lg">
      <FormInputControlPhone
        control={control}
        name="phone"
        error={errors.phone?.message}
        defaultValue={watch("phone")}
        label="Numéro de téléphone"
        placeholder="Entrez votre numéro de téléphone"
        country={country}
        setCountry={setCountry}
        textInfo="Format: +33 6 XX XX XX XX"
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
        className="my-3 rounded-full"
        onPress={handleSubmit(onSubmit)}
        isDisabled={isLoading}
      >
        {isLoading
? (
          <ActivityIndicator size="small" color="white" />
        )
: (
          <ButtonText size="lg">Se connecter</ButtonText>
        )}
      </Button>

      {/* Divider */}
      <View className="flex-row items-center my-2">
        <View className="flex-1 h-px bg-gray-300" />
        <Text className="mx-4 text-gray-500">Ou</Text>
        <View className="flex-1 h-px bg-gray-300" />
      </View>

      {/* Register Link */}
      <View className="flex-row justify-center mt-4">
        <Text className="text-base text-gray-500">
          Vous n&lsquo;avez pas de compte ?
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("Auth", { screen: "RegisterScreen" })}
          disabled={isLoading}
        >
          <Text className="text-base text-blue-500"> S&lsquo;inscrire</Text>
        </TouchableOpacity>
      </View>
    </VStack>
  );
};

export default LoginForm;
