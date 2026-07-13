import React, { Fragment, useState } from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import {
  FormControl,
  FormControlError,
  FormControlErrorIcon,
  FormControlErrorText,
  FormControlHelper,
  FormControlHelperText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { AlertCircleIcon } from "@/components/ui/icon";
import { Input, InputField, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import ActionsheetCountries from "./action-sheet-countries";
import { ICountry } from "@/types";
import { formatPhoneNumber } from "@/utils/formats";
import { useTheme } from "@/theme";

type FormInputControlPhoneProps<T extends FieldValues> = {
  label: string;
  error: string | undefined;
  textInfo?: string;
  typeInputField?: "text" | "password";
  control: Control<T>;
  name: Path<T>;
  defaultValue: string | null;
  country: ICountry;
  placeholder: string;
  isRequired: boolean;
  isDisabled?: boolean;
  setCountry: React.Dispatch<React.SetStateAction<ICountry>>;
};

export const FormInputControlPhone = <T extends FieldValues>({
  label,
  error,
  textInfo,
  typeInputField = "text",
  control,
  name,
  defaultValue = "",
  country,
  placeholder,
  isRequired,
  isDisabled,
  setCountry,
}: FormInputControlPhoneProps<T>) => {
  const [showActionsheet, setShowActionsheet] = useState(false);
  const handleClose = () => setShowActionsheet(!showActionsheet);
  const { colors } = useTheme();

  return (
    <Fragment>
      <FormControl
        isInvalid={!!error}
        className="min-w-full"
        isRequired={isRequired}
        size="md"
      >
        <FormControlLabel>
          <FormControlLabelText>{label}</FormControlLabelText>
        </FormControlLabel>

        <Controller
          control={control}
          name={name}
          disabled={isDisabled}
          render={({
            field: { onChange, onBlur },
          }: {
            field: {
              onChange: () => void;
              onBlur: () => void;
            };
          }) => (
            <Input
              variant="outline"
              size="xl"
              className="bg-background-50 rounded-2xl border border-background-50"
            >
              <InputSlot className="pl-4" onPress={() => handleClose()}>
                <Text className="text-lg">{`${country.emoji}`}</Text>
              </InputSlot>

              <InputField
                keyboardType="phone-pad"
                placeholder={placeholder}
                placeholderTextColor={colors.placeholder}
                type={typeInputField}
                onChangeText={onChange}
                onBlur={onBlur}
                defaultValue={
                  formatPhoneNumber(defaultValue as string, country.key)
                    .completeInternationalNumber as string
                }
                className="text-base text-typography-900 font-medium"
              />
            </Input>
          )}
        />

        {textInfo && (
          <FormControlHelper>
            <FormControlHelperText>{textInfo}</FormControlHelperText>
          </FormControlHelper>
        )}

        <FormControlError>
          <FormControlErrorIcon as={AlertCircleIcon} />
          <FormControlErrorText>{error}</FormControlErrorText>
        </FormControlError>
      </FormControl>

      <ActionsheetCountries
        showActionsheet={showActionsheet}
        handleClose={handleClose}
        setSelectCountry={setCountry}
      />
    </Fragment>
  );
};